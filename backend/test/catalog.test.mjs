import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createApp } from '../dist/application.js';
import { DatabaseService } from '../dist/database.service.js';

test('public API includes published services and conceals unpublished records', async () => {
  if (existsSync('/run/app-db/password')) process.env.DATABASE_URL = `postgresql://selmi:${readFileSync('/run/app-db/password', 'utf8').trim()}@db:5432/selmi`;
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(process.env.APP_MODE, 'local');
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname) || (url.hostname === 'db' && existsSync('/run/app-db/password')));
  const previousEmail = process.env.DEMO_STAFF_EMAIL;
  const previousPassword = process.env.DEMO_STAFF_PASSWORD;
  const previousMode = process.env.APP_MODE;
  const staffEmail = `staff-${randomUUID()}@example.local`;
  const staffPassword = `local-test-${randomUUID()}`;
  process.env.DEMO_STAFF_EMAIL = staffEmail;
  process.env.DEMO_STAFF_PASSWORD = staffPassword;
  const app = await createApp();
  const database = app.get(DatabaseService);
  const slug = 'test-' + randomUUID();
  const hiddenSlug = slug + '-hidden';
  const managedSlug = 'managed-' + randomUUID();
  try {
    await database.db.service.createMany({ data: [
      { slug, titleFr: 'Test public', titleEn: 'Published test', active: true },
      { slug: hiddenSlug, titleFr: 'Test privé', titleEn: 'Private test', active: false },
    ] });
    await app.listen(0, '127.0.0.1');
    const origin = await app.getUrl();
    assert.equal((await fetch(origin + '/api/v1/services/manage')).status, 401);
    assert.equal((await fetch(origin + '/api/v1/services', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ slug, titleFr: 'Sans accès', titleEn: 'No access' }),
    })).status, 401);

    process.env.DEMO_STAFF_PASSWORD = '';
    assert.equal((await fetch(origin + '/api/v1/auth/demo/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: staffEmail, password: staffPassword }),
    })).status, 503);
    process.env.DEMO_STAFF_PASSWORD = staffPassword;

    const invalidLogin = await fetch(origin + '/api/v1/auth/demo/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: staffEmail, password: 'wrong-password-123' }),
    });
    assert.equal(invalidLogin.status, 401);
    const login = await fetch(origin + '/api/v1/auth/demo/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: staffEmail, password: staffPassword }),
    });
    assert.equal(login.status, 200);
    const session = await login.json();
    assert.equal(session.user.role, 'STAFF');
    assert.ok(Date.parse(session.expiresAt) > Date.now());
    const headers = {
      authorization: `Bearer ${session.token}`,
      'content-type': 'application/json',
    };
    assert.equal((await fetch(origin + '/api/v1/dashboard/pending')).status, 401);
    const counts = await fetch(origin + '/api/v1/dashboard/pending', { headers });
    assert.equal(counts.status, 200);
    assert.deepEqual(Object.keys(await counts.json()).sort(), ['appointments', 'cases', 'verification']);

    const response = await fetch(origin + '/api/v1/services');
    assert.equal(response.status, 200);
    const list = await response.json();
    assert.ok(list.some(item => item.slug === slug));
    assert.ok(!list.some(item => item.slug === hiddenSlug));
    const detail = await fetch(origin + '/api/v1/services/' + slug);
    assert.equal(detail.status, 200);
    assert.deepEqual(await detail.json(), { slug, titleFr: 'Test public', titleEn: 'Published test', coverPhoto: null, galleryPhotos: [] });
    for (const missing of [hiddenSlug, 'missing', 'invalid!']) {
      assert.equal((await fetch(origin + '/api/v1/services/' + missing)).status, 404);
    }

    assert.equal((await fetch(origin + '/api/v1/services', {
      method: 'POST', headers,
      body: JSON.stringify({ slug: 'Invalid Slug', titleFr: 'Titre', titleEn: 'Title' }),
    })).status, 400);
    assert.equal((await fetch(origin + '/api/v1/services', {
      method: 'POST', headers,
      body: JSON.stringify({ slug: managedSlug, titleFr: 'Titre', titleEn: 'Title', role: 'ADMIN' }),
    })).status, 400);

    const create = await fetch(origin + '/api/v1/services', {
      method: 'POST', headers,
      body: JSON.stringify({ slug: managedSlug, titleFr: 'Service français', titleEn: 'English service' }),
    });
    assert.equal(create.status, 201);
    assert.deepEqual(await create.json(), {
      slug: managedSlug, titleFr: 'Service français', titleEn: 'English service', active: true, coverPhoto: null, galleryPhotos: [],
    });
    assert.equal((await fetch(origin + '/api/v1/services', {
      method: 'POST', headers,
      body: JSON.stringify({ slug: managedSlug, titleFr: 'Doublon', titleEn: 'Duplicate' }),
    })).status, 409);
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'PATCH', headers, body: JSON.stringify({}),
    })).status, 400);

    const update = await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'PATCH', headers,
      body: JSON.stringify({ titleEn: 'Updated English service' }),
    });
    assert.equal(update.status, 200);
    assert.equal((await update.json()).titleEn, 'Updated English service');
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'PATCH', headers, body: JSON.stringify({ coverPhoto: '/private/leak.png' }),
    })).status, 400);
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'PATCH', headers, body: JSON.stringify({ galleryPhotos: ['milling-machine', 'milling-machine'] }),
    })).status, 400);
    const photoUpdate = await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'PATCH', headers, body: JSON.stringify({ coverPhoto: 'milling-machine', galleryPhotos: ['resin-printer-1', 'intraoral-scanner'] }),
    });
    assert.equal(photoUpdate.status, 200);
    assert.deepEqual((await photoUpdate.json()).galleryPhotos, ['resin-printer-1', 'intraoral-scanner']);
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug)).status, 200);

    const archive = await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'DELETE', headers,
    });
    assert.equal(archive.status, 204);
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug, {
      method: 'DELETE', headers,
    })).status, 404);
    assert.equal((await fetch(origin + '/api/v1/services/' + managedSlug)).status, 404);
    const managed = await fetch(origin + '/api/v1/services/manage', {
      headers: { authorization: headers.authorization },
    });
    assert.equal(managed.status, 200);
    assert.ok((await managed.json()).some(item => item.slug === managedSlug && !item.active));

    const logout = await fetch(origin + '/api/v1/auth/logout', {
      method: 'POST', headers: { authorization: headers.authorization },
    });
    assert.equal(logout.status, 204);
    assert.equal((await fetch(origin + '/api/v1/services/manage', {
      headers: { authorization: headers.authorization },
    })).status, 401);

    const swagger = await fetch(origin + '/swagger-json');
    assert.equal(swagger.status, 200);
    const contract = await swagger.json();
    assert.ok(contract.paths['/api/v1/services'].post);
    assert.ok(contract.paths['/api/v1/services/manage'].get);
    assert.ok(contract.paths['/api/v1/services/{slug}'].patch);
    assert.ok(contract.paths['/api/v1/services/{slug}'].delete);
    assert.ok(contract.paths['/api/v1/auth/demo/login'].post);
    assert.ok(contract.paths['/api/v1/auth/logout'].post);

    process.env.APP_MODE = 'production';
    assert.equal((await fetch(origin + '/api/v1/auth/demo/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: staffEmail, password: staffPassword }),
    })).status, 404);
    assert.equal((await fetch(origin + '/api/v1/services/manage', {
      headers: { authorization: headers.authorization },
    })).status, 401);
  } finally {
    await database.db.user.deleteMany({ where: { provider: 'local', providerSubject: staffEmail } });
    await database.db.service.deleteMany({ where: { slug: { in: [slug, hiddenSlug, managedSlug] } } });
    await app.close();
    if (previousEmail === undefined) delete process.env.DEMO_STAFF_EMAIL;
    else process.env.DEMO_STAFF_EMAIL = previousEmail;
    if (previousPassword === undefined) delete process.env.DEMO_STAFF_PASSWORD;
    else process.env.DEMO_STAFF_PASSWORD = previousPassword;
    if (previousMode === undefined) delete process.env.APP_MODE;
    else process.env.APP_MODE = previousMode;
  }
});
