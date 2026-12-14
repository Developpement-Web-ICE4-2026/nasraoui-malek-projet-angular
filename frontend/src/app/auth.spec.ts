import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, expect, it, vi } from 'vitest';
import { Auth, UserProfile } from './auth';
import { authInterceptor, sessionErrorInterceptor } from './auth.interceptor';

const dentist: UserProfile = {
  id: 'u1', email: 'dentist@example.local', displayName: 'Dr Test', role: 'USER',
  verification: 'NONE', locale: 'fr', provider: 'local',
};

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([authInterceptor, sessionErrorInterceptor])),
      provideHttpClientTesting(),
    ],
  });
});

function signIn(auth: Auth, http: HttpTestingController, user = dentist): void {
  auth.login(user.email, 'a-long-local-demo-password').subscribe();
  http.expectOne('/api/v1/auth/email/login').flush({
    token: 'ephemeral-token', expiresAt: new Date(Date.now() + 60_000).toISOString(), user,
  });
}

it('keeps the session in memory, exposes the role and adds the bearer token to API requests', () => {
  const auth = TestBed.inject(Auth);
  const http = TestBed.inject(HttpTestingController);
  signIn(auth, http);
  expect(auth.authenticated()).toBe(true);
  expect(auth.hasRole('USER')).toBe(true);
  expect(auth.isStaff()).toBe(false);

  TestBed.inject(HttpClient).get('/api/v1/me/clinic').subscribe({ error: () => undefined });
  const request = http.expectOne('/api/v1/me/clinic');
  expect(request.request.headers.get('Authorization')).toBe('Bearer ephemeral-token');
  request.flush({}, { status: 404, statusText: 'Not Found' });
  expect(auth.authenticated()).toBe(true);

  TestBed.inject(HttpClient).get('https://example.org/api/v1/x').subscribe();
  expect(http.expectOne('https://example.org/api/v1/x').request.headers.has('Authorization')).toBe(false);
  http.verify();
});

it('clears an expired session on 401 and sends the user to sign-in with a return URL', () => {
  const auth = TestBed.inject(Auth);
  const http = TestBed.inject(HttpTestingController);
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  signIn(auth, http);

  TestBed.inject(HttpClient).get('/api/v1/users').subscribe({ error: () => undefined });
  http.expectOne('/api/v1/users').flush({}, { status: 401, statusText: 'Unauthorized' });
  expect(auth.authenticated()).toBe(false);
  expect(navigate).toHaveBeenCalledWith(['/connexion'], { queryParams: { returnUrl: '/', notice: 'expired' } });
});

it('updates the signed-in user after a role change', () => {
  const auth = TestBed.inject(Auth);
  const http = TestBed.inject(HttpTestingController);
  signIn(auth, http);
  auth.refresh().subscribe();
  http.expectOne('/api/v1/auth/me').flush({ ...dentist, role: 'CLIENT', verification: 'APPROVED' });
  expect(auth.hasRole('CLIENT')).toBe(true);
});

it('exchanges a Google credential for a session kept in memory', () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const auth = TestBed.inject(Auth);
  const http = TestBed.inject(HttpTestingController);
  auth.loginWithGoogle('google-id-token').subscribe();
  const request = http.expectOne('/api/v1/auth/google');
  expect(request.request.body).toEqual({ credential: 'google-id-token' });
  request.flush({ token: 't'.repeat(43), expiresAt: '2026-12-10T23:00:00Z', user: {
    id: 'g1', email: 'owner@gmail.com', displayName: 'Owner', role: 'ADMIN', verification: 'NONE', locale: 'fr', provider: 'google',
  } });
  expect(auth.user()?.provider).toBe('google');
  expect(auth.isStaff()).toBe(true);
  http.verify();
});
