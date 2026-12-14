import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../dist/generated/prisma/client.js';
import { directHostedUrl } from './hosted-target.mjs';

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: directHostedUrl(), max: 1,
  connectionTimeoutMillis: 5000, options: '-c TimeZone=UTC' }) });
try {
  await db.service.upsert({
    where: { slug: 'zirconia' },
    create: { slug: 'zirconia', titleFr: 'Prothèses en zircone', titleEn: 'Zirconia prostheses',
      coverPhoto: 'milling-machine', galleryPhotos: ['resin-printer-1', 'intraoral-scanner'] },
    update: {},
  });
} finally {
  await db.$disconnect();
}
