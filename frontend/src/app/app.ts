import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Auth } from './auth';
import { LanguageService } from './locale';
import { LanguageSwitch } from './language-switch';

@Component({
  selector: 'sd-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, LanguageSwitch],
  template: `
    <a class="skip" href="#main">{{ locale.copy().skip }}</a>
    <header class="masthead">
      <div class="wrap masthead-inner">
        <a routerLink="/" aria-label="SelmiDental">
          <img src="assets/wordmark-white.svg" width="196" height="28" alt="SelmiDental">
        </a>
        <nav [attr.aria-label]="locale.copy().navigation">
          <a routerLink="/laboratoire">{{ locale.copy().labNav }}</a>
          <a routerLink="/" fragment="services">{{ locale.copy().services }}</a>
          <a routerLink="/" fragment="technologies">{{ locale.copy().techNav }}</a>
          @if (auth.user(); as user) {
            <a [routerLink]="auth.isStaff() ? '/admin/services' : '/compte'">
              {{ auth.isStaff() ? locale.copy().staffArea : locale.copy().accountNav }}
            </a>
          } @else {
            <a routerLink="/connexion">{{ locale.copy().signInNav }}</a>
          }
        </nav>
        <sd-language-switch [value]="locale.language()" [label]="locale.copy().language"
                            (languageChange)="locale.select($event)" />
      </div>
    </header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer><div class="wrap">
      <img src="assets/wordmark-white.svg" width="152" height="22" alt="SelmiDental">
      <span>{{ locale.copy().lab }}</span>
      <a routerLink="/admin/services">{{ locale.copy().staffArea }}</a>
    </div></footer>
  `,
})
export class App {
  readonly locale = inject(LanguageService);
  readonly auth = inject(Auth);
}
