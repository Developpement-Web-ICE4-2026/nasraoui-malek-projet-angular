import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

const copy = {
  fr: {
    skip: 'Aller au contenu', language: 'Langue', lab: 'Laboratoire de prothèse dentaire',
    title: 'La précision,', detail: 'dans chaque détail.',
    overview: 'Découvrir le laboratoire', heading: 'Notre savoir-faire',
    labNav: 'Le laboratoire', techNav: 'Technologies', navigation: 'Navigation principale',
    techHeading: 'La fabrication numérique',
    techIntro: 'Le laboratoire associe la conception sur ordinateur à deux procédés de fabrication.',
    milling: 'Usinage dentaire', millingDetail: 'La fraiseuse donne forme aux pièces conçues en CAO.',
    printing: 'Impression 3D', printingDetail: 'Deux imprimantes à résine font partie de l’équipement du laboratoire.',
    introduction: 'SelmiDental accompagne les cabinets dentaires en Tunisie, de la réception de l’empreinte à la réalisation de la prothèse.',
    workflows: ['Empreintes physiques et numériques', 'Conception et fabrication assistées par ordinateur', 'Prothèses en zircone'],
  },
  en: {
    skip: 'Skip to content', language: 'Language', lab: 'Dental prosthetics laboratory',
    title: 'Precision', detail: 'in every detail.',
    overview: 'Explore the laboratory', heading: 'Our craft',
    labNav: 'The laboratory', techNav: 'Technology', navigation: 'Main navigation',
    techHeading: 'Digital manufacturing',
    techIntro: 'The laboratory combines computer-aided design with two manufacturing processes.',
    milling: 'Dental milling', millingDetail: 'The milling machine shapes components designed in CAD.',
    printing: '3D printing', printingDetail: 'The laboratory’s equipment includes two resin printers.',
    introduction: 'SelmiDental works with dental practices in Tunisia, from receiving the impression to producing the prosthesis.',
    workflows: ['Physical and digital impressions', 'Computer-aided design and manufacturing', 'Zirconia prostheses'],
  },
};

export type Locale = keyof typeof copy;
const storageKey = 'selmidental.language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly selected = signal<Locale>('fr');
  readonly language = this.selected.asReadonly();
  readonly copy = computed(() => copy[this.selected()]);

  constructor() {
    try {
      if (this.document.defaultView?.localStorage.getItem(storageKey) === 'en') this.selected.set('en');
    } catch { /* Storage may be disabled in private browsing. */ }
    this.document.documentElement.lang = this.selected();
  }

  select(language: Locale): void {
    this.selected.set(language);
    this.document.documentElement.lang = language;
    try {
      this.document.defaultView?.localStorage.setItem(storageKey, language);
    } catch { /* The selected language remains available for this visit. */ }
  }
}
