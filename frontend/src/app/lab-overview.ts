import { Component, inject } from '@angular/core';
import { LanguageService } from './locale';

@Component({
  selector: 'sd-lab-overview',
  standalone: true,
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
        @for (workflow of locale.copy().workflows; track workflow) { <li>{{ workflow }}</li> }
      </ul>
    </section>
  `,
})
export class LabOverview {
  readonly locale = inject(LanguageService);
}
