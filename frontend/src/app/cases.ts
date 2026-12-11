import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { switchMap } from 'rxjs';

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
  status: string;
  createdAt: string;
}
export interface CaseEvent { id: string; fromStatus: string | null; toStatus: string; note: string | null; at: string }
export interface CaseDetail extends SavedCase { events: CaseEvent[]; files: CaseFile[] }
@Injectable({ providedIn: 'root' })
export class CasesService {
  private readonly http = inject(HttpClient);
  create(value: NewCase) { return this.http.post<SavedCase>('/api/v1/cases', value); }
  list() { return this.http.get<SavedCase[]>('/api/v1/cases'); }
  detail(id: string) { return this.http.get<CaseDetail>(`/api/v1/cases/${id}`); }
  transition(id: string, expectedStatus: string, toStatus: string, note?: string) {
    return this.http.post<SavedCase>(`/api/v1/cases/${id}/transitions`, { expectedStatus, toStatus, ...(note ? { note } : {}) });
  }
  upload(caseId: string, file: File) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    const mime = extension === 'stl' ? 'model/stl' : file.type;
    return this.http.post<{ id: string; url: string; headers: Record<string, string> }>('/api/v1/uploads/sign', {
      caseId, name: file.name, mime, size: file.size,
    }).pipe(switchMap(signed => this.http.put(signed.url, file, { headers: signed.headers, responseType: 'text' }).pipe(
      switchMap(() => this.http.post<CaseFile>(`/api/v1/uploads/${signed.id}/complete`, {})),
    )));
  }
  download(id: string) { return this.http.get<{ url: string }>(`/api/v1/files/${id}/download`); }
}
export interface CaseFile { id: string; name: string; mime: string; size: number }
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
