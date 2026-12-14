import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../dist/application.js';

test('hosted API exposes only the configured browser origin and disables local login', async () => {
  const saved = { mode: process.env.APP_MODE, origin: process.env.FRONTEND_ORIGIN };
  process.env.APP_MODE = 'hosted';
  process.env.FRONTEND_ORIGIN = 'https://app.example.test';
  const app = await createApp();
  try {
    await app.listen(0, '127.0.0.1');
    const base = await app.getUrl();
    const allowed = await fetch(base + '/api/v1/health', { headers: { origin: process.env.FRONTEND_ORIGIN } });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), process.env.FRONTEND_ORIGIN);
    const foreign = await fetch(base + '/api/v1/health', { headers: { origin: 'https://other.example.test' } });
    assert.equal(foreign.headers.get('access-control-allow-origin'), null);
    const login = await fetch(base + '/api/v1/auth/demo/login', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.test', password: 'long-enough-password' }) });
    assert.equal(login.status, 404);
  } finally {
    await app.close();
    if (saved.mode === undefined) delete process.env.APP_MODE; else process.env.APP_MODE = saved.mode;
    if (saved.origin === undefined) delete process.env.FRONTEND_ORIGIN; else process.env.FRONTEND_ORIGIN = saved.origin;
  }
});
