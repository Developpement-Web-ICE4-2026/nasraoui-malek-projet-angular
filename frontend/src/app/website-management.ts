import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LanguageService } from './locale';
import { StaffTabs, staffTabs } from './staff-tabs';
import { publicPhotoIds, publicPhotoUrl, Technology, WebsiteService } from './website';

const groups = [
  { titleFr: 'Coordonnées', titleEn: 'Contact details', fields: [
    ['phone', 'Téléphone', 'Phone'], ['whatsapp', 'WhatsApp', 'WhatsApp'], ['email', 'E-mail', 'Email'],
    ['addressFr', 'Adresse (FR)', 'Address (FR)'], ['addressEn', 'Adresse (EN)', 'Address (EN)'],
    ['hoursFr', 'Horaires (FR)', 'Hours (FR)'], ['hoursEn', 'Horaires (EN)', 'Hours (EN)'],
  ] },
  { titleFr: 'Liens publics', titleEn: 'Public links', fields: [
    ['facebook', 'Facebook', 'Facebook'], ['instagram', 'Instagram', 'Instagram'],
    ['linkedin', 'LinkedIn', 'LinkedIn'], ['mapsUrl', 'Google Maps', 'Google Maps'],
  ] },
  { titleFr: 'Page d’accueil', titleEn: 'Homepage', fields: [
    ['heroTitleFr', 'Titre principal (FR)', 'Hero title (FR)'], ['heroTitleEn', 'Titre principal (EN)', 'Hero title (EN)'],
    ['heroBodyFr', 'Introduction courte (FR)', 'Short introduction (FR)'], ['heroBodyEn', 'Introduction courte (EN)', 'Short introduction (EN)'],
    ['introFr', 'Présentation (FR)', 'About copy (FR)'], ['introEn', 'Présentation (EN)', 'About copy (EN)'],
    ['labPhoto', 'Photo publique', 'Public photograph'],
  ] },
  { titleFr: 'Pied de page et référencement', titleEn: 'Footer and search', fields: [
    ['footerFr', 'Pied de page (FR)', 'Footer (FR)'], ['footerEn', 'Pied de page (EN)', 'Footer (EN)'],
    ['seoTitleFr', 'Titre SEO (FR)', 'SEO title (FR)'], ['seoTitleEn', 'Titre SEO (EN)', 'SEO title (EN)'],
    ['seoDescriptionFr', 'Description SEO (FR)', 'SEO description (FR)'], ['seoDescriptionEn', 'Description SEO (EN)', 'SEO description (EN)'],
  ] },
] as const;
const keys = groups.flatMap(group => group.fields.map(field => field[0]));

@Component({
  selector: 'sd-website-management', standalone: true,
  imports: [ReactiveFormsModule, StaffTabs],
  template: `
    <section class="staff-page wrap website-admin">
      <sd-staff-tabs [tabs]="tabs()" current="/admin/site-web" [label]="locale.copy().staffNavLabel" />
      <div class="staff-heading"><div><h1>{{ en() ? 'Website management' : 'Gestion du site web' }}</h1>
        <p class="staff-intro">{{ en() ? 'Only filled, verified details appear publicly. Equipment photographs come from the permitted local library.' : 'Seules les informations renseignées et vérifiées apparaissent publiquement. Les photos des équipements proviennent de la bibliothèque autorisée.' }}</p></div></div>
      @if (message()) { <p class="form-notice" role="status">{{ message() }}</p> }
      @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
      <form class="website-settings" [formGroup]="form" (ngSubmit)="saveSettings()">
        @for (group of groups; track group.titleFr) {
          <fieldset><legend>{{ en() ? group.titleEn : group.titleFr }}</legend>
            <div class="website-fields">
              @for (field of group.fields; track field[0]) {
                <label class="form-field" [attr.for]="field[0]"><span>{{ en() ? field[2] : field[1] }}</span>
                  @if (field[0] === 'labPhoto') {
                    <select [id]="field[0]" [formControlName]="field[0]"><option value="">{{ en() ? 'No photograph' : 'Aucune photo' }}</option>
                      @for (photo of photos; track photo) { <option [value]="photo">{{ photo }}</option> }
                    </select>
                  } @else {
                    <input [id]="field[0]" [formControlName]="field[0]" [attr.type]="field[0] === 'email' ? 'email' : 'text'" maxlength="500" autocomplete="off">
                  }
                </label>
              }
            </div>
          </fieldset>
        }
        <button class="primary-button" [disabled]="saving() || form.invalid">{{ en() ? 'Save website settings' : 'Enregistrer le site web' }}</button>
      </form>
      <section class="website-equipment-admin"><h2>{{ en() ? 'Equipment and technology' : 'Équipements et technologies' }}</h2>
        <p class="staff-intro">{{ en() ? 'Edit the public names, descriptions, image and visibility. The Creality model remains unconfirmed.' : 'Modifiez les noms, descriptions, images et visibilité. Le modèle Creality reste à confirmer.' }}</p>
        @for (item of technologies(); track item.id) {
          <article class="equipment-editor">
            <img [src]="photoUrl(item.photo)" width="160" height="145" alt="">
            <form [formGroup]="technologyForm(item)" (ngSubmit)="saveTechnology(item)">
              <h3>{{ item.titleFr }}</h3>
              <div class="website-fields">
                <label class="form-field">Nom (FR)<input formControlName="titleFr" maxlength="120"></label>
                <label class="form-field">Name (EN)<input formControlName="titleEn" maxlength="120"></label>
                <label class="form-field">Description (FR)<textarea formControlName="descriptionFr" maxlength="500"></textarea></label>
                <label class="form-field">Description (EN)<textarea formControlName="descriptionEn" maxlength="500"></textarea></label>
                <label class="form-field">{{ en() ? 'Photograph' : 'Photographie' }}<select formControlName="photo">
                  @for (photo of photos; track photo) { <option [value]="photo">{{ photo }}</option> }
                </select></label>
                <label class="form-field">{{ en() ? 'Order' : 'Ordre' }}<input type="number" formControlName="position" min="1" max="20"></label>
              </div>
              <label class="checkbox-field"><input type="checkbox" formControlName="published">{{ en() ? 'Visible on the website' : 'Visible sur le site' }}</label>
              <button class="secondary-button" [disabled]="saving()">{{ en() ? 'Save equipment' : 'Enregistrer cet équipement' }}</button>
            </form>
          </article>
        }
      </section>
    </section>
  `,
})
export class WebsiteManagement {
  readonly locale = inject(LanguageService);
  private readonly site = inject(WebsiteService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly en = () => this.locale.language() === 'en';
  readonly tabs = () => staffTabs(this.locale.copy());
  readonly groups = groups;
  readonly photos = publicPhotoIds;
  readonly photoUrl = publicPhotoUrl;
  readonly message = signal('');
  readonly error = signal('');
  readonly saving = signal(false);
  readonly technologies = signal<Technology[]>([]);
  readonly form = new FormGroup(Object.fromEntries(keys.map(key => [key, new FormControl('', { nonNullable: true })])) as Record<string, FormControl<string>>);
  private readonly technologyForms = new Map<string, FormGroup>();

  constructor() {
    this.site.load();
    this.site.manageTechnologies().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: rows => {
      this.technologies.set(rows);
      for (const row of rows) this.technologyForms.set(row.id, this.fb.group({
        titleFr: [row.titleFr, Validators.required], titleEn: [row.titleEn, Validators.required],
        descriptionFr: [row.descriptionFr, Validators.required], descriptionEn: [row.descriptionEn, Validators.required],
        photo: [row.photo, Validators.required], position: [row.position], published: [row.published ?? true],
      }));
    }, error: () => this.error.set(this.en() ? 'Equipment could not be loaded.' : 'Impossible de charger les équipements.') });
    this.site.readSettings().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: value => this.form.patchValue(value) });
  }

  technologyForm(item: Technology): FormGroup { return this.technologyForms.get(item.id)!; }
  saveSettings(): void {
    this.saving.set(true); this.error.set(''); this.message.set('');
    this.site.updateSettings(this.form.getRawValue()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: value => { this.site.settings.set(value); this.saving.set(false); this.message.set(this.en() ? 'Website updated.' : 'Site web mis à jour.'); },
      error: () => { this.saving.set(false); this.error.set(this.en() ? 'Could not save settings.' : 'Impossible d’enregistrer les paramètres.'); },
    });
  }
  saveTechnology(item: Technology): void {
    const form = this.technologyForm(item); if (form.invalid) return;
    this.saving.set(true); this.error.set(''); this.message.set('');
    this.site.updateTechnology(item.id, form.getRawValue()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: row => { this.technologies.update(rows => rows.map(value => value.id === row.id ? row : value)); this.site.load(); this.saving.set(false); this.message.set(this.en() ? 'Equipment updated.' : 'Équipement mis à jour.'); },
      error: () => { this.saving.set(false); this.error.set(this.en() ? 'Could not save equipment.' : 'Impossible d’enregistrer cet équipement.'); },
    });
  }
}
