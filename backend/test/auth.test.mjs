import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createSign, generateKeyPairSync, randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createApp } from '../dist/application.js';
import { DatabaseService } from '../dist/database.service.js';
import { GoogleTokenVerifier } from '../dist/google-token.verifier.js';
import { SessionService } from '../dist/session.service.js';

const savedEnv = { ...process.env };

function signGoogleToken(privateKey, kid, claims) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', kid, typ: 'JWT' })}.${encode(claims)}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(privateKey).toString('base64url');
  return `${unsigned}.${signature}`;
}

test('roles, client verification, clinic ownership, audit and Google token verification', async () => {
  const compose = existsSync('/run/app-db/password');
  if (compose) process.env.DATABASE_URL = `postgresql://selmi:${readFileSync('/run/app-db/password', 'utf8').trim()}@db:5432/selmi`;
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(process.env.APP_MODE, 'local');
  assert.ok((compose ? ['db'] : ['localhost', '127.0.0.1']).includes(url.hostname));
  const run = randomUUID();
  const adminEmail = `admin-${run}@example.local`;
  const staffEmail = `staff-${run}@example.local`;
  const dentistEmail = `dentist-${run}@example.local`;
  const otherEmail = `other-${run}@example.local`;
  const password = `local-test-${run}`;
  Object.assign(process.env, {
    DEMO_ADMIN_EMAIL: adminEmail, DEMO_ADMIN_PASSWORD: password,
    DEMO_STAFF_EMAIL: staffEmail, DEMO_STAFF_PASSWORD: password,
    GOOGLE_CLIENT_ID: `test-${run}.apps.googleusercontent.com`,
  });

  const app = await createApp();
  const database = app.get(DatabaseService);
  const googleSubject = `google-sub-${run}`;
  const createdClinicIds = [];
  try {
    await app.listen(0, '127.0.0.1');
    const origin = (await app.getUrl()) + '/api/v1';
    const call = async (method, path, token, body) => {
      const response = await fetch(origin + path, {
        method,
        headers: {
          ...(token ? { authorization: `Bearer ${token}` } : {}),
          ...(body ? { 'content-type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : undefined };
    };

    // Registration yields USER by default and ignores attempts to pick a role.
    assert.equal((await call('POST', '/auth/demo/register', null, {
      email: dentistEmail, password, displayName: 'Dr Test', role: 'ADMIN',
    })).status, 400);
    const registered = await call('POST', '/auth/demo/register', null, { email: dentistEmail, password, displayName: 'Dr Test' });
    assert.equal(registered.status, 201);
    assert.equal(registered.body.user.role, 'USER');
    assert.equal(registered.body.user.verification, 'NONE');
    assert.equal((await call('POST', '/auth/demo/register', null, { email: dentistEmail, password, displayName: 'Dup' })).status, 409);
    assert.equal((await call('POST', '/auth/demo/register', null, { email: staffEmail, password, displayName: 'Squat' })).status, 409);
    const dentist = registered.body.token;
    const dentistId = registered.body.user.id;

    const me = await call('GET', '/auth/me', dentist);
    assert.equal(me.status, 200);
    assert.equal(me.body.email, dentistEmail);
    const independentSessions = new SessionService(database);
    assert.equal((await independentSessions.resolve(dentist)).id, dentistId);
    const tokenHash = createHash('sha256').update(dentist).digest('hex');
    const stored = await database.db.authSession.findUnique({ where: { tokenHash } });
    assert.equal(stored.userId, dentistId);
    assert.ok(!JSON.stringify(stored).includes(dentist));
    const extra = await independentSessions.issue(me.body);
    assert.equal((await call('GET', '/auth/me', extra.token)).status, 200);
    assert.equal((await call('POST', '/auth/logout', extra.token)).status, 204);
    assert.equal((await call('GET', '/auth/me', extra.token)).status, 401);
    assert.equal((await call('GET', '/auth/me')).status, 401);
    assert.equal((await call('PATCH', '/me', dentist, { locale: 'en' })).body.locale, 'en');

    // A USER cannot reach staff or admin endpoints.
    assert.equal((await call('GET', '/users', dentist)).status, 403);
    assert.equal((await call('GET', '/services/manage', dentist)).status, 403);
    assert.equal((await call('PATCH', `/users/${dentistId}/role`, dentist, { role: 'STAFF' })).status, 403);
    assert.equal((await call('POST', `/users/${dentistId}/verification`, dentist, { decision: 'APPROVE' })).status, 403);

    // Verification needs a clinic; clinic input is validated server-side.
    assert.equal((await call('POST', '/me/client-verification', dentist)).status, 409);
    assert.equal((await call('GET', '/me/clinic', dentist)).status, 404);
    const clinicBody = { name: 'Cabinet test', addressLine: '1 rue de test', city: 'Sfax', postalCode: '3000', phone: '74 000 000' };
    assert.equal((await call('PUT', '/me/clinic', dentist, { ...clinicBody, postalCode: '30000' })).status, 400);
    assert.equal((await call('PUT', '/me/clinic', dentist, { ...clinicBody, phone: '12' })).status, 400);
    const savedClinic = await call('PUT', '/me/clinic', dentist, clinicBody);
    assert.equal(savedClinic.status, 200);
    assert.equal(savedClinic.body.phone, '+216 74 000 000');
    createdClinicIds.push(savedClinic.body.id);
    const updatedClinic = await call('PUT', '/me/clinic', dentist, { ...clinicBody, city: 'Tunis' });
    assert.equal(updatedClinic.body.id, savedClinic.body.id);
    assert.equal(updatedClinic.body.city, 'Tunis');

    const requested = await call('POST', '/me/client-verification', dentist);
    assert.equal(requested.status, 200);
    assert.equal(requested.body.verification, 'PENDING');
    assert.equal((await call('POST', '/me/client-verification', dentist)).status, 409);

    // A second dentist cannot read the first dentist's clinic (IDOR).
    const other = (await call('POST', '/auth/demo/register', null, { email: otherEmail, password, displayName: 'Dr Other' })).body;
    assert.equal((await call('GET', `/clinics/${savedClinic.body.id}`, other.token)).status, 403);
    assert.equal((await call('GET', `/clinics/${savedClinic.body.id}`, dentist)).status, 200);
    assert.equal((await call('GET', '/clinics/not-a-uuid', dentist)).status, 400);

    // Staff approve the request; the role change is effective on the dentist's existing session.
    const staffLogin = await call('POST', '/auth/demo/login', null, { email: staffEmail, password });
    assert.equal(staffLogin.status, 200);
    assert.equal(staffLogin.body.user.role, 'STAFF');
    const staff = staffLogin.body.token;
    const pending = await call('GET', '/users?verification=PENDING', staff);
    assert.equal(pending.status, 200);
    assert.ok(pending.body.some(user => user.id === dentistId && user.clinic?.city === 'Tunis'));
    assert.equal((await call('GET', '/users?verification=bogus', staff)).status, 400);
    assert.equal((await call('POST', `/users/${other.user.id}/verification`, staff, { decision: 'APPROVE' })).status, 409);
    assert.equal((await call('POST', `/users/${randomUUID()}/verification`, staff, { decision: 'APPROVE' })).status, 404);
    const approved = await call('POST', `/users/${dentistId}/verification`, staff, { decision: 'APPROVE' });
    assert.equal(approved.status, 200);
    assert.equal(approved.body.role, 'CLIENT');
    assert.equal((await call('GET', '/auth/me', dentist)).body.role, 'CLIENT');
    assert.equal((await call('POST', `/users/${dentistId}/verification`, staff, { decision: 'REJECT' })).status, 409);
    assert.equal((await call('GET', '/me/clinic', dentist)).status, 200);
    assert.equal((await call('POST', '/me/client-verification', dentist)).status, 403);

    // Staff cannot grant roles; admins can, except ADMIN, and never on themselves.
    assert.equal((await call('PATCH', `/users/${other.user.id}/role`, staff, { role: 'STAFF' })).status, 403);
    const admin = (await call('POST', '/auth/demo/login', null, { email: adminEmail, password })).body;
    assert.equal(admin.user.role, 'ADMIN');
    assert.equal((await call('PATCH', `/users/${other.user.id}/role`, admin.token, { role: 'ADMIN' })).status, 400);
    assert.equal((await call('PATCH', `/users/${admin.user.id}/role`, admin.token, { role: 'USER' })).status, 403);
    const promoted = await call('PATCH', `/users/${other.user.id}/role`, admin.token, { role: 'STAFF' });
    assert.equal(promoted.status, 200);
    assert.equal(promoted.body.role, 'STAFF');
    assert.equal((await call('GET', '/users', other.token)).status, 200);

    const audit = await database.db.auditEvent.findMany({ where: { targetId: { in: [dentistId, other.user.id] } }, orderBy: { at: 'asc' } });
    assert.deepEqual(audit.map(event => event.action), ['client.verification.approved', 'user.role.changed']);
    assert.equal(audit[0].actorId, staffLogin.body.user.id);
    assert.deepEqual(audit[1].detail, { from: 'USER', to: 'STAFF' });

    // Logout revokes the session.
    assert.equal((await call('POST', '/auth/logout', other.token)).status, 204);
    assert.equal((await call('GET', '/auth/me', other.token)).status, 401);

    // Failed local sign-ins are throttled per client and email.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await call('POST', '/auth/demo/login', null, { email: otherEmail, password: 'wrong-password-123' })).status, 401);
    }
    assert.equal((await call('POST', '/auth/demo/login', null, { email: otherEmail, password })).status, 429);

    // Google ID tokens are verified on the server against the published key set.
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const kid = `kid-${run}`;
    app.get(GoogleTokenVerifier).useKeySource(async () => ({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid }] }));
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      iss: 'https://accounts.google.com', aud: process.env.GOOGLE_CLIENT_ID, sub: googleSubject,
      email: `google-${run}@example.local`, email_verified: true, name: 'Dr Google', iat: now, exp: now + 600,
    };
    const googleLogin = await call('POST', '/auth/google', null, { credential: signGoogleToken(privateKey, kid, claims) });
    assert.equal(googleLogin.status, 200);
    assert.equal(googleLogin.body.user.role, 'USER');
    assert.equal(googleLogin.body.user.provider, 'google');
    for (const bad of [
      { ...claims, aud: 'another-client' },
      { ...claims, iss: 'https://evil.example' },
      { ...claims, exp: now - 3600 },
      { ...claims, email_verified: false },
    ]) {
      assert.equal((await call('POST', '/auth/google', null, { credential: signGoogleToken(privateKey, kid, bad) })).status, 401);
    }
    // The public config exposes the client ID only; GOOGLE_ADMIN_EMAIL promotes only that verified email.
    assert.deepEqual((await call('GET', '/auth/config')).body, { googleClientId: process.env.GOOGLE_CLIENT_ID, localSignIn: true });
    process.env.GOOGLE_ADMIN_EMAIL = `owner-${run}@example.local`;
    const notOwner = await call('POST', '/auth/google', null, { credential: signGoogleToken(privateKey, kid, claims) });
    assert.equal(notOwner.body.user.role, 'USER');
    const owner = await call('POST', '/auth/google', null, { credential: signGoogleToken(privateKey, kid, {
      ...claims, sub: `owner-sub-${run}`, email: `Owner-${run}@example.local`,
    }) });
    assert.equal(owner.status, 200);
    assert.equal(owner.body.user.role, 'ADMIN');
    delete process.env.GOOGLE_ADMIN_EMAIL;
    const { privateKey: foreignKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    assert.equal((await call('POST', '/auth/google', null, { credential: signGoogleToken(foreignKey, kid, claims) })).status, 401);
    assert.equal((await call('POST', '/auth/google', null, { credential: 'not.a.jwt' })).status, 401);
    delete process.env.GOOGLE_CLIENT_ID;
    assert.equal((await call('POST', '/auth/google', null, { credential: signGoogleToken(privateKey, kid, claims) })).status, 503);

    // Outside local mode, local accounts can neither sign in nor keep using their sessions.
    process.env.APP_MODE = 'production';
    assert.equal((await call('POST', '/auth/demo/login', null, { email: staffEmail, password })).status, 404);
    assert.equal((await call('POST', '/auth/demo/register', null, { email: `x-${run}@example.local`, password, displayName: 'X' + 'x' })).status, 404);
    assert.equal((await call('GET', '/users', staff)).status, 401);
    assert.equal((await call('GET', '/auth/me', googleLogin.body.token)).status, 200);
    process.env.APP_MODE = 'local';

    const contract = await (await fetch((await app.getUrl()) + '/swagger-json')).json();
    for (const path of ['/api/v1/auth/google', '/api/v1/auth/me', '/api/v1/me/clinic', '/api/v1/users/{id}/verification', '/api/v1/users/{id}/role']) {
      assert.ok(contract.paths[path], `Swagger documents ${path}`);
    }
    assert.ok(contract.paths['/api/v1/users/{id}/role'].patch.responses['403']);
  } finally {
    const testUsers = { OR: [
      { provider: 'local', providerSubject: { in: [adminEmail, staffEmail, dentistEmail, otherEmail] } },
      { provider: 'google', providerSubject: googleSubject },
    ] };
    const ids = (await database.db.user.findMany({ where: testUsers, select: { id: true } })).map(user => user.id);
    await database.db.auditEvent.deleteMany({ where: { targetId: { in: ids } } });
    await database.db.user.deleteMany({ where: testUsers });
    await database.db.clinic.deleteMany({ where: { id: { in: createdClinicIds } } });
    await app.close();
    process.env = savedEnv;
  }
});
