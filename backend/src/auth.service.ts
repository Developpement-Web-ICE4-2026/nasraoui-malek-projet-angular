import { createHmac } from 'node:crypto';
import { ConflictException, HttpException, HttpStatus, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import { GoogleTokenVerifier } from './google-token.verifier.js';
import type { Role } from './generated/prisma/client.js';
import { constantTimeEqual, hashPassword, verifyPassword } from './password.js';
import { IssuedSession, SessionService, sessionUserFields } from './session.service.js';

/** Privileged demo identities come only from local environment variables, never from a public endpoint. */
const bootstrapAccounts: { role: Extract<Role, 'ADMIN' | 'STAFF'>; prefix: string; name: string }[] = [
  { role: 'ADMIN', prefix: 'DEMO_ADMIN', name: 'Administrateur local' },
  { role: 'STAFF', prefix: 'DEMO_STAFF', name: 'Personnel du laboratoire' },
];

const maxFailures = 5;
const failureWindowMs = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly failures = new Map<string, { count: number; until: number }>();

  constructor(
    private readonly database: DatabaseService,
    private readonly sessions: SessionService,
    private readonly google: GoogleTokenVerifier,
  ) {}

  async loginEmail(email: string, password: string, clientKey: string): Promise<IssuedSession> {
    if (process.env.APP_MODE === 'local') return this.loginLocal(email, password, clientKey);
    if (process.env.APP_MODE !== 'hosted') throw new NotFoundException();
    const key = this.hostedLimitKey('login', `${clientKey}|${email}`);
    const limit = await this.database.db.authRateLimit.findUnique({ where: { key } });
    if (limit && limit.expiresAt.getTime() > Date.now() && limit.attempts >= maxFailures) this.tooManyAttempts();
    const account = await this.database.db.user.findUnique({
      where: { provider_providerSubject: { provider: 'email', providerSubject: email } },
      select: { ...sessionUserFields, passwordHash: true },
    });
    if (!await verifyPassword(password, account?.passwordHash) || !account) {
      const attempts = await this.consumeHostedLimit(key);
      if (attempts > maxFailures) this.tooManyAttempts();
      throw new UnauthorizedException('Invalid email or password.');
    }
    await this.database.db.authRateLimit.deleteMany({ where: { key } });
    const { passwordHash: _hash, ...user } = account;
    return this.sessions.issue(user);
  }

  async registerEmail(email: string, password: string, displayName: string, clientKey: string): Promise<IssuedSession> {
    if (process.env.APP_MODE === 'local') return this.registerLocal(email, password, displayName);
    if (process.env.APP_MODE !== 'hosted') throw new NotFoundException();
    const attempts = await this.consumeHostedLimit(this.hostedLimitKey('register', clientKey));
    if (attempts > maxFailures) this.tooManyAttempts();
    try {
      const user = await this.database.db.user.create({
        data: { provider: 'email', providerSubject: email, email, displayName,
          passwordHash: await hashPassword(password) },
        select: sessionUserFields,
      });
      return this.sessions.issue(user);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  private hostedLimitKey(action: string, value: string): string {
    const secret = process.env.AUTH_RATE_LIMIT_KEY;
    if (!secret || secret.length < 32) throw new ServiceUnavailableException('Hosted authentication is not configured.');
    return createHmac('sha256', secret).update(`${action}|${value}`).digest('hex');
  }

  private async consumeHostedLimit(key: string): Promise<number> {
    const rows = await this.database.db.$queryRaw<{ attempts: number }[]>`
      INSERT INTO "AuthRateLimit" ("key", "attempts", "expiresAt")
      VALUES (${key}, 1, NOW() + INTERVAL '15 minutes')
      ON CONFLICT ("key") DO UPDATE SET
        "attempts" = CASE WHEN "AuthRateLimit"."expiresAt" <= NOW() THEN 1 ELSE "AuthRateLimit"."attempts" + 1 END,
        "expiresAt" = CASE WHEN "AuthRateLimit"."expiresAt" <= NOW() THEN NOW() + INTERVAL '15 minutes' ELSE "AuthRateLimit"."expiresAt" END
      RETURNING "attempts"`;
    return rows[0]?.attempts ?? maxFailures + 1;
  }

  private tooManyAttempts(): never {
    throw new HttpException('Too many attempts. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
  }

  async loginLocal(email: string, password: string, clientKey: string): Promise<IssuedSession> {
    assertLocalMode();
    const throttleKey = `${clientKey}|${email}`;
    this.assertNotThrottled(throttleKey);

    const bootstrap = bootstrapAccounts.find(account => process.env[`${account.prefix}_EMAIL`]?.trim().toLowerCase() === email);
    if (bootstrap) {
      const configured = process.env[`${bootstrap.prefix}_PASSWORD`];
      if (!configured) throw new ServiceUnavailableException('This local account is not configured.');
      if (!constantTimeEqual(password, configured)) this.fail(throttleKey);
      const user = await this.database.db.user.upsert({
        where: { provider_providerSubject: { provider: 'local', providerSubject: email } },
        create: { provider: 'local', providerSubject: email, email, displayName: bootstrap.name, role: bootstrap.role },
        update: { role: bootstrap.role },
        select: sessionUserFields,
      });
      this.failures.delete(throttleKey);
      return this.sessions.issue(user);
    }

    const account = await this.database.db.user.findUnique({
      where: { provider_providerSubject: { provider: 'local', providerSubject: email } },
      select: { ...sessionUserFields, passwordHash: true },
    });
    if (!await verifyPassword(password, account?.passwordHash) || !account) this.fail(throttleKey);
    this.failures.delete(throttleKey);
    const { passwordHash: _hash, ...user } = account;
    return this.sessions.issue(user);
  }

  /** Local self-registration always yields the default USER role. */
  async registerLocal(email: string, password: string, displayName: string): Promise<IssuedSession> {
    assertLocalMode();
    if (bootstrapAccounts.some(account => process.env[`${account.prefix}_EMAIL`]?.trim().toLowerCase() === email)) {
      throw new ConflictException('An account with this email already exists.');
    }
    try {
      const user = await this.database.db.user.create({
        data: {
          provider: 'local', providerSubject: email, email, displayName,
          passwordHash: await hashPassword(password),
        },
        select: sessionUserFields,
      });
      return this.sessions.issue(user);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  /** The Google subject is the stable identity; email is kept for display and contact only. */
  async loginGoogle(credential: string): Promise<IssuedSession> {
    const identity = await this.google.verify(credential);
    // Optional owner bootstrap: the server-configured, Google-verified email becomes ADMIN. Nobody can
    // pick this from the client; everyone else starts as USER.
    const ownerEmail = process.env.GOOGLE_ADMIN_EMAIL?.trim().toLowerCase();
    const isOwner = !!ownerEmail && identity.email.toLowerCase() === ownerEmail;
    const user = await this.database.db.user.upsert({
      where: { provider_providerSubject: { provider: 'google', providerSubject: identity.subject } },
      create: {
        provider: 'google', providerSubject: identity.subject, email: identity.email, displayName: identity.name,
        ...(isOwner ? { role: 'ADMIN' as const } : {}),
      },
      update: { email: identity.email, ...(isOwner ? { role: 'ADMIN' as const } : {}) },
      select: sessionUserFields,
    });
    return this.sessions.issue(user);
  }

  private assertNotThrottled(key: string): void {
    const entry = this.failures.get(key);
    if (entry && entry.until > Date.now() && entry.count >= maxFailures) {
      throw new HttpException('Too many failed sign-in attempts. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  private fail(key: string): never {
    const now = Date.now();
    const entry = this.failures.get(key);
    this.failures.set(key, entry && entry.until > now
      ? { count: entry.count + 1, until: entry.until }
      : { count: 1, until: now + failureWindowMs });
    throw new UnauthorizedException('Invalid email or password.');
  }
}

function assertLocalMode(): void {
  if (process.env.APP_MODE !== 'local') throw new NotFoundException();
}
