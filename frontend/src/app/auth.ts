import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap, throwError } from 'rxjs';

export interface DemoSession {
  token: string;
  email: string;
  role: 'STAFF';
  expiresAt: string;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly currentSession = signal<DemoSession | null>(null);

  readonly token = computed(() => this.currentSession()?.token ?? null);
  readonly authenticated = computed(() => this.currentSession() !== null);

  login(email: string, password: string): Observable<void> {
    return this.http.post<DemoSession>('/api/v1/auth/demo/login', { email, password }).pipe(
      tap(session => this.currentSession.set(session)),
      map(() => undefined),
    );
  }

  logout(): Observable<void> {
    const token = this.token();
    if (!token) return of(undefined);

    return this.http.post<void>('/api/v1/auth/demo/logout', {}, {
      headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
    }).pipe(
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
