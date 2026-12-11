import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AssignableRole, ManagedUser, RoleLabelPipe } from '../account';
import type { Locale } from '../locale';

export interface RowCopy {
  approve: string;
  reject: string;
  noClinic: string;
  roleFor: string;
  applyRole: string;
}

/** One account in the staff list. Emits decisions; the parent owns the HTTP calls. */
@Component({
  selector: 'sd-user-row',
  standalone: true,
  imports: [RoleLabelPipe],
  template: `
    <article class="service-admin-row user-row">
      <div class="service-admin-copy">
        <h3>{{ user.displayName }}</h3>
        <p>{{ user.email }}</p>
        <p class="service-slug">
          @if (user.clinic; as clinic) {
            {{ clinic.name }} · {{ clinic.city }} {{ clinic.postalCode }} · {{ clinic.phone }}
          } @else {
            {{ copy.noClinic }}
          }
        </p>
        <span class="role-badge" [attr.data-role]="user.role">{{ user.role | roleLabel:language }}</span>
      </div>
      <div class="service-admin-actions">
        @if (mode === 'verification') {
          <button class="primary-button" type="button" [disabled]="busy" (click)="decision.emit('APPROVE')"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 12 5 5L20 6" /></svg>{{ copy.approve }}</button>
          <button class="text-button" type="button" [disabled]="busy" (click)="decision.emit('REJECT')">{{ copy.reject }}</button>
        } @else if (canChangeRole && user.role !== 'ADMIN') {
          <label class="visually-hidden" [for]="'role-' + user.id">{{ copy.roleFor }} {{ user.displayName }}</label>
          <select #role [id]="'role-' + user.id" [value]="user.role">
            @for (option of roles; track option) {
              <option [value]="option" [selected]="option === user.role">{{ option | roleLabel:language }}</option>
            }
          </select>
          <button class="secondary-button" type="button" [disabled]="busy"
                  (click)="roleChange.emit($any(role.value))">{{ copy.applyRole }}</button>
        }
      </div>
    </article>
  `,
})
export class UserRow {
  @Input({ required: true }) user!: ManagedUser;
  @Input({ required: true }) language!: Locale;
  @Input({ required: true }) copy!: RowCopy;
  @Input() mode: 'verification' | 'roles' = 'roles';
  @Input() canChangeRole = false;
  @Input() busy = false;
  @Output() readonly decision = new EventEmitter<'APPROVE' | 'REJECT'>();
  @Output() readonly roleChange = new EventEmitter<AssignableRole>();

  readonly roles: AssignableRole[] = ['USER', 'CLIENT', 'STAFF'];
}
