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
    <div class="wrap about-link"><a routerLink="/" fragment="services">{{ locale.copy().backServices }} ↗</a></div>
  `,
})
export class About { readonly locale = inject(LanguageService); }
