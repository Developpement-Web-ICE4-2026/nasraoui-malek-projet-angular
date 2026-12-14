import { Component, effect, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Auth } from './auth';
import { LanguageService } from './locale';
import { LanguageSwitch } from './language-switch';
import { environment } from '../environments/environment';
import { WebsiteService } from './website';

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
        <button class="menu-toggle" type="button" [attr.aria-expanded]="menuOpen()" aria-controls="primary-nav" (click)="menuOpen.update(value => !value)">{{ locale.language() === 'fr' ? 'Menu' : 'Menu' }} <span aria-hidden="true">{{ menuOpen() ? '×' : '+' }}</span></button>
        <nav id="primary-nav" [class.is-open]="menuOpen()" [attr.aria-label]="locale.copy().navigation">
          <a routerLink="/laboratoire" (click)="menuOpen.set(false)">{{ locale.copy().labNav }}</a>
          <a routerLink="/" fragment="services" (click)="menuOpen.set(false)">{{ locale.copy().services }}</a>
          <a routerLink="/" fragment="technologies" (click)="menuOpen.set(false)">{{ locale.copy().techNav }}</a>
          <a routerLink="/contact" (click)="menuOpen.set(false)">{{ locale.language() === 'fr' ? 'Contact' : 'Contact' }}</a>
          @if (!publicPreview && auth.user(); as user) {
            <a [routerLink]="auth.isStaff() ? '/admin/services' : '/compte'" (click)="menuOpen.set(false)">
              {{ auth.isStaff() ? locale.copy().staffArea : locale.copy().accountNav }}
            </a>
          } @else if (!publicPreview) {
            <a routerLink="/connexion" (click)="menuOpen.set(false)">{{ locale.copy().signInNav }}</a>
          }
        </nav>
        <sd-language-switch [value]="locale.language()" [label]="locale.copy().language"
                            (languageChange)="locale.select($event)" />
      </div>
    </header>
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer class="site-footer"><div class="wrap footer-grid">
      <div class="footer-brand"><img src="assets/wordmark-white.svg" width="170" height="26" alt="SelmiDental">
        <p>{{ localized('footer') || locale.copy().lab }}</p></div>
      <div><h2>{{ locale.language() === 'fr' ? 'Explorer' : 'Explore' }}</h2>
        <a routerLink="/laboratoire">{{ locale.copy().labNav }}</a><a routerLink="/" fragment="services">{{ locale.copy().services }}</a>
        <a routerLink="/" fragment="technologies">{{ locale.copy().techNav }}</a><a routerLink="/contact">Contact</a></div>
      <div><h2>{{ locale.language() === 'fr' ? 'Informations' : 'Information' }}</h2>
        <a routerLink="/mentions-legales">{{ locale.language() === 'fr' ? 'Mentions légales' : 'Legal information' }}</a>
        <a routerLink="/confidentialite">{{ locale.language() === 'fr' ? 'Confidentialité' : 'Privacy' }}</a>
        @if (site.settings().instagram; as url) { <a [href]="url" target="_blank" rel="noopener noreferrer">Instagram</a> }
        @if (site.settings().facebook; as url) { <a [href]="url" target="_blank" rel="noopener noreferrer">Facebook</a> }
        @if (site.settings().linkedin; as url) { <a [href]="url" target="_blank" rel="noopener noreferrer">LinkedIn</a> }
      </div>
      <div><h2>{{ locale.language() === 'fr' ? 'Coordonnées' : 'Contact' }}</h2>
        @if (site.settings().phone; as phone) { <a [href]="'tel:' + phone">{{ phone }}</a> }
        @if (site.settings().email; as email) { <a [href]="'mailto:' + email">{{ email }}</a> }
        @if (localized('address'); as address) { <p>{{ address }}</p> }
        @if (localized('hours'); as hours) { <p>{{ hours }}</p> }
      </div>
      <p class="footer-bottom">© SelmiDental · {{ locale.language() === 'fr' ? 'Démonstration avec données fictives' : 'Demonstration with synthetic data' }}</p>
    </div></footer>
  `,
})
export class App {
  readonly locale = inject(LanguageService);
  readonly auth = inject(Auth);
  readonly site = inject(WebsiteService);
  readonly menuOpen = signal(false);
  readonly publicPreview = environment.publicPreview;
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);

  constructor() {
    if (!this.publicPreview) this.site.load();
    effect(() => { this.locale.language(); this.site.settings(); this.updateMeta(); });
    this.router.events.subscribe(event => { if (event instanceof NavigationEnd) { this.menuOpen.set(false); this.updateMeta(); } });
  }

  localized(key: 'footer' | 'address' | 'hours'): string {
    const settings = this.site.settings();
    const field = `${key}${this.locale.language() === 'fr' ? 'Fr' : 'En'}` as 'footerFr';
    return settings[field] || '';
  }

  private updateMeta(): void {
    const fr = this.locale.language() === 'fr';
    const settings = this.site.settings();
    const route = this.router.url.split('?')[0];
    const base = settings[fr ? 'seoTitleFr' : 'seoTitleEn'] || 'SelmiDental · Laboratoire de prothèse dentaire';
    const names: Record<string, string> = { '/contact': fr ? 'Contact' : 'Contact', '/laboratoire': fr ? 'Le laboratoire' : 'The laboratory', '/mentions-legales': fr ? 'Mentions légales' : 'Legal information', '/confidentialite': fr ? 'Confidentialité' : 'Privacy' };
    const title = route === '/' ? base : `${names[route] || 'SelmiDental'} · SelmiDental`;
    const description = settings[fr ? 'seoDescriptionFr' : 'seoDescriptionEn'] || (fr ? 'Laboratoire de prothèse dentaire en Tunisie. Découvrez nos prestations et notre processus de fabrication.' : 'Dental prosthetics laboratory in Tunisia. Explore our services and production process.');
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    document.documentElement.lang = fr ? 'fr' : 'en';
  }
}
