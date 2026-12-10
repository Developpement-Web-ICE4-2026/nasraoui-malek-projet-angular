import { randomBytes } from 'node:crypto';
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
 * Opaque, short-lived bearer sessions kept in API memory. The user row is re-read on every
 * request so a role change or verification decision takes effect immediately.
 */
@Injectable()
export class SessionService {
  private readonly sessions = new Map<string, { userId: string; provider: string; expiresAt: number }>();

  constructor(private readonly database: DatabaseService) {}

  issue(user: SessionUser): IssuedSession {
    const now = Date.now();
    for (const [token, session] of this.sessions) {
      if (session.expiresAt <= now) this.sessions.delete(token);
    }
    const token = randomBytes(32).toString('base64url');
    const expiresAt = now + sessionLifetimeMs;
    this.sessions.set(token, { userId: user.id, provider: user.provider, expiresAt });
    return { token, expiresAt: new Date(expiresAt).toISOString(), user };
  }

  async resolve(token: string): Promise<SessionUser | null> {
    const session = this.sessions.get(token);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      this.sessions.delete(token);
      return null;
    }
    // Local demonstration identities stop working as soon as the API leaves local mode.
    if (session.provider === 'local' && process.env.APP_MODE !== 'local') return null;
    const user = await this.database.db.user.findUnique({ where: { id: session.userId }, select: sessionUserFields });
    if (!user) this.sessions.delete(token);
    return user;
  }

  revoke(token: string): void {
    this.sessions.delete(token);
  }
}
