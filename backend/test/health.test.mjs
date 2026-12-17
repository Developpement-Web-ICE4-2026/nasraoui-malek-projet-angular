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
  const bundle = await fetch(origin + '/swagger/swagger-ui-bundle.js');
  assert.equal(bundle.status, 200);
  assert.match(bundle.headers.get('content-type') ?? '', /javascript/);
  assert.match(await bundle.text(), /SwaggerUIBundle/);
  const initializer = await fetch(origin + '/swagger/swagger-ui-init.js');
  assert.equal(initializer.status, 200);
  assert.match(await initializer.text(), /SwaggerUIBundle/);
});

test('every published operation has a summary, responses and described parameters', async () => {
  const document = await (await fetch(origin + '/swagger-json')).json();
  const missing = [];
  const bodylessActions = new Set([
    'POST /api/v1/auth/logout', 'POST /api/v1/me/client-verification',
    'PATCH /api/v1/appointments/{id}/cancel', 'POST /api/v1/outbox/retry',
    'POST /api/v1/uploads/{id}/complete',
  ]);
  for (const [path, methods] of Object.entries(document.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      const label = `${method.toUpperCase()} ${path}`;
      if (!operation.summary?.trim()) missing.push(`${label}: summary`);
      if (!Object.keys(operation.responses ?? {}).length) missing.push(`${label}: responses`);
      for (const [status, response] of Object.entries(operation.responses ?? {})) {
        if (!response.description?.trim()) missing.push(`${label}: ${status} response description`);
        if (/^2/.test(status) && status !== '204' && !response.content?.['application/json']?.schema) {
          missing.push(`${label}: ${status} response schema`);
        }
      }
      for (const parameter of operation.parameters ?? []) {
        if (!parameter.description?.trim()) missing.push(`${label}: ${parameter.in} ${parameter.name} description`);
      }
      if (['post', 'put', 'patch'].includes(method) && !bodylessActions.has(label) &&
          !operation.requestBody?.content?.['application/json']?.schema) {
        missing.push(`${label}: request schema`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
