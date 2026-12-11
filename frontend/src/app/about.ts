import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from './locale';

@Component({
  selector: 'sd-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="wrap hero-inner">
        <p class="descriptor">{{ locale.copy().lab }}</p>
        <h1>{{ locale.copy().labNav }}</h1>
        <p class="lead">{{ locale.copy().introduction }}</p>
      </div>
    </section>
    <section class="wrap craft">
      <div><h2>{{ locale.copy().partnership }}</h2><p>{{ locale.copy().partnershipIntro }}</p></div>
      <dl class="workflow">
        <dt>{{ locale.copy().physical }}</dt><dd>{{ locale.copy().physicalIntro }}</dd>
        <dt>{{ locale.copy().digital }}</dt><dd>{{ locale.copy().digitalIntro }}</dd>
      </dl>
    </section>
    <section class="wrap laboratory-visual" aria-label="Illustrations du flux numérique">
      <div><h2>{{ locale.language() === 'fr' ? 'Du fichier numérique à la fabrication' : 'From digital file to fabrication' }}</h2>
        <p>{{ locale.language() === 'fr' ? 'La collaboration avec le cabinet relie la prise d’empreinte, la conception et la fabrication. Images de référence ; équipements exacts à confirmer.' : 'The clinic workflow links impression capture, design and fabrication. Reference images; exact equipment remains to be confirmed.' }}</p></div>
      <figure><img src="/assets/equipment/intraoral-scanner.webp" width="900" height="720" loading="lazy" [alt]="locale.language() === 'fr' ? 'Scanner intra-oral illustratif' : 'Illustrative intraoral scanner'"><figcaption>{{ locale.language() === 'fr' ? 'Numérisation · image illustrative' : 'Scanning · illustrative image' }}</figcaption></figure>
      <figure><img src="/assets/equipment/milling-machine.webp" width="900" height="720" loading="lazy" [alt]="locale.language() === 'fr' ? 'Fraiseuse illustrative' : 'Illustrative milling machine'"><figcaption>{{ locale.language() === 'fr' ? 'Fabrication · image illustrative' : 'Fabrication · illustrative image' }}</figcaption></figure>
    </section>
    <div class="wrap about-link"><a routerLink="/" fragment="services">{{ locale.copy().backServices }} ↗</a></div>
  `,
})
export class About { readonly locale = inject(LanguageService); }
