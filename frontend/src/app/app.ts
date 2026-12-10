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
        <nav [attr.aria-label]="locale.copy().navigation">
          <a href="#laboratoire">{{ locale.copy().labNav }}</a>
          <a href="#technologies">{{ locale.copy().techNav }}</a>
        </nav>
        <sd-language-switch [value]="locale.language()" [label]="locale.copy().language"
                            (languageChange)="locale.select($event)" />
      </div>
    </header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer><div class="wrap">
      <img src="assets/wordmark-white.svg" width="152" height="22" alt="SelmiDental">
      <span>{{ locale.copy().lab }}</span>
    </div></footer>
  `,
})
export class App {
  readonly locale = inject(LanguageService);
}
