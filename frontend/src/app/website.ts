import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';

export type WebsiteValues = Partial<Record<
  'phone' | 'whatsapp' | 'email' | 'addressFr' | 'addressEn' | 'hoursFr' | 'hoursEn' |
  'facebook' | 'instagram' | 'linkedin' | 'mapsUrl' |
  'heroTitleFr' | 'heroTitleEn' | 'heroBodyFr' | 'heroBodyEn' |
  'introFr' | 'introEn' | 'footerFr' | 'footerEn' |
  'seoTitleFr' | 'seoTitleEn' | 'seoDescriptionFr' | 'seoDescriptionEn' | 'labPhoto', string>>;

export interface Technology {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  photo: string;
  position: number;
  published?: boolean;
}

export const publicPhotoIds = ['accufab-d1s', 'aidite-amd-500e', 'deprag-pl7-pro', 'creality-washing-station'] as const;
export function publicPhotoUrl(id: string): string { return publicPhotoIds.includes(id as typeof publicPhotoIds[number]) ? `/assets/equipment/${id}.webp` : ''; }

@Injectable({ providedIn: 'root' })
export class WebsiteService {
  private readonly http = inject(HttpClient);
  readonly settings = signal<WebsiteValues>({});
  readonly technologies = signal<Technology[]>([]);

  load(): void {
    this.http.get<WebsiteValues>('/api/v1/website').subscribe({ next: value => this.settings.set(value), error: () => {} });
    this.http.get<Technology[]>('/api/v1/technologies').subscribe({ next: value => this.technologies.set(value), error: () => {} });
  }
  readSettings(): Observable<WebsiteValues> { return this.http.get<WebsiteValues>('/api/v1/website'); }
  updateSettings(value: WebsiteValues): Observable<WebsiteValues> { return this.http.patch<WebsiteValues>('/api/v1/website', value); }
  manageTechnologies(): Observable<Technology[]> { return this.http.get<Technology[]>('/api/v1/technologies/manage'); }
  updateTechnology(id: string, value: Partial<Technology>): Observable<Technology> { return this.http.patch<Technology>(`/api/v1/technologies/${encodeURIComponent(id)}`, value); }
}
