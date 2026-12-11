import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ServiceTitle, CatalogEntry } from '../catalog';
import type { Locale } from '../locale';

@Component({
  selector: 'sd-service-card',
  standalone: true,
  imports: [ServiceTitle],
  template: `
    <a class="service-row" [href]="href" (click)="open($event)">
      @if (service.coverPhoto) { <img class="service-row-photo" [src]="photoUrl(service.coverPhoto)" width="100" height="80" loading="lazy" alt=""> }
      <span>{{ service | serviceTitle:language }}</span>
      <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20">
        <path d="M5 15 15 5M6 5h9v9" fill="none" stroke="currentColor"
              stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" />
      </svg>
    </a>
  `,
})
export class ServiceCard {
  @Input({ required: true }) service!: CatalogEntry;
  @Input({ required: true }) language!: Locale;
  @Output() readonly serviceSelected = new EventEmitter<string>();
  photoUrl(id: string): string { return `/assets/equipment/${id}.webp`; }

  get href(): string {
    return `/services/${encodeURIComponent(this.service.slug)}`;
  }

  open(event: MouseEvent): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.serviceSelected.emit(this.service.slug);
  }
}
