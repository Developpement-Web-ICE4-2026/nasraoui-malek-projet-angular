import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CatalogEntry, CatalogService } from './catalog';
import { LanguageService } from './locale';
import { ServiceCard } from './service-card/service-card';

@Component({
  selector: 'sd-catalog-list',
  standalone: true,
  imports: [ServiceCard],
  template: `
    <section class="wrap catalog" id="services" aria-labelledby="services-heading">
      <div class="catalog-heading">
        <h2 id="services-heading">{{ locale.copy().services }}</h2>
        <p>{{ locale.copy().catalogIntro }}</p>
      </div>
      <div aria-live="polite">
        @if (loading()) { <p>{{ locale.copy().loading }}</p> }
        @else if (failed()) {
          <p role="alert">{{ locale.copy().catalogError }}</p>
          <button class="text-button" type="button" (click)="load()">{{ locale.copy().retry }}</button>
        } @else {
          @for (service of services(); track service.slug) {
            <sd-service-card [service]="service" [language]="locale.language()"
                             (serviceSelected)="openService($event)" />
          } @empty { <p>{{ locale.copy().catalogEmpty }}</p> }
        }
      </div>
    </section>
  `,
})
export class CatalogList {
  readonly locale = inject(LanguageService);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  private readonly destroyRef = inject(DestroyRef);
  readonly services = signal<CatalogEntry[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);

  constructor() { this.load(); }

  openService(slug: string): void {
    void this.router.navigate(['/services', slug]);
  }

  load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.failed.set(false);
    this.catalog.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: services => { this.services.set(services); this.loading.set(false); },
      error: () => { this.failed.set(true); this.loading.set(false); },
    });
  }
}
