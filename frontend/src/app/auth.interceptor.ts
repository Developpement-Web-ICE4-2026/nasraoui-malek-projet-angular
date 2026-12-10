import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from './auth';

/** Attaches the in-memory bearer token to same-origin API calls only. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(Auth).token();
  if (!token || !request.url.startsWith('/api/v1/')) return next(request);
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

/**
 * Centralizes session expiry: a 401 from a protected call clears the session and sends the
 * user to sign-in with a return URL. Sign-in calls keep their own error handling.
 */
export const sessionErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  return next(request).pipe(
    catchError(error => {
      const isAuthCall = request.url.startsWith('/api/v1/auth/');
      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthCall && auth.authenticated()) {
        auth.clearSession();
        void router.navigate(['/connexion'], {
          queryParams: { returnUrl: router.url, notice: 'expired' },
        });
      }
      return throwError(() => error);
    }),
  );
};
