import { createPublicKey, createVerify, JsonWebKey } from 'node:crypto';
import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';

export interface GoogleIdentity {
  subject: string;
  email: string;
  name: string;
}

type KeySource = () => Promise<{ keys: (JsonWebKey & { kid?: string })[] }>;

const googleIssuers = ['accounts.google.com', 'https://accounts.google.com'];
const clockSkewSeconds = 60;

/**
 * Verifies a Google ID token on the server: RS256 signature against Google's published keys,
 * issuer, audience (GOOGLE_CLIENT_ID), expiry and verified email. No third-party dependency.
 */
@Injectable()
export class GoogleTokenVerifier {
  private keySource: KeySource = async () => {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/certs');
    if (!response.ok) throw new Error(`Google keys returned ${response.status}`);
    return response.json() as Promise<{ keys: (JsonWebKey & { kid?: string })[] }>;
  };
  private cache?: { keys: (JsonWebKey & { kid?: string })[]; until: number };

  /** Replaces Google's key endpoint; used by tests with locally generated keys. */
  useKeySource(source: KeySource): void {
    this.keySource = source;
    this.cache = undefined;
  }

  async verify(idToken: string): Promise<GoogleIdentity> {
    const audience = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!audience) throw new ServiceUnavailableException('Google sign-in is not configured.');

    const parts = idToken.split('.');
    if (parts.length !== 3) throw invalid();
    const [encodedHeader, encodedPayload, encodedSignature] = parts as [string, string, string];
    const header = decodeJson(encodedHeader);
    const payload = decodeJson(encodedPayload);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw invalid();

    const jwk = (await this.keys()).find(key => key.kid === header.kid);
    if (!jwk) throw invalid();
    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    if (!verifier.verify(createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(encodedSignature, 'base64url'))) {
      throw invalid();
    }

    const now = Math.floor(Date.now() / 1000);
    if (!googleIssuers.includes(String(payload.iss))) throw invalid();
    if (payload.aud !== audience) throw invalid();
    if (typeof payload.exp !== 'number' || payload.exp + clockSkewSeconds < now) throw invalid();
    if (typeof payload.iat === 'number' && payload.iat - clockSkewSeconds > now) throw invalid();
    if (typeof payload.sub !== 'string' || !payload.sub) throw invalid();
    if (typeof payload.email !== 'string' || payload.email_verified !== true) {
      throw new UnauthorizedException('A verified Google email address is required.');
    }
    const name = typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : payload.email;
    return { subject: payload.sub, email: payload.email.toLowerCase(), name: name.slice(0, 120) };
  }

  private async keys(): Promise<(JsonWebKey & { kid?: string })[]> {
    if (this.cache && this.cache.until > Date.now()) return this.cache.keys;
    try {
      const { keys } = await this.keySource();
      this.cache = { keys, until: Date.now() + 60 * 60 * 1000 };
      return keys;
    } catch {
      throw new ServiceUnavailableException('Google sign-in is temporarily unavailable.');
    }
  }
}

function decodeJson(segment: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch { /* fall through */ }
  throw invalid();
}

function invalid(): UnauthorizedException {
  return new UnauthorizedException('The Google credential is invalid or expired.');
}
