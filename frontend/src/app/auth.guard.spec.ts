import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { expect, it } from 'vitest';
import { Auth, Role } from './auth';
import { authGuard, staffGuard } from './auth.guard';

function run(guard: typeof staffGuard, url: string): boolean | UrlTree {
  return TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot)) as boolean | UrlTree;
}

function setup(role?: Role): Router {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
  if (role) {
    TestBed.inject(Auth).login('x@example.local', 'a-long-password-1').subscribe();
    TestBed.inject(HttpTestingController).expectOne('/api/v1/auth/email/login').flush({
      token: 't', expiresAt: '', user: { id: '1', email: 'x@example.local', displayName: 'X', role, verification: 'NONE', locale: 'fr', provider: 'local' },
    });
  }
  return TestBed.inject(Router);
}

it('sends anonymous visitors to sign-in with the requested URL', () => {
  const router = setup();
  expect(router.serializeUrl(run(staffGuard, '/admin/services') as UrlTree)).toBe('/connexion?returnUrl=%2Fadmin%2Fservices');
});

it('redirects a signed-in user without the role to their own home', () => {
  const router = setup('USER');
  expect(router.serializeUrl(run(staffGuard, '/admin/utilisateurs') as UrlTree)).toBe('/compte');
  expect(run(authGuard, '/compte')).toBe(true);
});

it('admits staff and administrators to the laboratory workspace', () => {
  setup('ADMIN');
  expect(run(staffGuard, '/admin/utilisateurs')).toBe(true);
});
