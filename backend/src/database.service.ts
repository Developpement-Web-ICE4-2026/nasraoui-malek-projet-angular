import { Injectable, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private client?: PrismaClient;

  get db(): PrismaClient {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new ServiceUnavailableException('Database unavailable');
    this.client ??= new PrismaClient({
      adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 3000 }),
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
