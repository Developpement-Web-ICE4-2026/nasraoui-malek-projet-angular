import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from './locale';
import { CatalogList } from './catalog-list';
import { HeroModel } from './hero-model';
import { environment } from '../environments/environment';
import { publicPhotoUrl, WebsiteService } from './website';

@Component({
  selector: 'sd-lab-overview', standalone: true,
  imports: [CatalogList, HeroModel, RouterLink],
  template: `
    <section class="hero home-hero" aria-labelledby="tagline">
      <div class="wrap home-hero-grid">
        <div class="home-hero-copy">
          <p class="descriptor">{{ locale.copy().lab }}</p>
          <h1 id="tagline">{{ local('heroTitle') || (locale.copy().title + ' ' + locale.copy().detail) }}</h1>
          <p class="home-hero-lead">{{ local('heroBody') || locale.copy().introduction }}</p>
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
          <div><h2 id="craft-heading">{{ locale.copy().heading }}</h2><p>{{ local('intro') || locale.copy().introduction }}</p></div>
      <ul>@for (workflow of locale.copy().workflows; track $index) { <li>{{ workflow }}</li> }</ul>
    </section>
    @if (site.settings().labPhoto; as photo) {
      <figure class="wrap featured-photo"><img [src]="photoUrl(photo)" width="1200" height="900" [alt]="locale.language() === 'fr' ? 'Équipement de fabrication du laboratoire' : 'Laboratory production equipment'"></figure>
    }
    <sd-catalog-list />
    <section class="technology technology-gallery" id="technologies" tabindex="-1" aria-labelledby="tech-heading">
      <div class="wrap">
        <div class="technology-heading"><h2 id="tech-heading">{{ locale.copy().techHeading }}</h2><p>{{ locale.copy().techIntro }}</p></div>
        <div class="equipment-layout premium-equipment">
          @for (item of site.technologies(); track item.id) {
            <figure><div class="equipment-photo"><img [src]="photoUrl(item.photo)" width="1000" height="900" loading="lazy" [alt]="locale.language() === 'fr' ? item.titleFr : item.titleEn"></div>
              <figcaption><strong>{{ locale.language() === 'fr' ? item.titleFr : item.titleEn }}</strong><span>{{ locale.language() === 'fr' ? item.descriptionFr : item.descriptionEn }}</span></figcaption></figure>
          }
        </div>
        <p class="image-disclaimer">{{ locale.language() === 'fr' ? 'Photographies des produits. Le modèle exact de la station de lavage Creality reste à confirmer.' : 'Product photography. The exact Creality washing station model remains to be confirmed.' }}</p>
      </div>
    </section>
    <section class="wrap process-section" id="processus"><div class="process-heading"><h2>{{ locale.language() === 'fr' ? 'Du cabinet au laboratoire' : 'From clinic to laboratory' }}</h2>
      <p>{{ locale.language() === 'fr' ? 'Un parcours de production qui associe empreinte, conception et fabrication.' : 'A production process connecting impressions, design and fabrication.' }}</p></div>
      <ol class="process-steps"><li><span>01</span><h3>{{ locale.language() === 'fr' ? 'Réception' : 'Reception' }}</h3><p>{{ locale.language() === 'fr' ? 'Empreinte physique ou fichier numérique.' : 'Physical impression or digital file.' }}</p></li>
        <li><span>02</span><h3>{{ locale.language() === 'fr' ? 'Conception' : 'Design' }}</h3><p>{{ locale.language() === 'fr' ? 'Préparation et conception assistées par ordinateur.' : 'Computer-assisted preparation and design.' }}</p></li>
        <li><span>03</span><h3>{{ locale.language() === 'fr' ? 'Fabrication' : 'Fabrication' }}</h3><p>{{ locale.language() === 'fr' ? 'Usinage ou impression 3D selon la prestation.' : 'Milling or 3D printing according to the service.' }}</p></li>
        <li><span>04</span><h3>{{ locale.language() === 'fr' ? 'Finition' : 'Finishing' }}</h3><p>{{ locale.language() === 'fr' ? 'Post-traitement et préparation du travail.' : 'Post-processing and preparation of the work.' }}</p></li></ol>
    </section>
    <section class="contact-band"><div class="wrap"><h2>{{ locale.language() === 'fr' ? 'Travaillons ensemble.' : 'Let’s work together.' }}</h2>
      <p>{{ locale.language() === 'fr' ? 'Une question sur une prestation ou le flux numérique ?' : 'A question about a service or the digital workflow?' }}</p>
      <a routerLink="/contact">{{ locale.language() === 'fr' ? 'Contacter le laboratoire' : 'Contact the laboratory' }} <span aria-hidden="true">↗</span></a></div></section>
  `,
})
export class LabOverview {
  readonly locale = inject(LanguageService);
  readonly site = inject(WebsiteService);
  readonly photoUrl = publicPhotoUrl;
  readonly publicPreview = environment.publicPreview;
  local(key: 'heroTitle' | 'heroBody' | 'intro'): string {
    const field = `${key}${this.locale.language() === 'fr' ? 'Fr' : 'En'}` as keyof typeof this.site.settings;
    return (this.site.settings() as Record<string, string>)[field as string] || '';
  }
}
