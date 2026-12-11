import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../auth';
import { CatalogService, ManagedCatalogEntry, servicePhotos, servicePhotoUrl } from '../catalog';
import { LanguageService } from '../locale';
import { StaffTabs, staffTabs } from '../staff-tabs';

export function serviceSlugValidator(control: AbstractControl<string>): ValidationErrors | null {
  const slug = control.value;
  if (!slug) return null;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? null : { serviceSlug: true };
}

@Component({
  selector: 'sd-service-management',
  standalone: true,
  imports: [ReactiveFormsModule, StaffTabs],
  template: `
    <section class="staff-page wrap" aria-labelledby="services-admin-heading">
      <sd-staff-tabs [tabs]="tabs()" current="/admin/services" [label]="locale.copy().staffNavLabel" />
      <div class="staff-heading">
        <div>
          <h1 id="services-admin-heading">{{ locale.copy().adminTitle }}</h1>
          <p class="staff-intro">{{ locale.copy().adminIntro }}</p>
        </div>
        <button class="secondary-button" type="button" (click)="logOut()">{{ locale.copy().staffSignOut }}</button>
      </div>

      @if (notice()) { <p class="form-notice" role="status" aria-live="polite">{{ notice() }}</p> }
      @if (loadError()) {
        <p class="form-error" role="alert">{{ loadError() }}</p>
        <button class="secondary-button" type="button" (click)="load()">{{ locale.copy().retry }}</button>
      }

      <div class="staff-workspace">
        <section class="service-inventory" aria-labelledby="inventory-heading">
          <div class="inventory-heading">
            <h2 id="inventory-heading">{{ locale.copy().adminInventory }}</h2>
            <button class="secondary-button" type="button" (click)="startNew()">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
              {{ locale.copy().adminNew }}
            </button>
          </div>
          @if (loading()) {
            <p role="status">{{ locale.copy().loading }}</p>
          } @else if (!loadError()) {
            @for (service of services(); track service.slug) {
              <article class="service-admin-row">
                @if (service.coverPhoto) { <img class="service-admin-thumb" [src]="photoUrl(service.coverPhoto)" alt="" width="92" height="74" loading="lazy"> }
                <div class="service-admin-copy">
                  <h3>{{ service.titleFr }}</h3>
                  <p>{{ service.titleEn }}</p>
                  <p class="service-slug">{{ service.slug }}</p>
                  <span class="service-state" [class.unpublished]="!service.active">
                    {{ service.active ? locale.copy().servicePublished : locale.copy().serviceUnpublished }}
                  </span>
                </div>
                <div class="service-admin-actions">
                  <button class="text-button" type="button" (click)="edit(service)">
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m16 4 4 4-11 11-5 1 1-5L16 4Z" /></svg>
                    {{ locale.copy().adminEdit }}
                  </button>
                  @if (archiveCandidate() === service.slug) {
                    <button class="danger-button" type="button" (click)="archive(service)">
                      {{ locale.copy().adminConfirmArchive }}
                    </button>
                    <button class="text-button" type="button" (click)="archiveCandidate.set(null)">
                      {{ locale.copy().adminCancel }}
                    </button>
                  } @else if (service.active) {
                    <button class="text-button" type="button" (click)="archiveCandidate.set(service.slug)">
                      {{ locale.copy().adminArchive }}
                    </button>
                  }
                </div>
              </article>
            } @empty {
              <p>{{ locale.copy().adminEmpty }}</p>
            }
          }
        </section>

        <section class="service-editor" aria-labelledby="editor-heading">
          <h2 id="editor-heading">
            {{ selectedSlug() ? locale.copy().adminEditTitle : locale.copy().adminCreateTitle }}
          </h2>
          @if (submitted() && form.invalid) {
            <div #errorSummary class="form-summary" role="alert" tabindex="-1"
                 aria-labelledby="service-errors-heading">
              <h3 id="service-errors-heading">{{ locale.copy().formSummary }}</h3>
              <ul>
                @if (form.controls.slug.invalid) {
                  <li><a href="#service-slug">{{ locale.copy().serviceSlugError }}</a></li>
                }
                @if (form.controls.titleFr.invalid) {
                  <li><a href="#service-title-fr">{{ locale.copy().serviceTitleError }}</a></li>
                }
                @if (form.controls.titleEn.invalid) {
                  <li><a href="#service-title-en">{{ locale.copy().serviceTitleError }}</a></li>
                }
              </ul>
            </div>
          }
          @if (formError()) { <p class="form-error" role="alert">{{ formError() }}</p> }

          <form [formGroup]="form" (ngSubmit)="save()" novalidate>
            <div class="form-field">
              <label for="service-slug">{{ locale.copy().serviceSlug }}</label>
              <input id="service-slug" name="slug" type="text" autocomplete="off"
                     spellcheck="false" formControlName="slug" maxlength="100"
                     [attr.aria-describedby]="submitted() && form.controls.slug.invalid
                       ? 'service-slug-hint service-slug-error' : 'service-slug-hint'"
                     [attr.aria-invalid]="submitted() && form.controls.slug.invalid ? 'true' : null">
              <p id="service-slug-hint" class="field-hint">{{ locale.copy().serviceSlugHint }}</p>
              @if (submitted() && form.controls.slug.invalid) {
                <p id="service-slug-error" class="field-error">{{ locale.copy().serviceSlugError }}</p>
              }
            </div>
            <div class="form-field">
              <label for="service-title-fr">{{ locale.copy().serviceTitleFr }}</label>
              <input id="service-title-fr" name="titleFr" type="text" autocomplete="off"
                     formControlName="titleFr" maxlength="120"
                     [attr.aria-invalid]="submitted() && form.controls.titleFr.invalid ? 'true' : null"
                     [attr.aria-describedby]="submitted() && form.controls.titleFr.invalid ? 'service-title-fr-error' : null">
              @if (submitted() && form.controls.titleFr.invalid) {
                <p id="service-title-fr-error" class="field-error">{{ locale.copy().serviceTitleError }}</p>
              }
            </div>
            <div class="form-field">
              <label for="service-title-en">{{ locale.copy().serviceTitleEn }}</label>
              <input id="service-title-en" name="titleEn" type="text" autocomplete="off"
                     formControlName="titleEn" maxlength="120"
                     [attr.aria-invalid]="submitted() && form.controls.titleEn.invalid ? 'true' : null"
                     [attr.aria-describedby]="submitted() && form.controls.titleEn.invalid ? 'service-title-en-error' : null">
              @if (submitted() && form.controls.titleEn.invalid) {
                <p id="service-title-en-error" class="field-error">{{ locale.copy().serviceTitleError }}</p>
              }
            </div>
            <label class="checkbox-field" for="service-active">
              <input id="service-active" name="active" type="checkbox" formControlName="active">
              <span>{{ locale.copy().servicePublish }}</span>
            </label>
            <div class="service-photo-editor">
              <h3>{{ locale.language() === 'fr' ? 'Images de la prestation' : 'Service imagery' }}</h3>
              <p class="field-hint">{{ locale.language() === 'fr' ? 'Photographies illustratives issues de la bibliothèque de démonstration. Les modèles présentés ne sont pas confirmés pour le laboratoire.' : 'Illustrative photos from the demo library. The equipment models shown are not confirmed for the laboratory.' }}</p>
              <label for="service-cover">{{ locale.language() === 'fr' ? 'Photo de couverture' : 'Cover photo' }}</label>
              <select id="service-cover" formControlName="coverPhoto">
                <option value="">{{ locale.language() === 'fr' ? 'Sans photo' : 'No photo' }}</option>
                @for (photo of photoOptions; track photo.id) { <option [value]="photo.id">{{ locale.language() === 'fr' ? photo.fr : photo.en }}</option> }
              </select>
              <fieldset><legend>{{ locale.language() === 'fr' ? 'Galerie (plusieurs photos)' : 'Gallery (multiple photos)' }}</legend>
                <div class="service-photo-grid">@for (photo of photoOptions; track photo.id) {
                  <label class="service-photo-choice"><input type="checkbox" [checked]="form.controls.galleryPhotos.value.includes(photo.id)" (change)="togglePhoto(photo.id, $any($event.target).checked)">
                    <img [src]="photoUrl(photo.id)" alt="" width="160" height="128" loading="lazy">
                    <span>{{ locale.language() === 'fr' ? photo.fr : photo.en }}</span>
                  </label>
                }</div>
              </fieldset>
            </div>
            <div class="form-actions">
              <button class="primary-button" type="submit" [disabled]="saving()">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h12l3 3v13H4V4h1Zm3 0v6h8V4M8 20v-7h8v7" /></svg>
                {{ saving()
                  ? locale.copy().adminSaving
                  : selectedSlug() ? locale.copy().adminSaveChanges : locale.copy().adminCreate }}
              </button>
              @if (selectedSlug()) {
                <button class="secondary-button" type="button" (click)="startNew()">
                  {{ locale.copy().adminCancel }}
                </button>
              }
            </div>
          </form>
        </section>
      </div>
    </section>
  `,
})
export class ServiceManagement {
  readonly locale = inject(LanguageService);
  readonly photoOptions = servicePhotos;
  readonly photoUrl = servicePhotoUrl;
  readonly tabs = computed(() => staffTabs(this.locale.copy()));
  private readonly catalog = inject(CatalogService);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');

  readonly services = signal<ManagedCatalogEntry[]>([]);
  readonly selectedSlug = signal<string | null>(null);
  readonly archiveCandidate = signal<string | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly loadError = signal('');
  readonly formError = signal('');
  readonly notice = signal('');
  readonly form = this.formBuilder.nonNullable.group({
    slug: ['', [Validators.required, Validators.maxLength(100), serviceSlugValidator]],
    titleFr: ['', [Validators.required, Validators.maxLength(120)]],
    titleEn: ['', [Validators.required, Validators.maxLength(120)]],
    active: [true],
    coverPhoto: [''],
    galleryPhotos: this.formBuilder.nonNullable.control<string[]>([]),
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.catalog.listForStaff().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: services => this.services.set(services),
      error: error => {
        this.loadError.set(error instanceof HttpErrorResponse && error.status === 401
          ? this.locale.copy().adminSessionExpired
          : this.locale.copy().serviceLoadError);
      },
    });
  }

  startNew(): void {
    this.selectedSlug.set(null);
    this.archiveCandidate.set(null);
    this.submitted.set(false);
    this.formError.set('');
    this.notice.set('');
    this.form.enable();
    this.form.reset({ slug: '', titleFr: '', titleEn: '', active: true, coverPhoto: '', galleryPhotos: [] });
  }

  edit(service: ManagedCatalogEntry): void {
    this.selectedSlug.set(service.slug);
    this.archiveCandidate.set(null);
    this.submitted.set(false);
    this.formError.set('');
    this.notice.set('');
    this.form.enable();
    this.form.reset({
      slug: service.slug,
      titleFr: service.titleFr,
      titleEn: service.titleEn,
      active: service.active,
      coverPhoto: service.coverPhoto ?? '',
      galleryPhotos: service.galleryPhotos ?? [],
    });
    this.form.controls.slug.disable();
  }

  save(): void {
    this.submitted.set(true);
    this.formError.set('');
    if (this.form.invalid) {
      this.errorSummary()?.nativeElement.focus();
      return;
    }

    const values = this.form.getRawValue();
    const photoValues = { coverPhoto: values.coverPhoto || null, galleryPhotos: values.galleryPhotos };
    const slug = this.selectedSlug();
    const request = slug
      ? this.catalog.update(slug, { titleFr: values.titleFr, titleEn: values.titleEn, active: values.active, ...photoValues })
      : this.catalog.create({ ...values, ...photoValues });

    this.saving.set(true);
    request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.saving.set(false)),
    ).subscribe({
      next: service => {
        this.edit(service);
        this.notice.set(slug ? this.locale.copy().serviceUpdated : this.locale.copy().serviceCreated);
        this.load();
      },
      error: error => {
        if (error instanceof HttpErrorResponse && error.status === 409) {
          this.form.controls.slug.setErrors({ duplicate: true });
          this.form.controls.slug.markAsTouched();
        }
        this.formError.set(error instanceof HttpErrorResponse && error.status === 401
          ? this.locale.copy().adminSessionExpired
          : error instanceof HttpErrorResponse && error.status === 409
            ? this.locale.copy().serviceSlugConflict
            : this.locale.copy().serviceSaveError);
      },
    });
  }

  togglePhoto(id: string, checked: boolean): void {
    const current = this.form.controls.galleryPhotos.value;
    this.form.controls.galleryPhotos.setValue(checked ? [...current, id] : current.filter(photo => photo !== id));
  }

  archive(service: ManagedCatalogEntry): void {
    this.archiveCandidate.set(null);
    this.formError.set('');
    this.catalog.archive(service.slug).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: () => {
        if (this.selectedSlug() === service.slug) this.startNew();
        this.notice.set(this.locale.copy().serviceArchived);
        this.load();
      },
      error: error => this.formError.set(error instanceof HttpErrorResponse && error.status === 401
        ? this.locale.copy().adminSessionExpired
        : this.locale.copy().serviceArchiveError),
    });
  }

  logOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/connexion'),
      error: () => {
        this.auth.clearSession();
        void this.router.navigate(['/connexion'], { queryParams: { notice: 'logout-error' } });
      },
    });
  }
}
