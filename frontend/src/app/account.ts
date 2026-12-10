import { HttpClient } from '@angular/common/http';
import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import type { ClientVerification, Role, UserProfile } from './auth';
import type { Locale } from './locale';

export interface Clinic {
  name: string;
  addressLine: string;
  city: string;
  postalCode: string;
  phone: string;
}

export interface SavedClinic extends Clinic {
  id: string;
}

export interface ManagedUser extends UserProfile {
  clinic: SavedClinic | null;
  createdAt: string;
}

export type AssignableRole = Exclude<Role, 'ADMIN'>;

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  updateProfile(changes: { displayName?: string; locale?: Locale }) {
    return this.http.patch<UserProfile>('/api/v1/me', changes);
  }

  clinic() {
    return this.http.get<SavedClinic>('/api/v1/me/clinic');
  }

  saveClinic(clinic: Clinic) {
    return this.http.put<SavedClinic>('/api/v1/me/clinic', clinic);
  }

  requestVerification() {
    return this.http.post<UserProfile>('/api/v1/me/client-verification', {});
  }

  users(verification?: ClientVerification) {
    return this.http.get<ManagedUser[]>('/api/v1/users', { params: verification ? { verification } : {} });
  }

  decide(userId: string, decision: 'APPROVE' | 'REJECT') {
    return this.http.post<UserProfile>(`/api/v1/users/${encodeURIComponent(userId)}/verification`, { decision });
  }

  changeRole(userId: string, role: AssignableRole) {
    return this.http.patch<UserProfile>(`/api/v1/users/${encodeURIComponent(userId)}/role`, { role });
  }
}

/** Custom validator: Tunisian postal codes have exactly four digits. */
export function tunisianPostalCodeValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value?.trim();
  if (!value) return null;
  return /^\d{4}$/.test(value) ? null : { tunisianPostalCode: true };
}

/** Custom validator: 8 national digits (first digit 2–9), optional +216 or 00216 prefix. */
export function tunisianPhoneValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value?.trim();
  if (!value) return null;
  const digits = value.replace(/[\s.-]/g, '').replace(/^(\+216|00216)/, '');
  return /^[2-9]\d{7}$/.test(digits) ? null : { tunisianPhone: true };
}

const roleLabels: Record<Locale, Record<Role, string>> = {
  fr: { ADMIN: 'Administrateur', STAFF: 'Personnel du laboratoire', CLIENT: 'Dentiste vérifié', USER: 'Utilisateur' },
  en: { ADMIN: 'Administrator', STAFF: 'Laboratory staff', CLIENT: 'Verified dentist', USER: 'User' },
};

/** Custom pipe: localized label for a role, e.g. {{ user.role | roleLabel:locale.language() }}. */
@Pipe({ name: 'roleLabel', standalone: true })
export class RoleLabelPipe implements PipeTransform {
  transform(role: Role, language: Locale): string {
    return roleLabels[language][role];
  }
}
