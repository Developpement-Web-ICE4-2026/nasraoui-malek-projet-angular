import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Auth } from './auth';

export interface StaffTab {
  path: string;
  label: string;
  icon: string;
  count?: 'verification' | 'appointments' | 'cases';
}

/** Shared navigation of the staff workspace; `current` marks the open page with aria-current. */
@Component({
  selector: 'sd-staff-tabs',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="staff-tabs" [attr.aria-label]="label">
      @for (tab of tabs; track tab.path) {
        @if (tab.path !== '/admin/site-web' || auth.hasRole('ADMIN')) {
        <a [routerLink]="tab.path" [attr.aria-current]="tab.path === current ? 'page' : null">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="tab.icon" /></svg>
          <span>{{ tab.label }}</span>
          @if (tab.count && counts()?.[tab.count]) { <span class="nav-count" [attr.aria-label]="counts()![tab.count] + ' pending'">{{ counts()![tab.count] }}</span> }
        </a>
        }
      }
    </nav>
  `,
})
export class StaffTabs {
  @Input({ required: true }) tabs!: StaffTab[];
  @Input({ required: true }) current!: string;
  @Input({ required: true }) label!: string;
  private readonly http = inject(HttpClient);
  readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  readonly counts = signal<{ verification: number; appointments: number; cases: number } | null>(null);
  constructor() {
    this.http.get<{ verification: number; appointments: number; cases: number }>('/api/v1/dashboard/pending')
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: counts => this.counts.set(counts), error: () => this.counts.set(null) });
  }
}

/** The staff workspace pages, in display order. */
export function staffTabs(copy: { adminTitle: string; usersNav: string; appointmentsNav: string }): StaffTab[] {
  return [
    { path: '/admin/services', label: copy.adminTitle, icon: 'M4 7h16M4 12h16M4 17h16' },
    { path: '/admin/utilisateurs', label: copy.usersNav, icon: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m9-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm10 14v-2a4 4 0 0 0-3-3.87M16 2.13a4 4 0 0 1 0 7.75', count: 'verification' },
    { path: '/admin/rendez-vous', label: copy.appointmentsNav, icon: 'M7 2v4m10-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', count: 'appointments' },
    { path: '/admin/dossiers', label: 'Dossiers / Cases', icon: 'M4 3h12l4 4v14H4V3Zm12 0v5h4M8 12h8M8 16h8', count: 'cases' },
    { path: '/admin/site-web', label: 'Gestion du site web', icon: 'M3 5h18v14H3zM7 9h10M7 13h6' },
  ];
}
