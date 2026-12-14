import { Injectable, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private client?: PrismaClient;

  get db(): PrismaClient {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new ServiceUnavailableException('Database unavailable');
    if (process.env.APP_MODE === 'hosted') {
      let url: URL;
      try { url = new URL(connectionString); }
      catch { throw new ServiceUnavailableException('Hosted database configuration is invalid.'); }
      if (!url.hostname.endsWith('.neon.tech') || !url.hostname.includes('-pooler')
        || !['require', 'verify-full'].includes(url.searchParams.get('sslmode') ?? '')) {
        throw new ServiceUnavailableException('Hosted runtime requires a pooled Neon TLS connection.');
      }
    }
    // The pg driver adapter sends and parses timestamps without an offset, so the session must be
    // UTC; otherwise timestamptz values shift by the server's zone (seen as +1 h with Africa/Lagos).
    this.client ??= new PrismaClient({
      adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: process.env.APP_MODE === 'hosted' ? 5000 : 3000,
        max: process.env.APP_MODE === 'hosted' ? 2 : 10, options: '-c TimeZone=UTC' }),
    });
    return this.client;
  }

  async isReady(): Promise<boolean> {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) return false;
    try {
      await this.db.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.client?.$disconnect();
  }
}
