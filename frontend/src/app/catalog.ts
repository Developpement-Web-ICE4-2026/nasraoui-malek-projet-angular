import { HttpClient } from '@angular/common/http';
import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import type { Locale } from './locale';

export interface CatalogEntry {
  slug: string;
  titleFr: string;
  titleEn: string;
}

export interface ManagedCatalogEntry extends CatalogEntry {
  active: boolean;
}

export interface NewCatalogEntry {
  slug: string;
  titleFr: string;
  titleEn: string;
  active: boolean;
}

export interface CatalogChanges {
  titleFr?: string;
  titleEn?: string;
  active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<CatalogEntry[]>('/api/v1/services');
  }

  detail(slug: string) {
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
