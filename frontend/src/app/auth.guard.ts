import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, Role, homeFor } from './auth';

/**
 * Route guard factory. Without roles it only requires a session; with roles the signed-in
 * user must hold one of them. UI convenience only: the API enforces the same rules.
 */
export function roleGuard(...roles: Role[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(Auth);
    const router = inject(Router);
    const user = auth.user();
    if (!user) return router.createUrlTree(['/connexion'], { queryParams: { returnUrl: state.url } });
    if (roles.length && !roles.includes(user.role)) return router.parseUrl(homeFor(user.role));
    return true;
  };
}

export const authGuard = roleGuard();
export const staffGuard = roleGuard('STAFF', 'ADMIN');
