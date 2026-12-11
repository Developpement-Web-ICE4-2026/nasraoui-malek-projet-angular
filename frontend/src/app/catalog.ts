import { HttpClient } from '@angular/common/http';
import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import type { Locale } from './locale';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { environment } from '../environments/environment';

export interface CatalogEntry {
  slug: string;
  titleFr: string;
  titleEn: string;
  coverPhoto?: string | null;
  galleryPhotos?: string[];
}

const previewCatalog: CatalogEntry[] = [{
  slug: 'zirconia', titleFr: 'Prothèses en zircone', titleEn: 'Zirconia prostheses',
  coverPhoto: 'milling-machine', galleryPhotos: ['resin-printer-1', 'intraoral-scanner'],
}];

export const servicePhotos = [
  { id: 'milling-machine', fr: 'Usinage numérique', en: 'Digital milling' },
  { id: 'resin-printer-1', fr: 'Impression résine', en: 'Resin printing' },
  { id: 'resin-printer-2', fr: 'Seconde imprimante', en: 'Second printer' },
  { id: 'intraoral-scanner', fr: 'Numérisation intra-orale', en: 'Intraoral scanning' },
] as const;
export function servicePhotoUrl(id: string): string { return `/assets/equipment/${id}.webp`; }

export interface ManagedCatalogEntry extends CatalogEntry {
  active: boolean;
}

export interface NewCatalogEntry {
  slug: string;
  titleFr: string;
  titleEn: string;
  active: boolean;
  coverPhoto?: string | null;
  galleryPhotos?: string[];
}

export interface CatalogChanges {
  titleFr?: string;
  titleEn?: string;
  active?: boolean;
  coverPhoto?: string | null;
  galleryPhotos?: string[];
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  list() {
    if (environment.publicPreview) return of(previewCatalog);
    return this.http.get<CatalogEntry[]>('/api/v1/services');
  }

  detail(slug: string) {
    if (environment.publicPreview) {
      const service = previewCatalog.find(item => item.slug === slug);
      return service ? of(service) : throwError(() => new HttpErrorResponse({ status: 404 }));
    }
    return this.http.get<CatalogEntry>(`/api/v1/services/${encodeURIComponent(slug)}`);
  }

  listForStaff() {
    return this.http.get<ManagedCatalogEntry[]>('/api/v1/services/manage');
  }

  create(service: NewCatalogEntry) {
    return this.http.post<ManagedCatalogEntry>('/api/v1/services', service);
  }

  update(slug: string, changes: CatalogChanges) {
    return this.http.patch<ManagedCatalogEntry>(`/api/v1/services/${encodeURIComponent(slug)}`, changes);
  }

  archive(slug: string) {
    return this.http.delete<void>(`/api/v1/services/${encodeURIComponent(slug)}`);
  }
}

@Pipe({ name: 'serviceTitle', standalone: true })
export class ServiceTitle implements PipeTransform {
  transform(service: CatalogEntry, language: Locale): string {
    return language === 'fr' ? service.titleFr : service.titleEn;
  }
}
