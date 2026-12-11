import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from './locale';
import { CatalogList } from './catalog-list';
import { HeroModel } from './hero-model';
import { environment } from '../environments/environment';

@Component({
  selector: 'sd-lab-overview', standalone: true,
  imports: [CatalogList, HeroModel, RouterLink],
  template: `
    <section class="hero home-hero" aria-labelledby="tagline">
      <div class="wrap home-hero-grid">
        <div class="home-hero-copy">
          <p class="descriptor">{{ locale.copy().lab }}</p>
          <h1 id="tagline">{{ locale.copy().title }}<br>{{ locale.copy().detail }}</h1>
          <p class="home-hero-lead">{{ locale.copy().introduction }}</p>
          <div class="hero-actions">
            @if (publicPreview) {
              <a class="hero-primary" routerLink="/laboratoire">{{ locale.language() === 'fr' ? 'Découvrir le laboratoire' : 'Discover the laboratory' }} <span aria-hidden="true">↗</span></a>
            } @else {
              <a class="hero-primary" routerLink="/rendez-vous">{{ locale.language() === 'fr' ? 'Demander un rendez-vous' : 'Request an appointment' }} <span aria-hidden="true">↗</span></a>
            }
            <a class="hero-secondary" href="#services">{{ locale.copy().services }} <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <sd-hero-model />
      </div>
    </section>
    <section class="wrap craft" id="laboratoire" tabindex="-1" aria-labelledby="craft-heading">
      <div><h2 id="craft-heading">{{ locale.copy().heading }}</h2><p>{{ locale.copy().introduction }}</p></div>
      <ul>@for (workflow of locale.copy().workflows; track $index) { <li>{{ workflow }}</li> }</ul>
    </section>
    <sd-catalog-list />
    <section class="technology technology-gallery" id="technologies" tabindex="-1" aria-labelledby="tech-heading">
      <div class="wrap">
        <div class="technology-heading"><h2 id="tech-heading">{{ locale.copy().techHeading }}</h2><p>{{ locale.copy().techIntro }}</p></div>
        <div class="equipment-layout">
          <figure class="equipment-lead"><img src="/assets/equipment/milling-machine.webp" width="900" height="720" loading="eager" [alt]="locale.language() === 'fr' ? 'Photographie illustrative d’une fraiseuse dentaire' : 'Illustrative photo of a dental milling machine'">
            <figcaption><strong>{{ locale.copy().milling }}</strong><span>{{ locale.copy().millingDetail }}</span></figcaption></figure>
          <div class="equipment-side">
            <figure><img src="/assets/equipment/resin-printer-1.webp" width="900" height="720" loading="eager" [alt]="locale.language() === 'fr' ? 'Photographie illustrative d’une imprimante à résine' : 'Illustrative photo of a resin printer'"><figcaption>{{ locale.copy().printing }}</figcaption></figure>
            <figure><img src="/assets/equipment/intraoral-scanner.webp" width="900" height="720" loading="eager" [alt]="locale.language() === 'fr' ? 'Photographie illustrative d’un scanner intra-oral' : 'Illustrative photo of an intraoral scanner'"><figcaption>{{ locale.language() === 'fr' ? 'Numérisation intra-orale' : 'Intraoral scanning' }}</figcaption></figure>
          </div>
        </div>
        <p class="image-disclaimer">{{ locale.language() === 'fr' ? 'Images illustratives de technologies. Les marques et modèles représentés ne sont pas confirmés comme équipements du laboratoire.' : 'Illustrative technology images. The brands and models shown are not confirmed as laboratory equipment.' }}</p>
      </div>
    </section>
  `,
})
export class LabOverview { readonly locale = inject(LanguageService); readonly publicPreview = environment.publicPreview; }
