import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from './locale';
import { publicPhotoUrl, WebsiteService } from './website';

@Component({
  selector: 'sd-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="wrap hero-inner">
        <p class="descriptor">{{ locale.copy().lab }}</p>
        <h1>{{ locale.copy().labNav }}</h1>
        <p class="lead">{{ intro() || locale.copy().introduction }}</p>
      </div>
    </section>
    <section class="wrap craft">
      <div><h2>{{ locale.copy().partnership }}</h2><p>{{ locale.copy().partnershipIntro }}</p></div>
      <dl class="workflow">
        <dt>{{ locale.copy().physical }}</dt><dd>{{ locale.copy().physicalIntro }}</dd>
        <dt>{{ locale.copy().digital }}</dt><dd>{{ locale.copy().digitalIntro }}</dd>
      </dl>
    </section>
    <section class="wrap laboratory-visual" aria-label="Équipements de fabrication numérique">
      <div><h2>{{ locale.language() === 'fr' ? 'Du fichier numérique à la fabrication' : 'From digital file to fabrication' }}</h2>
        <p>{{ locale.language() === 'fr' ? 'La collaboration avec le cabinet relie la prise d’empreinte, la conception et la fabrication.' : 'The clinic workflow links impression capture, design and fabrication.' }}</p></div>
      @for (item of site.technologies().slice(0, 2); track item.id) {
        <figure><img [src]="photoUrl(item.photo)" width="900" height="720" loading="lazy" [alt]="locale.language() === 'fr' ? item.titleFr : item.titleEn"><figcaption>{{ locale.language() === 'fr' ? item.titleFr : item.titleEn }}</figcaption></figure>
      }
    </section>
    <div class="wrap about-link"><a routerLink="/" fragment="services">{{ locale.copy().backServices }} ↗</a></div>
  `,
})
export class About {
  readonly locale = inject(LanguageService);
  readonly site = inject(WebsiteService);
  readonly photoUrl = publicPhotoUrl;
  intro() { return this.locale.language() === 'fr' ? this.site.settings().introFr : this.site.settings().introEn; }
}
