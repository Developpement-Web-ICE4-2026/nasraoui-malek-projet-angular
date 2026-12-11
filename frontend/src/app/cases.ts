import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

export interface NewCase {
  clinicId: string;
  serviceId: string;
  referenceCode: string;
  material: string;
  inputKind: 'PHYSICAL' | 'DIGITAL';
  instructions: string;
  dueAt: string;
}
export interface SavedCase extends NewCase {
  id: string;
  code: string;
  creatorId: string;
  status: 'REQUESTED';
  createdAt: string;
}
@Injectable({ providedIn: 'root' })
export class CasesService {
  private readonly http = inject(HttpClient);
  create(value: NewCase) { return this.http.post<SavedCase>('/api/v1/cases', value); }
}
/** Requested date means end of that calendar day in Tunis (UTC+1). */
export function caseDeadline(date: string): string { return `${date}T23:59:59+01:00`; }
export function futureCaseDateValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime())
    && date.toISOString().slice(0, 10) === value && Date.parse(caseDeadline(value)) > Date.now()
    ? null : { futureCaseDate: true };
}
