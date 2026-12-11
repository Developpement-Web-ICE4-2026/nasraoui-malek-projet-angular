import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface StaffTab {
  path: string;
  label: string;
}

/** Shared navigation of the staff workspace; `current` marks the open page with aria-current. */
@Component({
  selector: 'sd-staff-tabs',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="staff-tabs" [attr.aria-label]="label">
      @for (tab of tabs; track tab.path) {
        <a [routerLink]="tab.path" [attr.aria-current]="tab.path === current ? 'page' : null">{{ tab.label }}</a>
      }
    </nav>
  `,
})
export class StaffTabs {
  @Input({ required: true }) tabs!: StaffTab[];
  @Input({ required: true }) current!: string;
  @Input({ required: true }) label!: string;
}

/** The staff workspace pages, in display order. */
export function staffTabs(copy: { adminTitle: string; usersNav: string; appointmentsNav: string }): StaffTab[] {
  return [
    { path: '/admin/services', label: copy.adminTitle },
    { path: '/admin/utilisateurs', label: copy.usersNav },
    { path: '/admin/rendez-vous', label: copy.appointmentsNav },
    { path: '/admin/dossiers', label: 'Dossiers / Cases' },
  ];
}
