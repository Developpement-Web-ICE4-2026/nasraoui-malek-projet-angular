import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogService, ServiceTitle, servicePhotoUrl } from './catalog';
import { LanguageService } from './locale';

@Component({
  selector: 'sd-service-detail',
  standalone: true,
  imports: [AsyncPipe, RouterLink, ServiceTitle],
  template: `
    <section class="wrap detail">
      <a routerLink="/" fragment="services">{{ locale.copy().backServices }}</a>
      @if (state$ | async; as state) {
        @if (state.kind === 'ready') {
          <p class="eyebrow">{{ locale.copy().services }}</p>
          <h1>{{ state.service | serviceTitle:locale.language() }}</h1>
          <p class="lead">{{ locale.copy().serviceIntro }}</p>
          @if (state.service.coverPhoto; as photo) {
            <figure class="service-detail-cover"><img [src]="photoUrl(photo)" width="900" height="720" [alt]="locale.language() === 'fr' ? 'Photographie illustrative de technologie dentaire' : 'Illustrative dental technology photo'"><figcaption>{{ locale.language() === 'fr' ? 'Image illustrative · modèle non confirmé' : 'Illustrative image · model unconfirmed' }}</figcaption></figure>
          }
          @if (state.service.galleryPhotos?.length) {
            <div class="service-detail-gallery" [attr.aria-label]="locale.language() === 'fr' ? 'Galerie de la prestation' : 'Service gallery'">
              @for (photo of state.service.galleryPhotos; track photo) { <img [src]="photoUrl(photo)" width="900" height="720" loading="lazy" [alt]="locale.language() === 'fr' ? 'Photographie illustrative de technologie dentaire' : 'Illustrative dental technology photo'"> }
            </div>
          }
          <a class="explore" routerLink="/laboratoire">{{ locale.copy().overview }} <span aria-hidden="true">↗</span></a>
        } @else if (state.kind === 'missing') {
          <h1 class="status-heading">{{ locale.copy().missingService }}</h1>
        } @else if (state.kind === 'error') {
          <p role="alert" class="lead">{{ locale.copy().catalogError }}</p>
        } @else { <p class="lead" role="status">{{ locale.copy().loading }}</p> }
      }
    </section>
  `,
})
export class ServiceDetail {
  readonly locale = inject(LanguageService);
  readonly photoUrl = servicePhotoUrl;
  private readonly catalog = inject(CatalogService);
  readonly state$ = inject(ActivatedRoute).paramMap.pipe(
    switchMap(params => this.catalog.detail(params.get('slug') ?? '').pipe(
      map(service => ({ kind: 'ready' as const, service })),
      catchError(error => of({ kind: error.status === 404 ? 'missing' as const : 'error' as const })),
      startWith({ kind: 'loading' as const }),
    )),
  );
}
