import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { createApp } from '../dist/application.js';
import { DatabaseService } from '../dist/database.service.js';

test('hosted email registration, login, revocation and shared database throttle', async () => {
  assert.equal(process.env.APP_MODE, 'hosted');
  assert.ok(new URL(process.env.DATABASE_URL).hostname.includes('-pooler'));
  assert.ok(process.env.AUTH_RATE_LIMIT_KEY?.length >= 32);
  const run = randomUUID();
  const email = `hosted-auth-${run}@example.test`;
  const password = `test-${run}`;
  const client = `synthetic-${run}`;
  const key = (action, value) => createHmac('sha256', process.env.AUTH_RATE_LIMIT_KEY)
    .update(`${action}|${value}`).digest('hex');
  const app = await createApp();
  const db = app.get(DatabaseService).db;
  let userId;
  try {
    await app.listen(0, '127.0.0.1');
    const base = `${await app.getUrl()}/api/v1/auth`;
    const call = async (path, body, token) => {
      const response = await fetch(base + path, { method: 'POST', headers: {
        'content-type': 'application/json', 'x-vercel-forwarded-for': client,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      }, body: JSON.stringify(body) });
      return { status: response.status, cookie: response.headers.get('set-cookie'),
        body: response.status === 204 ? null : await response.json() };
    };
    const registered = await call('/email/register', { email, password, displayName: 'Synthetic Dentist' });
    assert.equal(registered.status, 201);
    assert.equal(registered.cookie, null);
    assert.equal(registered.body.user.role, 'USER');
    assert.equal(registered.body.user.verification, 'NONE');
    assert.equal(registered.body.user.provider, 'email');
    userId = registered.body.user.id;
    assert.equal((await call('/demo/login', { email, password })).status, 404);
    assert.equal((await call('/email/register', { email, password, displayName: 'Duplicate' })).status, 409);
    const login = await call('/email/login', { email, password });
    assert.equal(login.status, 200);
    assert.equal(login.cookie, null);
    assert.equal((await fetch(base + '/me', { headers: { authorization: `Bearer ${login.body.token}` } })).status, 200);
    assert.equal((await call('/logout', {}, login.body.token)).status, 204);
    assert.equal((await fetch(base + '/me', { headers: { authorization: `Bearer ${login.body.token}` } })).status, 401);
    for (let i = 0; i < 5; i++) assert.equal((await call('/email/login', { email, password: `wrong-${i}-password` })).status, 401);
    assert.equal((await call('/email/login', { email, password })).status, 429);
  } finally {
    if (userId) await db.user.delete({ where: { id: userId } });
    await db.authRateLimit.deleteMany({ where: { key: { in: [key('register', client), key('login', `${client}|${email}`)] } } });
    await app.close();
  }
});
