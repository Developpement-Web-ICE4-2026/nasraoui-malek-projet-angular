import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import type { ClientVerification, Role } from './generated/prisma/client.js';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  verification: ClientVerification;
  locale: string;
  provider: string;
}

export interface IssuedSession {
  token: string;
  expiresAt: string;
  user: SessionUser;
}

export const sessionUserFields = {
  id: true, email: true, displayName: true, role: true, verification: true, locale: true, provider: true,
} as const;

const sessionLifetimeMs = 60 * 60 * 1000;

/**
 * Only a hash of each opaque bearer token is stored in PostgreSQL. Sessions remain valid
 * across API instances; the user row is re-read so role changes take effect immediately.
 */
@Injectable()
export class SessionService {
  constructor(private readonly database: DatabaseService) {}

  async issue(user: SessionUser): Promise<IssuedSession> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + sessionLifetimeMs);
    await this.database.db.authSession.create({ data: {
      tokenHash: hashToken(token), userId: user.id, provider: user.provider, expiresAt,
    } });
    return { token, expiresAt: expiresAt.toISOString(), user };
  }

  async resolve(token: string): Promise<SessionUser | null> {
    const tokenHash = hashToken(token);
    const session = await this.database.db.authSession.findUnique({ where: { tokenHash }, select: {
      userId: true, provider: true, expiresAt: true,
    } });
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await this.database.db.authSession.deleteMany({ where: { tokenHash } });
      return null;
    }
    // Local demonstration identities stop working as soon as the API leaves local mode.
    if (session.provider === 'local' && process.env.APP_MODE !== 'local') return null;
    const user = await this.database.db.user.findUnique({ where: { id: session.userId }, select: sessionUserFields });
    if (!user) await this.database.db.authSession.deleteMany({ where: { tokenHash } });
    return user;
  }

  async revoke(token: string): Promise<void> {
    await this.database.db.authSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
