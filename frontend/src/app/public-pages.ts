import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from './locale';
import { WebsiteService } from './website';

@Component({ selector: 'sd-contact-page', standalone: true, imports: [RouterLink], template: `
  <section class="wrap public-page"><p class="page-kicker">SelmiDental</p><h1>{{ en() ? 'Contact the laboratory' : 'Contacter le laboratoire' }}</h1>
    <p class="page-lead">{{ en() ? 'For professional enquiries, use the verified details below. No patient information should be sent through public channels.' : 'Pour les demandes professionnelles, utilisez les coordonnées vérifiées ci-dessous. N’envoyez aucune donnée de patient par les canaux publics.' }}</p>
    <dl class="contact-details">
      @if (site.settings().phone; as value) { <div><dt>{{ en() ? 'Phone' : 'Téléphone' }}</dt><dd><a [href]="'tel:' + value">{{ value }}</a></dd></div> }
      @if (site.settings().whatsapp; as value) { <div><dt>WhatsApp</dt><dd><a [href]="'https://wa.me/' + digits(value)" rel="noopener noreferrer">{{ value }}</a></dd></div> }
      @if (site.settings().email; as value) { <div><dt>E-mail</dt><dd><a [href]="'mailto:' + value">{{ value }}</a></dd></div> }
      @if (address(); as value) { <div><dt>{{ en() ? 'Address' : 'Adresse' }}</dt><dd>{{ value }}</dd></div> }
      @if (hours(); as value) { <div><dt>{{ en() ? 'Opening hours' : 'Horaires' }}</dt><dd>{{ value }}</dd></div> }
      @if (site.settings().mapsUrl; as value) { <div><dt>Google Maps</dt><dd><a [href]="value" target="_blank" rel="noopener noreferrer">{{ en() ? 'View the map' : 'Voir la carte' }}</a></dd></div> }
    </dl>
    @if (!site.settings().phone && !site.settings().email && !address()) { <p class="field-hint">{{ en() ? 'Contact details will be published once verified by the laboratory.' : 'Les coordonnées seront publiées après vérification par le laboratoire.' }}</p> }
    <a class="page-return" routerLink="/">{{ en() ? 'Back to the homepage' : 'Retour à l’accueil' }}</a>
  </section>` })
export class ContactPage {
  readonly locale = inject(LanguageService); readonly site = inject(WebsiteService);
  readonly en = () => this.locale.language() === 'en';
  readonly address = () => this.en() ? this.site.settings().addressEn : this.site.settings().addressFr;
  readonly hours = () => this.en() ? this.site.settings().hoursEn : this.site.settings().hoursFr;
  digits(value: string) { return value.replace(/\D/g, ''); }
}

@Component({ selector: 'sd-legal-page', standalone: true, imports: [RouterLink], template: `
  <section class="wrap public-page"><p class="page-kicker">SelmiDental</p><h1>{{ en() ? 'Legal information' : 'Mentions légales' }}</h1>
    <p class="page-lead">{{ en() ? 'This website is a demonstration for dental professionals. The legal identity and business address will be published after verification by the laboratory.' : 'Ce site est une démonstration destinée aux professionnels dentaires. L’identité juridique et l’adresse professionnelle seront publiées après vérification par le laboratoire.' }}</p>
    <p>{{ en() ? 'Please do not submit real patient information through this demonstration.' : 'N’envoyez aucune donnée réelle de patient sur cette démonstration.' }}</p>
    <a class="page-return" routerLink="/contact">{{ en() ? 'Contact' : 'Contact' }}</a>
  </section>` })
export class LegalPage { readonly locale = inject(LanguageService); readonly en = () => this.locale.language() === 'en'; }

@Component({ selector: 'sd-privacy-page', standalone: true, imports: [RouterLink], template: `
  <section class="wrap public-page"><p class="page-kicker">SelmiDental</p><h1>{{ en() ? 'Privacy' : 'Confidentialité' }}</h1>
    <p class="page-lead">{{ en() ? 'This online application is currently a synthetic demonstration. Do not enter patient names, medical details, scans or real case files.' : 'Cette application en ligne est actuellement une démonstration avec des données fictives. Ne saisissez aucun nom de patient, renseignement médical, scan ou dossier réel.' }}</p>
    <h2>{{ en() ? 'Accounts' : 'Comptes' }}</h2><p>{{ en() ? 'Account details are held in the hosted database. Email addresses are not automatically verified. Sessions use a revocable one-hour bearer token kept in browser memory and a token hash in the database.' : 'Les informations de compte sont conservées dans la base hébergée. Les adresses e-mail ne sont pas vérifiées automatiquement. Les sessions utilisent un jeton révocable d’une heure conservé en mémoire du navigateur, avec son empreinte dans la base.' }}</p>
    <h2>{{ en() ? 'Private files' : 'Fichiers privés' }}</h2><p>{{ en() ? 'Private dental case files are separate from public website photography. Hosted private uploads are not available in this demonstration.' : 'Les fichiers privés des dossiers dentaires sont séparés des photographies publiques du site. Le dépôt privé en ligne n’est pas disponible dans cette démonstration.' }}</p>
    <a class="page-return" routerLink="/contact">{{ en() ? 'Contact' : 'Contact' }}</a>
  </section>` })
export class PrivacyPage { readonly locale = inject(LanguageService); readonly en = () => this.locale.language() === 'en'; }

@Component({ selector: 'sd-not-found-page', standalone: true, imports: [RouterLink], template: `
  <section class="wrap public-page error-page"><p class="page-kicker">404</p><h1>{{ en() ? 'Page not found' : 'Page introuvable' }}</h1>
    <p class="page-lead">{{ en() ? 'The address may have changed.' : 'Cette adresse a peut-être changé.' }}</p>
    <a class="page-return" routerLink="/">{{ en() ? 'Back to the homepage' : 'Retour à l’accueil' }}</a>
  </section>` })
export class NotFoundPage { readonly locale = inject(LanguageService); readonly en = () => this.locale.language() === 'en'; }
