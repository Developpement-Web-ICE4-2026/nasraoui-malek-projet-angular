import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { AccountService, AssignableRole, ManagedUser } from '../account';
import { Auth } from '../auth';
import { LanguageService } from '../locale';
import { UserRow } from './user-row';

@Component({
  selector: 'sd-user-management',
  standalone: true,
  imports: [RouterLink, UserRow],
  template: `
    <section class="staff-page wrap" aria-labelledby="users-heading">
      <nav class="staff-tabs" [attr.aria-label]="locale.copy().staffNavLabel">
        <a routerLink="/admin/services">{{ locale.copy().adminTitle }}</a>
        <a routerLink="/admin/utilisateurs" aria-current="page">{{ locale.copy().usersNav }}</a>
      </nav>
      <div class="staff-heading">
        <div>
          <h1 id="users-heading">{{ locale.copy().usersTitle }}</h1>
          <p class="staff-intro">{{ locale.copy().usersIntro }}</p>
        </div>
        <button class="secondary-button" type="button" (click)="logOut()">{{ locale.copy().staffSignOut }}</button>
      </div>

      @if (notice()) { <p class="form-notice" role="status" aria-live="polite">{{ notice() }}</p> }
      @if (error()) {
        <p class="form-error" role="alert">{{ error() }}</p>
        <button class="secondary-button" type="button" (click)="load()">{{ locale.copy().retry }}</button>
      }

      <section class="service-inventory user-section" aria-labelledby="pending-heading">
        <h2 id="pending-heading">{{ locale.copy().pendingHeading }}</h2>
        @if (loading()) {
          <p role="status">{{ locale.copy().loading }}</p>
        } @else {
          @for (user of pending(); track user.id) {
            <sd-user-row [user]="user" [language]="locale.language()" [copy]="rowCopy()" mode="verification"
                         [busy]="busyId() === user.id" (decision)="decide(user, $event)" />
          } @empty {
            <p>{{ locale.copy().pendingEmpty }}</p>
          }
        }
      </section>

      <section class="service-inventory user-section" aria-labelledby="all-users-heading">
        <h2 id="all-users-heading">{{ locale.copy().allUsersHeading }}</h2>
        @if (!isAdmin()) { <p class="field-hint">{{ locale.copy().adminOnlyRoles }}</p> }
        @for (user of users(); track user.id) {
          <sd-user-row [user]="user" [language]="locale.language()" [copy]="rowCopy()"
                       [canChangeRole]="isAdmin() && user.id !== auth.user()?.id"
                       [busy]="busyId() === user.id" (roleChange)="changeRole(user, $event)" />
        }
      </section>
    </section>
  `,
})
export class UserManagement {
  readonly locale = inject(LanguageService);
  readonly auth = inject(Auth);
  private readonly account = inject(AccountService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly users = signal<ManagedUser[]>([]);
  readonly pending = computed(() => this.users().filter(user => user.verification === 'PENDING' && user.role === 'USER'));
  readonly isAdmin = computed(() => this.auth.user()?.role === 'ADMIN');
  readonly loading = signal(false);
  readonly busyId = signal<string | null>(null);
  readonly notice = signal('');
  readonly error = signal('');
  readonly rowCopy = computed(() => {
    const copy = this.locale.copy();
    return { approve: copy.approve, reject: copy.reject, noClinic: copy.noClinic, roleFor: copy.roleFor, applyRole: copy.applyRole };
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.account.users().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: users => this.users.set(users),
      error: () => this.error.set(this.locale.copy().usersLoadError),
    });
  }

  decide(user: ManagedUser, decision: 'APPROVE' | 'REJECT'): void {
    this.run(user, this.account.decide(user.id, decision),
      decision === 'APPROVE' ? this.locale.copy().approvedNotice : this.locale.copy().rejectedNotice);
  }

  changeRole(user: ManagedUser, role: AssignableRole): void {
    if (role === user.role) return;
    this.run(user, this.account.changeRole(user.id, role), this.locale.copy().roleSaved);
  }

  logOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/connexion'),
      error: () => void this.router.navigate(['/connexion'], { queryParams: { notice: 'logout-error' } }),
    });
  }

  private run(user: ManagedUser, request: Observable<unknown>, success: string): void {
    this.notice.set('');
    this.error.set('');
    this.busyId.set(user.id);
    request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busyId.set(null)),
    ).subscribe({
      next: () => {
        this.notice.set(success);
        this.load();
      },
      error: () => {
        this.load();
        this.error.set(this.locale.copy().decisionError);
      },
    });
  }
}
