import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageService } from './locale';
import { LanguageSwitch } from './language-switch';

@Component({
  selector: 'sd-root',
  standalone: true,
  imports: [RouterOutlet, LanguageSwitch],
  template: `
    <a class="skip" href="#main">{{ locale.copy().skip }}</a>
    <header class="masthead">
      <div class="wrap masthead-inner">
        <a href="/" aria-label="SelmiDental">
          <img src="assets/wordmark-white.svg" width="196" height="28" alt="SelmiDental">
        </a>
        <sd-language-switch [value]="locale.language()" [label]="locale.copy().language"
                            (languageChange)="locale.select($event)" />
      </div>
    </header>
    <main id="main" tabindex="-1"><router-outlet /></main>
  `,
})
export class App {
  readonly locale = inject(LanguageService);
}
