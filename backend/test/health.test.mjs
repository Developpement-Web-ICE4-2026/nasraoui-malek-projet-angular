import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../dist/application.js';

let app;
let origin;

before(async () => {
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  origin = await app.getUrl();
});

after(async () => { await app?.close(); });

test('versioned health endpoint reports that the HTTP process is alive', async () => {
  const response = await fetch(origin + '/api/v1/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('unversioned routes are absent', async () => {
  assert.equal((await fetch(origin + '/health')).status, 404);
});

test('readiness returns 503 when no database URL is configured', async () => {
  const previous = process.env.DATABASE_URL;
  try {
    delete process.env.DATABASE_URL;
    const response = await fetch(origin + '/api/v1/health/ready');
    assert.equal(response.status, 503);
    assert.equal((await response.json()).message, 'Database unavailable');
  } finally {
    if (previous !== undefined) process.env.DATABASE_URL = previous;
  }
});

test('the published OpenAPI contract describes the actual health result', async () => {
  const response = await fetch(origin + '/swagger-json');
  assert.equal(response.status, 200);
  const document = await response.json();
  const operation = document.paths['/api/v1/health'].get;
  assert.equal(operation.responses['200'].content['application/json'].schema.$ref,
    '#/components/schemas/HealthResponse');
  assert.deepEqual(document.components.schemas.HealthResponse.properties.status.enum, ['ok']);
  const ui = await fetch(origin + '/swagger');
  assert.equal(ui.status, 200);
  assert.match(await ui.text(), /swagger-ui/);
});
