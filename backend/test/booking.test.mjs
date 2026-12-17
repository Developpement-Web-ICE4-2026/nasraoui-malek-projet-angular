import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createApp } from '../dist/application.js';
import { DatabaseService } from '../dist/database.service.js';
import { MailService, SmtpTransport } from '../dist/mail.service.js';

/** A tiny SMTP server standing in for Mailpit: records each message with decoded subject/body. */
async function startSmtp() {
  const messages = [];
  const server = createServer(socket => {
    socket.setEncoding('utf8');
    let buffer = '';
    let data = null;
    socket.write('220 test-smtp ready\r\n');
    socket.on('data', chunk => {
      buffer += chunk;
      let end;
      while ((end = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (data !== null) {
          if (line === '.') { messages.push(parseMime(data)); data = null; socket.write('250 queued\r\n'); } else data += `${line}\r\n`;
          continue;
        }
        const verb = line.slice(0, 4).toUpperCase();
        if (verb === 'EHLO') socket.write('250-test-smtp\r\n250 8BITMIME\r\n');
        else if (verb === 'DATA') { data = ''; socket.write('354 end with .\r\n'); }
        else if (verb === 'QUIT') socket.end('221 bye\r\n');
        else socket.write('250 OK\r\n');
      }
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { messages, port: server.address().port, close: () => new Promise(resolve => server.close(resolve)) };
}

function parseMime(raw) {
  const [head, body] = raw.split('\r\n\r\n');
  const header = name => new RegExp(`^${name}: (.*)$`, 'mi').exec(head)?.[1] ?? '';
  const decode = value => value.replace(/=\?UTF-8\?B\?([^?]+)\?=/g, (_, b64) => Buffer.from(b64, 'base64').toString('utf8'));
  return { to: header('To'), subject: decode(header('Subject')), text: Buffer.from(body.replace(/\s/g, ''), 'base64').toString('utf8') };
}

test('availability CRUD, atomic booking, expiry, decisions, ownership and email outbox', async () => {
  const compose = existsSync('/run/app-db/password');
  if (compose) process.env.DATABASE_URL = `postgresql://selmi:${readFileSync('/run/app-db/password', 'utf8').trim()}@db:5432/selmi`;
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(process.env.APP_MODE, 'local');
  assert.ok((compose ? ['db'] : ['localhost', '127.0.0.1']).includes(url.hostname));
  const run = randomUUID();
  const staffEmail = `staff-${run}@example.local`;
  const password = `local-test-${run}`;
  Object.assign(process.env, { DEMO_STAFF_EMAIL: staffEmail, DEMO_STAFF_PASSWORD: password });

  const smtp = await startSmtp();
  const app = await createApp();
  const database = app.get(DatabaseService);
  const mail = app.get(MailService);
  mail.useTransport(new SmtpTransport('127.0.0.1', smtp.port));
  const userIds = [];
  const slotIds = [];
  try {
    await app.listen(0, '127.0.0.1');
    const origin = (await app.getUrl()) + '/api/v1';
    const call = async (method, path, token, body) => {
      const response = await fetch(origin + path, {
        method,
        headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : undefined };
    };
    const register = async name => {
      const result = await call('POST', '/auth/demo/register', null, {
        email: `${name}-${run}@example.local`, password, displayName: `Dr ${name}`,
      });
      assert.equal(result.status, 201);
      userIds.push(result.body.user.id);
      return { token: result.body.token, id: result.body.user.id, email: `${name}-${run}@example.local` };
    };

    // Far-future, per-run base time so runs do not collide with each other's slots.
    const base = new Date(Date.now() + 200 * 86400_000);
    base.setUTCHours(0, 0, 0, 0);
    base.setTime(base.getTime() + Math.floor(Math.random() * 100) * 86400_000);
    const at = (hours, minutes = 0) => new Date(base.getTime() + (hours * 60 + minutes) * 60_000);
    const slotBody = (hours, length = 30) => ({ startAt: at(hours).toISOString(), endAt: at(hours, length).toISOString() });

    const staff = (await call('POST', '/auth/demo/login', null, { email: staffEmail, password })).body.token;
    const alice = await register('alice');
    const bob = await register('bob');

    // ---- SD-022: staff-managed, non-overlapping availability ----
    assert.equal((await call('POST', '/availability', alice.token, slotBody(8))).status, 403);
    assert.equal((await call('POST', '/availability', null, slotBody(8))).status, 401);
    const createSlot = async (hours, length) => {
      const result = await call('POST', '/availability', staff, slotBody(hours, length));
      assert.equal(result.status, 201, JSON.stringify(result.body));
      slotIds.push(result.body.id);
      return result.body;
    };
    const s1 = await createSlot(8);
    const s2 = await createSlot(8.5); // back-to-back with s1 is allowed (half-open ranges)
    const s3 = await createSlot(10);
    const s4 = await createSlot(11);
    assert.equal((await call('POST', '/availability', staff, { startAt: at(8, 15).toISOString(), endAt: at(8, 45).toISOString() })).status, 409);
    // Concurrent overlapping creations: the exclusion constraint lets exactly one through (409, not 500).
    const overlapping = await Promise.all([slotBody(20), slotBody(20, 45), slotBody(20, 60)].map(body => call('POST', '/availability', staff, body)));
    overlapping.filter(result => result.status === 201).forEach(result => slotIds.push(result.body.id));
    assert.deepEqual(overlapping.map(result => result.status).sort(), [201, 409, 409]);
    assert.equal((await call('POST', '/availability', staff, slotBody(12, 5))).status, 400);
    assert.equal((await call('POST', '/availability', staff, slotBody(12, 300))).status, 400);
    assert.equal((await call('POST', '/availability', staff, { startAt: '2027-01-12T09:00:00', endAt: '2027-01-12T09:30:00' })).status, 400);
    assert.equal((await call('POST', '/availability', staff, { startAt: '2020-01-12T09:00:00Z', endAt: '2020-01-12T09:30:00Z' })).status, 400);
    assert.equal((await call('POST', '/availability', staff, { ...slotBody(13), extra: 1 })).status, 400);

    const moved = await call('PUT', `/availability/${s3.id}`, staff, slotBody(14));
    assert.equal(moved.status, 200);
    assert.equal(moved.body.startAt, at(14).toISOString());
    assert.equal((await call('PUT', `/availability/${s3.id}`, staff, slotBody(8.25))).status, 409);
    assert.equal((await call('DELETE', `/availability/${s3.id}`, staff)).status, 204);
    assert.equal((await call('DELETE', `/availability/${s3.id}`, staff)).status, 404);
    const free = (await call('GET', '/availability')).body.map(slot => slot.id);
    assert.ok(free.includes(s1.id) && free.includes(s2.id) && !free.includes(s3.id));

    // ---- SD-023: request and atomic reservation ----
    assert.equal((await call('POST', '/appointments', staff, { slotId: s1.id, reason: 'Présentation du laboratoire' })).status, 403);
    assert.equal((await call('POST', '/appointments', alice.token, { slotId: s1.id, reason: 'court' })).status, 400);
    assert.equal((await call('POST', '/appointments', alice.token, { slotId: randomUUID(), reason: 'Présentation du laboratoire' })).status, 404);
    const reason = 'Secret clinical detail that must never be emailed';
    const aliceRequest = await call('POST', '/appointments', alice.token, { slotId: s1.id, reason });
    assert.equal(aliceRequest.status, 201);
    assert.equal(aliceRequest.body.status, 'PENDING');
    const holdHours = (Date.parse(aliceRequest.body.holdUntil) - Date.now()) / 3600_000;
    assert.ok(holdHours > 23.9 && holdHours <= 24, `hold is 24 h, got ${holdHours}`);
    assert.ok(!(await call('GET', '/availability')).body.some(slot => slot.id === s1.id));
    const managed = (await call('GET', '/availability/manage', staff)).body.find(slot => slot.id === s1.id);
    assert.equal(managed.state, 'HELD');
    assert.equal(managed.holder, 'Dr alice');
    assert.equal((await call('PUT', `/availability/${s1.id}`, staff, slotBody(15))).status, 409);
    assert.equal((await call('DELETE', `/availability/${s1.id}`, staff)).status, 409);
    assert.equal((await call('POST', '/appointments', bob.token, { slotId: s1.id, reason: 'Je souhaite ce créneau' })).status, 409);

    // Acknowledgment email: localized, Tunis time, no free-text reason.
    const ack = smtp.messages.find(message => message.to === `<${alice.email}>`);
    assert.ok(ack, 'acknowledgment delivered');
    assert.equal(ack.subject, 'SelmiDental — Demande de rendez-vous reçue');
    assert.match(ack.text, /heure de Tunis/);
    assert.ok(!ack.text.includes(reason));

    // Concurrent requests for one slot: exactly one wins.
    const racers = [];
    for (let index = 0; index < 6; index += 1) racers.push(await register(`racer${index}`));
    const results = await Promise.all(racers.map(racer =>
      call('POST', '/appointments', racer.token, { slotId: s4.id, reason: 'Demande simultanée de test' })));
    assert.deepEqual(results.map(result => result.status).sort(), [201, 409, 409, 409, 409, 409]);
    assert.equal(await database.db.appointment.count({ where: { slotId: s4.id, status: { in: ['PENDING', 'ACCEPTED'] } } }), 1);
    const winner = results.find(result => result.status === 201).body;

    // An elapsed hold frees the slot; the old request becomes EXPIRED with history.
    await database.db.appointment.update({ where: { id: aliceRequest.body.id }, data: { holdUntil: new Date(Date.now() - 60_000) } });
    const bobRequest = await call('POST', '/appointments', bob.token, { slotId: s1.id, reason: 'Je souhaite ce créneau' });
    assert.equal(bobRequest.status, 201);
    const aliceDetail = await call('GET', `/appointments/${aliceRequest.body.id}`, alice.token);
    assert.equal(aliceDetail.status, 200);
    assert.equal(aliceDetail.body.status, 'EXPIRED');
    assert.deepEqual(aliceDetail.body.events.map(event => event.action), ['requested', 'expired']);
    assert.equal((await call('PATCH', `/appointments/${aliceRequest.body.id}/decision`, staff, { decision: 'ACCEPT' })).status, 409);

    // Ownership: another user can neither read nor cancel; ids are validated.
    assert.equal((await call('GET', `/appointments/${aliceRequest.body.id}`, bob.token)).status, 403);
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/cancel`, alice.token)).status, 403);
    assert.equal((await call('GET', '/appointments/not-a-uuid', bob.token)).status, 400);
    assert.equal((await call('GET', '/appointments', bob.token)).status, 403);
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, bob.token, { decision: 'ACCEPT' })).status, 403);
    assert.ok((await call('GET', '/appointments/mine', alice.token)).body.every(row => row.id === aliceRequest.body.id));

    // ---- SD-024: decisions, counterproposal, cancellation ----
    assert.equal((await call('GET', '/appointments?status=bogus', staff)).status, 400);
    assert.ok((await call('GET', '/appointments?status=PENDING', staff)).body.some(row => row.id === bobRequest.body.id && row.requester.displayName === 'Dr bob'));
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'RESCHEDULE' })).status, 400);
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'ACCEPT', slotId: s2.id })).status, 400);
    const accepted = await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'ACCEPT', note: 'Confirmé par téléphone' });
    assert.equal(accepted.status, 200);
    assert.equal(accepted.body.status, 'ACCEPTED');
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'REJECT' })).status, 409);
    assert.equal((await call('GET', '/availability/manage', staff)).body.find(slot => slot.id === s1.id).state, 'BOOKED');

    // Counterproposal onto an occupied slot rolls back and keeps the original.
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'RESCHEDULE', slotId: s4.id })).status, 409);
    assert.equal((await call('GET', `/appointments/${bobRequest.body.id}`, staff)).body.slotId, s1.id);
    const rescheduled = await call('PATCH', `/appointments/${bobRequest.body.id}/decision`, staff, { decision: 'RESCHEDULE', slotId: s2.id });
    assert.equal(rescheduled.status, 200);
    assert.equal(rescheduled.body.slotId, s2.id);
    assert.equal(rescheduled.body.startAt, s2.startAt);
    assert.ok((await call('GET', '/availability')).body.some(slot => slot.id === s1.id), 'original slot released');

    const rejected = await call('PATCH', `/appointments/${winner.id}/decision`, staff, { decision: 'REJECT' });
    assert.equal(rejected.body.status, 'REJECTED');
    assert.ok((await call('GET', '/availability')).body.some(slot => slot.id === s4.id));

    const canceled = await call('PATCH', `/appointments/${bobRequest.body.id}/cancel`, bob.token);
    assert.equal(canceled.status, 200);
    assert.equal(canceled.body.status, 'CANCELED');
    assert.equal((await call('PATCH', `/appointments/${bobRequest.body.id}/cancel`, bob.token)).status, 409);
    const history = (await call('GET', `/appointments/${bobRequest.body.id}`, bob.token)).body.events;
    assert.deepEqual(history.map(event => event.action), ['requested', 'accepted', 'rescheduled', 'canceled']);
    assert.equal(history[1].note, 'Confirmé par téléphone');

    // Per-user limit of three open requests.
    const extra = [await createSlot(16), await createSlot(17), await createSlot(18), await createSlot(19)];
    const carol = await register('carol');
    for (const slot of extra.slice(0, 3)) {
      assert.equal((await call('POST', '/appointments', carol.token, { slotId: slot.id, reason: 'Limite de demandes ouvertes' })).status, 201);
    }
    assert.equal((await call('POST', '/appointments', carol.token, { slotId: extra[3].id, reason: 'Limite de demandes ouvertes' })).status, 409);

    // Deleting a free slot keeps past appointment history (slotId becomes NULL).
    assert.equal((await call('DELETE', `/availability/${s4.id}`, staff)).status, 204);
    assert.equal((await database.db.appointment.findUnique({ where: { id: winner.id } })).slotId, null);

    // ---- SD-025: outbox, idempotency, failure visibility and retry ----
    const bobSubjects = smtp.messages.filter(message => message.to === `<${bob.email}>`).map(message => message.subject);
    assert.deepEqual(bobSubjects, [
      'SelmiDental — Demande de rendez-vous reçue', 'SelmiDental — Rendez-vous confirmé',
      'SelmiDental — Nouvel horaire de rendez-vous', 'SelmiDental — Rendez-vous annulé',
    ]);
    const testEmails = [alice, bob, carol, ...racers].map(user => user.email);
    assert.equal(await database.db.emailOutbox.count({ where: { toEmail: { in: testEmails }, status: { not: 'SENT' } } }), 0);

    const key = `test:${run}`;
    const entry = { eventKey: key, toEmail: alice.email, locale: 'en', template: 'appointment.accepted', payload: { displayName: 'Dr alice', startAt: s2.startAt } };
    await database.db.$transaction(tx => mail.enqueue(tx, [entry]));
    await database.db.$transaction(tx => mail.enqueue(tx, [entry]));
    assert.equal(await database.db.emailOutbox.count({ where: { eventKey: key } }), 1);

    const closed = createServer();
    await new Promise(resolve => closed.listen(0, '127.0.0.1', resolve));
    const deadPort = closed.address().port;
    await new Promise(resolve => closed.close(resolve));
    mail.useTransport(new SmtpTransport('127.0.0.1', deadPort, 1000));
    await mail.deliver([key]);
    const failed = await database.db.emailOutbox.findUnique({ where: { eventKey: key } });
    assert.equal(failed.status, 'FAILED');
    assert.equal(failed.attempts, 1);
    assert.ok(failed.lastError);
    assert.ok((await call('GET', '/outbox', staff)).body.some(row => row.eventKey === key && row.status === 'FAILED'));
    assert.equal((await call('GET', '/outbox', alice.token)).status, 403);

    mail.useTransport(new SmtpTransport('127.0.0.1', smtp.port));
    const before = smtp.messages.length;
    assert.equal((await call('POST', '/outbox/retry', staff)).status, 200);
    const sent = await database.db.emailOutbox.findUnique({ where: { eventKey: key } });
    assert.equal(sent.status, 'SENT');
    assert.equal(sent.attempts, 2);
    const english = smtp.messages.slice(before).find(message => message.to === `<${alice.email}>`);
    assert.equal(english.subject, 'SelmiDental — Appointment confirmed');
    assert.match(english.text, /Tunis time/);
    await call('POST', '/outbox/retry', staff);
    assert.equal(smtp.messages.filter(message => message.to === `<${alice.email}>`).length, 2, 'sent messages are never resent');
  } finally {
    await database.db.emailOutbox.deleteMany({ where: { toEmail: { endsWith: `-${run}@example.local` } } });
    await database.db.user.deleteMany({ where: { id: { in: userIds } } });
    await database.db.availabilitySlot.deleteMany({ where: { id: { in: slotIds } } });
    await database.db.auditEvent.deleteMany({ where: { targetId: { in: slotIds } } });
    await app.close();
    await smtp.close();
  }
});
