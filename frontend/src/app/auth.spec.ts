import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { Auth } from './auth';
import { demoAuthInterceptor } from './auth.interceptor';

it('keeps the session in memory and adds its bearer token to API requests', () => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([demoAuthInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const auth = TestBed.inject(Auth);
  const http = TestBed.inject(HttpTestingController);

  auth.login('staff@example.local', 'a-long-local-demo-password').subscribe();
  http.expectOne('/api/v1/auth/demo/login').flush({
    token: 'ephemeral-token',
    email: 'staff@example.local',
    role: 'STAFF',
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
  });
  expect(auth.authenticated()).toBe(true);

  TestBed.inject(HttpClient).get('/api/v1/services/manage').subscribe();
  const request = http.expectOne('/api/v1/services/manage');
  expect(request.request.headers.get('Authorization')).toBe('Bearer ephemeral-token');
  request.flush([]);
  http.verify();
});
