import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Auth } from './auth';
import { LanguageService } from './locale';
import { LanguageSwitch } from './language-switch';
import { environment } from '../environments/environment';

@Component({
  selector: 'sd-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, LanguageSwitch],
  template: `
    <a class="skip" href="#main">{{ locale.copy().skip }}</a>
    @if (publicPreview) { <p class="preview-banner">{{ locale.language() === 'fr' ? 'Aperçu universitaire · fonctionnalités privées indisponibles' : 'University preview · private features unavailable' }}</p> }
    <header class="masthead">
      <div class="wrap masthead-inner">
        <a routerLink="/" aria-label="SelmiDental">
          <img src="assets/wordmark-white.svg" width="196" height="28" alt="SelmiDental">
        </a>
        <nav [attr.aria-label]="locale.copy().navigation">
          <a routerLink="/laboratoire">{{ locale.copy().labNav }}</a>
          <a routerLink="/" fragment="services">{{ locale.copy().services }}</a>
          <a routerLink="/" fragment="technologies">{{ locale.copy().techNav }}</a>
          @if (!publicPreview && auth.user(); as user) {
            <a [routerLink]="auth.isStaff() ? '/admin/services' : '/compte'">
              {{ auth.isStaff() ? locale.copy().staffArea : locale.copy().accountNav }}
            </a>
          } @else if (!publicPreview) {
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
      @if (!publicPreview) { <a routerLink="/admin/services">{{ locale.copy().staffArea }}</a> }
    </div></footer>
  `,
})
export class App {
  readonly locale = inject(LanguageService);
  readonly auth = inject(Auth);
  readonly publicPreview = environment.publicPreview;
}
