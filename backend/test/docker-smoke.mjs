// Run only inside the local Compose API: docker compose exec -T api node test/docker-smoke.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
assert.equal(process.env.APP_MODE, 'local');
assert.equal(process.env.SMTP_HOST, 'mailpit');
process.env.DATABASE_URL = `postgresql://selmi:${readFileSync('/run/app-db/password', 'utf8').trim()}@db:5432/selmi`;
const { createApp } = await import('../dist/application.js');
const { DatabaseService } = await import('../dist/database.service.js');
const { MailService } = await import('../dist/mail.service.js');
const app = await createApp();
await app.init();
const db = app.get(DatabaseService).db;
const mail = app.get(MailService);
const marker = randomUUID();
const keys = ['fr', 'en'].map(locale => `compose-smoke:${marker}:${locale}`);
try {
  for (const url of ['http://127.0.0.1:5000/api/v1/health/ready', 'http://127.0.0.1:5000/swagger',
    'http://frontend/api/v1/health/ready', 'http://frontend/compte', 'http://mailpit:8025/',
    'http://minio:9000/minio/health/live']) assert.equal((await fetch(url)).status, 200, url);
  assert.equal(await db.service.count({ where: { slug: 'zirconia' } }), 1);
  const entries = ['fr', 'en'].map((locale, i) => ({ eventKey: keys[i], toEmail: `${marker}@example.local`,
    locale, template: 'appointment.accepted', payload: { displayName: 'Docker demo', startAt: '2099-01-10T09:00:00Z' } }));
  await db.$transaction(tx => mail.enqueue(tx, [...entries, ...entries]));
  assert.equal(await db.emailOutbox.count({ where: { eventKey: { in: keys } } }), 2);
  await mail.deliver(keys);
  await mail.deliver(keys);
  assert.equal(await db.emailOutbox.count({ where: { eventKey: { in: keys }, status: 'SENT', attempts: 1 } }), 2);
  const inbox = await (await fetch(`http://mailpit:8025/api/v1/search?query=${encodeURIComponent(`to:${marker}@example.local`)}`)).json();
  assert.equal(inbox.messages.length, 2);
  assert.ok(inbox.messages.some(m => /confirmé/i.test(m.Subject)));
  assert.ok(inbox.messages.some(m => /confirmed/i.test(m.Subject)));
  console.log('PASS: readiness, Swagger, SPA/proxy, MinIO, repeatable seed, Mailpit FR/EN and idempotency.');
} finally {
  await db.emailOutbox.deleteMany({ where: { eventKey: { in: keys } } });
  await app.close();
}
