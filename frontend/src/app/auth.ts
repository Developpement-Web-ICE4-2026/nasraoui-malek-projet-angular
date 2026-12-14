import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap, throwError } from 'rxjs';

export type Role = 'ADMIN' | 'STAFF' | 'CLIENT' | 'USER';
export type ClientVerification = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  verification: ClientVerification;
  locale: 'fr' | 'en';
  provider: 'local' | 'email' | 'google';
}

export interface Session {
  token: string;
  expiresAt: string;
  user: UserProfile;
}

/** Where each role lands after signing in. */
export function homeFor(role: Role): string {
  return role === 'STAFF' || role === 'ADMIN' ? '/admin/services' : '/compte';
}

/**
 * Holds the bearer session in memory only (a reload signs the user out), so no token is
 * left in web storage. The server re-checks the role on every request.
 */
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly currentSession = signal<Session | null>(null);

  readonly token = computed(() => this.currentSession()?.token ?? null);
  readonly user = computed(() => this.currentSession()?.user ?? null);
  readonly authenticated = computed(() => this.currentSession() !== null);
  readonly isStaff = computed(() => this.hasRole('STAFF', 'ADMIN'));

  hasRole(...roles: Role[]): boolean {
    const role = this.user()?.role;
    return role !== undefined && roles.includes(role);
  }

  login(email: string, password: string): Observable<UserProfile> {
    return this.http.post<Session>('/api/v1/auth/email/login', { email, password }).pipe(
      tap(session => this.currentSession.set(session)),
      map(session => session.user),
    );
  }

  /** Public sign-in options; the Google client ID is not a secret. */
  config(): Observable<{ googleClientId: string | null; localSignIn: boolean }> {
    return this.http.get<{ googleClientId: string | null; localSignIn: boolean }>('/api/v1/auth/config');
  }

  /** Exchanges a Google ID token; the API verifies signature, audience, expiry and email. */
  loginWithGoogle(credential: string): Observable<UserProfile> {
    return this.http.post<Session>('/api/v1/auth/google', { credential }).pipe(
      tap(session => this.currentSession.set(session)),
      map(session => session.user),
    );
  }

  register(displayName: string, email: string, password: string): Observable<UserProfile> {
    return this.http.post<Session>('/api/v1/auth/email/register', { displayName, email, password }).pipe(
      tap(session => this.currentSession.set(session)),
      map(session => session.user),
    );
  }

  /** Re-reads the user, e.g. after staff changed the role while this session was open. */
  refresh(): Observable<UserProfile> {
    return this.http.get<UserProfile>('/api/v1/auth/me').pipe(tap(user => this.updateUser(user)));
  }

  updateUser(user: UserProfile): void {
    this.currentSession.update(session => session ? { ...session, user } : session);
  }

  logout(): Observable<void> {
    if (!this.token()) return of(undefined);
    return this.http.post<void>('/api/v1/auth/logout', {}).pipe(
      catchError(error => {
        if (error instanceof HttpErrorResponse && error.status === 401) return of(undefined);
        return throwError(() => error);
      }),
      finalize(() => this.clearSession()),
    );
  }

  clearSession(): void {
    this.currentSession.set(null);
  }
}
