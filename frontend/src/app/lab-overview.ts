import { Component, inject } from '@angular/core';
import { LanguageService } from './locale';
import { CatalogList } from './catalog-list';

@Component({
  selector: 'sd-lab-overview',
  standalone: true,
  imports: [CatalogList],
  template: `
    <section class="hero" aria-labelledby="tagline">
      <div class="wrap hero-inner">
        <p class="descriptor">{{ locale.copy().lab }}</p>
        <h1 id="tagline">{{ locale.copy().title }}<br>{{ locale.copy().detail }}</h1>
        <a class="explore" href="#laboratoire">{{ locale.copy().overview }}
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
    <section class="wrap craft" id="laboratoire" tabindex="-1" aria-labelledby="craft-heading">
      <div>
        <h2 id="craft-heading">{{ locale.copy().heading }}</h2>
        <p>{{ locale.copy().introduction }}</p>
      </div>
      <ul>
        @for (workflow of locale.copy().workflows; track $index) { <li>{{ workflow }}</li> }
      </ul>
    </section>
    <sd-catalog-list />
    <section class="technology" id="technologies" tabindex="-1" aria-labelledby="tech-heading">
      <div class="wrap tech-inner">
        <div>
          <h2 id="tech-heading">{{ locale.copy().techHeading }}</h2>
          <p>{{ locale.copy().techIntro }}</p>
        </div>
        <dl>
          <dt>{{ locale.copy().milling }}</dt><dd>{{ locale.copy().millingDetail }}</dd>
          <dt>{{ locale.copy().printing }}</dt><dd>{{ locale.copy().printingDetail }}</dd>
        </dl>
      </div>
    </section>
  `,
})
export class LabOverview {
  readonly locale = inject(LanguageService);
}
