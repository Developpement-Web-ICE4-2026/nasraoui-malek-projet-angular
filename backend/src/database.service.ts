import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private client?: PrismaClient;

  async isReady(): Promise<boolean> {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) return false;
    try {
      this.client ??= new PrismaClient({
        adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 3000 }),
      });
      await this.client.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.client?.$disconnect();
  }
}
