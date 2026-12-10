import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';

export interface DemoSession {
  email: string;
  role: 'STAFF';
  expiresAt: number;
}

@Injectable()
export class DemoAuthService {
  private readonly sessions = new Map<string, DemoSession>();

  login(email: string, password: string): { token: string; email: string; role: 'STAFF'; expiresAt: string } {
    if (process.env.APP_MODE !== 'local') throw new NotFoundException();

    const configuredEmail = process.env.DEMO_STAFF_EMAIL?.trim().toLowerCase();
    const configuredPassword = process.env.DEMO_STAFF_PASSWORD;
    if (!configuredEmail || !configuredPassword) {
      throw new ServiceUnavailableException('Local staff sign-in is not configured.');
    }

    const emailMatches = constantTimeEqual(email.trim().toLowerCase(), configuredEmail);
    const passwordMatches = constantTimeEqual(password, configuredPassword);
    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    for (const [sessionToken, session] of this.sessions) {
      if (session.expiresAt <= Date.now() || session.email === configuredEmail) {
        this.sessions.delete(sessionToken);
      }
    }
    const token = randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + 60 * 60 * 1000;
    this.sessions.set(token, { email: configuredEmail, role: 'STAFF', expiresAt });
    return { token, email: configuredEmail, role: 'STAFF', expiresAt: new Date(expiresAt).toISOString() };
  }

  authenticate(token: string): DemoSession | null {
    if (process.env.APP_MODE !== 'local') return null;
    const session = this.sessions.get(token);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      this.sessions.delete(token);
      return null;
    }
    return session;
  }

  revoke(token: string): void {
    this.sessions.delete(token);
  }
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftDigest = createHash('sha256').update(left).digest();
  const rightDigest = createHash('sha256').update(right).digest();
  return timingSafeEqual(leftDigest, rightDigest);
}
