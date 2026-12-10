import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

const copy = {
  fr: {
    services: 'Nos prestations', catalogIntro: 'Les prestations proposées par le laboratoire.',
    loading: 'Chargement…', retry: 'Réessayer', catalogError: 'Le catalogue est momentanément indisponible.',
    catalogEmpty: 'Les prestations seront disponibles prochainement.', missingService: 'Prestation introuvable',
    backServices: 'Voir les prestations', serviceIntro: 'Une prestation destinée aux cabinets dentaires, intégrée au travail de conception et de fabrication du laboratoire.',
    partnership: 'Une collaboration entre le cabinet et le laboratoire',
    partnershipIntro: 'Le laboratoire reçoit les empreintes et réalise les prothèses. La collecte des empreintes physiques et la livraison des travaux font partie de ce parcours.',
    physical: 'Empreintes physiques', physicalIntro: 'Les empreintes sont collectées au cabinet et réceptionnées au laboratoire.',
    digital: 'Empreintes numériques', digitalIntro: 'Les fichiers numériques permettent de poursuivre le travail de conception assistée par ordinateur.',
    skip: 'Aller au contenu', language: 'Langue', lab: 'Laboratoire de prothèse dentaire',
    title: 'La précision,', detail: 'dans chaque détail.',
    overview: 'Découvrir le laboratoire', heading: 'Notre savoir-faire',
    labNav: 'Le laboratoire', techNav: 'Technologies', navigation: 'Navigation principale',
    staffArea: 'Espace laboratoire', staffLoginTitle: 'Connexion du personnel',
    staffLoginIntro: 'Accès réservé à l’équipe du laboratoire.',
    staffEmail: 'Adresse e-mail', staffPassword: 'Mot de passe',
    staffEmailInvalid: 'Saisissez une adresse e-mail valide.',
    staffPasswordInvalid: 'Saisissez un mot de passe de 12 à 128 caractères.',
    staffSignIn: 'Se connecter', staffSigningIn: 'Connexion…',
    staffSignOut: 'Se déconnecter', staffLocalNote: 'Compte de démonstration local uniquement.',
    staffConfigError: 'Le compte local du personnel n’est pas configuré.',
    staffLocalOnly: 'La connexion du personnel est désactivée hors du mode local.',
    staffCredentialsError: 'Adresse e-mail ou mot de passe incorrect.',
    staffLogoutError: 'La session locale a été fermée, mais sa révocation a échoué.',
    formSummary: 'Vérifiez les champs signalés.',
    adminTitle: 'Gestion des prestations',
    adminIntro: 'Modifiez les intitulés français et anglais et choisissez les prestations visibles sur le site.',
    adminInventory: 'Prestations enregistrées', adminNew: 'Nouvelle prestation',
    adminCreateTitle: 'Ajouter une prestation', adminEditTitle: 'Modifier la prestation',
    adminEdit: 'Modifier', adminArchive: 'Retirer du site',
    adminConfirmArchive: 'Confirmer le retrait', adminCancel: 'Annuler',
    adminCreate: 'Ajouter la prestation', adminSaveChanges: 'Enregistrer les modifications',
    adminSaving: 'Enregistrement…',
    adminEmpty: 'Aucune prestation enregistrée.',
    adminSessionExpired: 'La session a expiré. Reconnectez-vous pour continuer.',
    serviceSlug: 'Identifiant public', serviceSlugHint: 'Minuscules, chiffres et traits d’union.',
    serviceSlugError: 'Utilisez des minuscules, des chiffres et des traits d’union simples.',
    serviceSlugConflict: 'Cet identifiant est déjà utilisé.',
    serviceTitleFr: 'Intitulé en français', serviceTitleEn: 'Intitulé en anglais',
    serviceTitleError: 'Saisissez un intitulé de 1 à 120 caractères.',
    servicePublish: 'Publier cette prestation sur le site',
    servicePublished: 'Publié', serviceUnpublished: 'Non publié',
    serviceCreated: 'Prestation ajoutée.', serviceUpdated: 'Modifications enregistrées.',
    serviceArchived: 'Prestation retirée du site. Son enregistrement est conservé.',
    serviceLoadError: 'Impossible de charger les prestations.',
    serviceSaveError: 'Impossible d’enregistrer la prestation. Vérifiez votre connexion et réessayez.',
    serviceArchiveError: 'Impossible de retirer cette prestation du site.',
    techHeading: 'La fabrication numérique',
    techIntro: 'Le laboratoire associe la conception sur ordinateur à deux procédés de fabrication.',
    milling: 'Usinage dentaire', millingDetail: 'La fraiseuse donne forme aux pièces conçues en CAO.',
    printing: 'Impression 3D', printingDetail: 'Deux imprimantes à résine font partie de l’équipement du laboratoire.',
    introduction: 'SelmiDental accompagne les cabinets dentaires en Tunisie, de la réception de l’empreinte à la réalisation de la prothèse.',
    workflows: ['Empreintes physiques et numériques', 'Conception et fabrication assistées par ordinateur', 'Prothèses en zircone'],
  },
  en: {
    services: 'Our services', catalogIntro: 'Services offered by the laboratory.',
    loading: 'Loading…', retry: 'Try again', catalogError: 'The catalog is temporarily unavailable.',
    catalogEmpty: 'Services will be available soon.', missingService: 'Service not found',
    backServices: 'View services', serviceIntro: 'A service for dental practices, delivered through the laboratory’s design and manufacturing workflow.',
    partnership: 'Working together, practice and laboratory',
    partnershipIntro: 'The laboratory receives impressions and manufactures prostheses. Collecting physical impressions and delivering finished work are part of this process.',
    physical: 'Physical impressions', physicalIntro: 'Impressions are collected from the practice and received at the laboratory.',
    digital: 'Digital impressions', digitalIntro: 'Digital files support the next stage of computer-aided design.',
    skip: 'Skip to content', language: 'Language', lab: 'Dental prosthetics laboratory',
    title: 'Precision', detail: 'in every detail.',
    overview: 'Explore the laboratory', heading: 'Our craft',
    labNav: 'The laboratory', techNav: 'Technology', navigation: 'Main navigation',
    staffArea: 'Staff area', staffLoginTitle: 'Staff sign-in',
    staffLoginIntro: 'For laboratory staff only.',
    staffEmail: 'Email address', staffPassword: 'Password',
    staffEmailInvalid: 'Enter a valid email address.',
    staffPasswordInvalid: 'Enter a password with 12 to 128 characters.',
    staffSignIn: 'Sign in', staffSigningIn: 'Signing in…',
    staffSignOut: 'Sign out', staffLocalNote: 'Local demonstration account only.',
    staffConfigError: 'The local staff account is not configured.',
    staffLocalOnly: 'Staff sign-in is disabled outside local mode.',
    staffCredentialsError: 'The email or password is incorrect.',
    staffLogoutError: 'The local session ended, but revoking it failed.',
    formSummary: 'Check the fields listed below.',
    adminTitle: 'Service management',
    adminIntro: 'Edit French and English titles and choose which services appear on the public site.',
    adminInventory: 'Saved services', adminNew: 'New service',
    adminCreateTitle: 'Add a service', adminEditTitle: 'Edit service',
    adminEdit: 'Edit', adminArchive: 'Remove from site',
    adminConfirmArchive: 'Confirm removal', adminCancel: 'Cancel',
    adminCreate: 'Add service', adminSaveChanges: 'Save changes',
    adminSaving: 'Saving…',
    adminEmpty: 'No services have been saved.',
    adminSessionExpired: 'Your session expired. Sign in again to continue.',
    serviceSlug: 'Public identifier', serviceSlugHint: 'Lowercase letters, numbers, and hyphens.',
    serviceSlugError: 'Use lowercase letters, numbers, and single hyphens.',
    serviceSlugConflict: 'This identifier is already in use.',
    serviceTitleFr: 'French title', serviceTitleEn: 'English title',
    serviceTitleError: 'Enter a title with 1 to 120 characters.',
    servicePublish: 'Publish this service on the site',
    servicePublished: 'Published', serviceUnpublished: 'Not published',
    serviceCreated: 'Service added.', serviceUpdated: 'Changes saved.',
    serviceArchived: 'Service removed from the site. Its record was kept.',
    serviceLoadError: 'Services could not be loaded.',
    serviceSaveError: 'The service could not be saved. Check your connection and try again.',
    serviceArchiveError: 'The service could not be removed from the site.',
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
