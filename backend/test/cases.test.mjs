import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createApp } from '../dist/app.js';
import { DatabaseService } from '../dist/database.service.js';
import { SessionService } from '../dist/session.service.js';

test('case submission validates fields, isolates clinics and records creation atomically', async () => {
  assert.equal(process.env.APP_MODE, 'local');
  assert.ok(['localhost', '127.0.0.1'].includes(new URL(process.env.DATABASE_URL).hostname));
  const app = await createApp();
  const db = app.get(DatabaseService).db;
  const sessions = app.get(SessionService);
  const marker = randomUUID();
  const users = [];
  const clinics = [];
  const slug = `case-test-${marker}`;
  try {
    for (const role of ['CLIENT', 'CLIENT', 'USER', 'STAFF']) {
      const email = `case-${randomUUID()}@example.local`;
      const user = await db.user.create({ data: { provider: 'local', providerSubject: email,
        email, displayName: 'Case demo', role, verification: role === 'CLIENT' ? 'APPROVED' : 'NONE' } });
      users.push({ ...user, token: sessions.issue(user).token });
    }
    for (const user of users.slice(0, 2)) {
      clinics.push(await db.clinic.create({ data: { name: 'Fictional case clinic', addressLine: 'Demo address',
        city: 'Sfax', postalCode: '3000', phone: '74000000', memberships: { create: { userId: user.id } } } }));
    }
    await db.service.create({ data: { slug, titleFr: 'Test', titleEn: 'Test' } });
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    const request = (method, path, user, body) => fetch(origin + '/api/v1' + path, {
      method, headers: { 'content-type': 'application/json', ...(user ? { authorization: `Bearer ${user.token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const body = { clinicId: clinics[0].id, serviceId: slug, referenceCode: 'DEMO-001', material: 'Zircone',
      inputKind: 'PHYSICAL', instructions: 'Fictional laboratory instructions.', dueAt: new Date(Date.now() + 7 * 86400000).toISOString() };
    assert.equal((await request('POST', '/cases', null, body)).status, 401);
    assert.equal((await request('POST', '/cases', users[2], body)).status, 403);
    assert.equal((await request('POST', '/cases', users[1], body)).status, 403);
    for (const patch of [{ dueAt: '2020-01-01T00:00:00Z' }, { dueAt: '2099-02-30T12:00:00Z' },
      { instructions: ' ' }, { material: '' }, { referenceCode: 'patient name' }, { inputKind: 'OTHER' },
      { attachments: ['https://example.local/file.stl'] }, { status: 'DELIVERED' }, { creatorId: users[1].id }]) {
      assert.equal((await request('POST', '/cases', users[0], { ...body, ...patch })).status, 400);
    }
    const created = [];
    for (const inputKind of ['PHYSICAL', 'DIGITAL']) {
      const response = await request('POST', '/cases', users[0], { ...body, inputKind });
      assert.equal(response.status, 201);
      const item = await response.json();
      created.push(item);
      assert.equal(item.status, 'REQUESTED');
      assert.equal(item.creatorId, users[0].id);
      assert.equal(item.inputKind, inputKind);
      assert.equal(item.dueAt, body.dueAt);
      assert.equal((await request('GET', `/cases/${item.id}`, users[0])).status, 200);
      assert.equal((await request('GET', `/cases/${item.id}`, users[1])).status, 404);
      assert.equal((await request('GET', `/cases/${item.id}`, users[3])).status, 200);
      const audit = await db.auditEvent.findMany({ where: { targetId: item.id } });
      assert.equal(audit.length, 1);
      assert.equal(audit[0].actorId, users[0].id);
      assert.equal(audit[0].action, 'case.requested');
      assert.equal(audit[0].detail, null);
    }
    assert.notEqual(created[0].code, created[1].code);
    // Staff may create for a clinic without pretending to be its dentist.
    assert.equal((await request('POST', '/cases', users[3], body)).status, 201);
    await db.service.update({ where: { slug }, data: { active: false } });
    assert.equal((await request('POST', '/cases', users[0], body)).status, 409);
    assert.equal(await db.dentalCase.count({ where: { serviceId: slug } }), 3);
    await db.clinicMembership.delete({ where: { userId_clinicId: { userId: users[0].id, clinicId: clinics[0].id } } });
    assert.equal((await request('GET', `/cases/${created[0].id}`, users[0])).status, 404);
    const contract = await (await fetch(origin + '/swagger-json')).json();
    assert.ok(contract.paths['/api/v1/cases'].post.responses['403']);
    assert.ok(contract.paths['/api/v1/cases/{id}'].get.responses['404']);
  } finally {
    await db.auditEvent.deleteMany({ where: { actorId: { in: users.map(user => user.id) } } });
    await db.dentalCase.deleteMany({ where: { serviceId: slug } });
    await db.clinic.deleteMany({ where: { id: { in: clinics.map(clinic => clinic.id) } } });
    await db.user.deleteMany({ where: { id: { in: users.map(user => user.id) } } });
    await db.service.deleteMany({ where: { slug } });
    await app.close();
  }
});
