import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../dist/generated/prisma/client.js';

const url = new URL(process.env.DATABASE_URL);
if (process.env.APP_MODE !== 'local' || !['localhost', '127.0.0.1', 'db'].includes(url.hostname)) {
  throw new Error('Demo seed requires APP_MODE=local and a local PostgreSQL host.');
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) });
try {
  await db.service.upsert({
    where: { slug: 'zirconia' },
    create: { slug: 'zirconia', titleFr: 'Prothèses en zircone', titleEn: 'Zirconia prostheses' },
    update: {},
  });
} finally {
  await db.$disconnect();
}
