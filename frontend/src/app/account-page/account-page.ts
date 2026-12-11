import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AccountService, RoleLabelPipe, tunisianPhoneValidator, tunisianPostalCodeValidator } from '../account';
import { Auth } from '../auth';
import { LanguageService } from '../locale';
import { CaseSubmission } from '../case-submission/case-submission';

@Component({
  selector: 'sd-account-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RoleLabelPipe, CaseSubmission],
  template: `
    @if (auth.user(); as user) {
      <section class="staff-page wrap" aria-labelledby="account-heading">
        <div class="staff-heading">
          <div>
            <h1 id="account-heading">{{ locale.copy().accountTitle }}</h1>
            <p class="staff-intro">{{ locale.copy().accountIntro }}</p>
          </div>
          <button class="secondary-button" type="button" (click)="logOut()">{{ locale.copy().staffSignOut }}</button>
        </div>

        @if (notice()) { <p class="form-notice" role="status" aria-live="polite">{{ notice() }}</p> }
        @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }

        <div class="staff-workspace account-workspace">
          <section class="service-inventory" aria-labelledby="profile-heading">
            <h2 id="profile-heading">{{ locale.copy().profileHeading }}</h2>
            <dl class="account-facts">
              <dt>{{ locale.copy().staffEmail }}</dt><dd>{{ user.email }}</dd>
              <dt>{{ locale.copy().roleLabel }}</dt>
              <dd><span class="role-badge" [attr.data-role]="user.role">{{ user.role | roleLabel:locale.language() }}</span></dd>
            </dl>
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" novalidate>
              <div class="form-field">
                <label for="profile-name">{{ locale.copy().displayName }}</label>
                <input id="profile-name" type="text" autocomplete="name" formControlName="displayName" maxlength="120"
                       [attr.aria-invalid]="profileForm.controls.displayName.invalid && profileForm.controls.displayName.touched ? 'true' : null">
                @if (profileForm.controls.displayName.invalid && profileForm.controls.displayName.touched) {
                  <p class="field-error">{{ locale.copy().displayNameInvalid }}</p>
                }
              </div>
              <div class="form-field">
                <label for="profile-locale">{{ locale.copy().preferredLanguage }}</label>
                <select id="profile-locale" formControlName="locale">
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </div>
              <button class="secondary-button" type="submit" [disabled]="savingProfile()">{{ locale.copy().saveProfile }}</button>
            </form>

            @if (user.role === 'USER' || user.role === 'CLIENT') {
              <a class="text-button booking-link" routerLink="/rendez-vous">{{ locale.copy().bookingLink }}</a>
            }
            @if (user.role === 'STAFF' || user.role === 'ADMIN') {
              <p class="staff-note">{{ locale.copy().staffAccountNote }}</p>
              <a class="text-button" routerLink="/admin/services">{{ locale.copy().openWorkspace }}</a>
            } @else {
              <section class="verification" aria-labelledby="verification-heading">
                <h2 id="verification-heading">{{ locale.copy().verificationHeading }}</h2>
                <p class="verification-state" [attr.data-state]="user.verification">{{ verificationText(user.verification) }}</p>
                @if (user.role === 'USER' && (user.verification === 'NONE' || user.verification === 'REJECTED')) {
                  <button class="primary-button" type="button" (click)="requestVerification()"
                          [disabled]="requesting() || !hasClinic()">
                    {{ locale.copy().requestVerification }}
                  </button>
                  @if (!hasClinic()) { <p class="field-hint">{{ locale.copy().verificationNeedsClinic }}</p> }
                }
              </section>
            }
          </section>

          @if (user.role === 'USER' || user.role === 'CLIENT') {
            <section class="service-editor" aria-labelledby="clinic-heading">
              <h2 id="clinic-heading">{{ locale.copy().clinicHeading }}</h2>
              <p class="field-hint">{{ locale.copy().clinicIntro }}</p>
              @if (clinicLoading()) {
                <p role="status">{{ locale.copy().loading }}</p>
              } @else {
                <form [formGroup]="clinicForm" (ngSubmit)="saveClinic()" novalidate>
                  @for (field of clinicFields; track field.name) {
                    <div class="form-field">
                      <label [for]="'clinic-' + field.name">{{ locale.copy()[field.label] }}</label>
                      <input [id]="'clinic-' + field.name" type="text" [attr.autocomplete]="field.autocomplete"
                             [formControlName]="field.name" [attr.maxlength]="field.max"
                             [attr.inputmode]="field.inputmode"
                             [attr.aria-invalid]="showError(field.name) ? 'true' : null"
                             [attr.aria-describedby]="describedBy(field.name, field.hint)">
                      @if (field.hint) { <p [id]="'clinic-' + field.name + '-hint'" class="field-hint">{{ locale.copy()[field.hint] }}</p> }
                      @if (showError(field.name)) {
                        <p [id]="'clinic-' + field.name + '-error'" class="field-error">{{ locale.copy()[field.error] }}</p>
                      }
                    </div>
                  }
                  <button class="primary-button" type="submit" [disabled]="savingClinic()">
                    {{ savingClinic() ? locale.copy().adminSaving : locale.copy().saveClinic }}
                  </button>
                </form>
              }
            </section>
          }
        </div>
        @if (user.role === 'CLIENT' && clinicId()) {
          <p><a class="text-button" routerLink="/dossiers">{{ locale.language() === 'en' ? 'Track my cases' : 'Suivre mes dossiers' }}</a></p>
          <sd-case-submission [clinicId]="clinicId()" [clinicName]="clinicName()" />
        }
      </section>
    }
  `,
})
export class AccountPage {
  readonly locale = inject(LanguageService);
  readonly auth = inject(Auth);
  private readonly account = inject(AccountService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);

  readonly notice = signal('');
  readonly error = signal('');
  readonly hasClinic = signal(false);
  readonly clinicId = signal('');
  readonly clinicName = signal('');
  readonly clinicLoading = signal(false);
  readonly savingClinic = signal(false);
  readonly savingProfile = signal(false);
  readonly requesting = signal(false);
  readonly clinicSubmitted = signal(false);

  readonly clinicFields = [
    { name: 'name', label: 'clinicName', error: 'clinicNameInvalid', max: 120, autocomplete: 'organization', hint: null, inputmode: null },
    { name: 'addressLine', label: 'clinicAddress', error: 'clinicAddressInvalid', max: 200, autocomplete: 'street-address', hint: null, inputmode: null },
    { name: 'city', label: 'clinicCity', error: 'clinicCityInvalid', max: 80, autocomplete: 'address-level2', hint: null, inputmode: null },
    { name: 'postalCode', label: 'clinicPostalCode', error: 'clinicPostalInvalid', max: 4, autocomplete: 'postal-code', hint: null, inputmode: 'numeric' },
    { name: 'phone', label: 'clinicPhone', error: 'clinicPhoneInvalid', max: 20, autocomplete: 'tel', hint: 'clinicPhoneHint', inputmode: 'tel' },
  ] as const;

  readonly profileForm = this.formBuilder.nonNullable.group({
    displayName: [this.auth.user()?.displayName ?? '', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    locale: [this.auth.user()?.locale ?? this.locale.language()],
  });

  readonly clinicForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    addressLine: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    postalCode: ['', [Validators.required, tunisianPostalCodeValidator]],
    phone: ['', [Validators.required, tunisianPhoneValidator]],
  });

  constructor() {
    if (this.auth.hasRole('USER', 'CLIENT')) this.loadClinic();
  }

  showError(name: keyof typeof this.clinicForm.controls): boolean {
    const control = this.clinicForm.controls[name];
    return control.invalid && (control.touched || this.clinicSubmitted());
  }

  describedBy(name: keyof typeof this.clinicForm.controls, hint: string | null): string | null {
    const ids = [hint ? `clinic-${name}-hint` : '', this.showError(name) ? `clinic-${name}-error` : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  verificationText(state: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'): string {
    return this.locale.copy()[`verification${state}`];
  }

  loadClinic(): void {
    this.clinicLoading.set(true);
    this.account.clinic().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.clinicLoading.set(false)),
    ).subscribe({
      next: clinic => {
        const { id: _id, ...values } = clinic;
        this.clinicForm.reset(values);
        this.hasClinic.set(true);
        this.clinicId.set(clinic.id);
        this.clinicName.set(clinic.name);
      },
      error: error => {
        if (!(error instanceof HttpErrorResponse && error.status === 404)) this.error.set(this.locale.copy().clinicLoadError);
      },
    });
  }

  saveProfile(): void {
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid) return;
    this.clearMessages();
    this.savingProfile.set(true);
    const values = this.profileForm.getRawValue();
    this.account.updateProfile(values).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.savingProfile.set(false)),
    ).subscribe({
      next: user => {
        this.auth.updateUser(user);
        this.locale.select(user.locale);
        this.notice.set(this.locale.copy().profileSaved);
      },
      error: () => this.error.set(this.locale.copy().saveError),
    });
  }

  saveClinic(): void {
    this.clinicSubmitted.set(true);
    this.clearMessages();
    if (this.clinicForm.invalid) {
      this.clinicForm.markAllAsTouched();
      return;
    }
    this.savingClinic.set(true);
    this.account.saveClinic(this.clinicForm.getRawValue()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.savingClinic.set(false)),
    ).subscribe({
      next: clinic => {
        const { id: _id, ...values } = clinic;
        this.clinicForm.reset(values);
        this.clinicSubmitted.set(false);
        this.hasClinic.set(true);
        this.clinicId.set(clinic.id);
        this.clinicName.set(clinic.name);
        this.notice.set(this.locale.copy().clinicSaved);
      },
      error: () => this.error.set(this.locale.copy().saveError),
    });
  }

  requestVerification(): void {
    this.clearMessages();
    this.requesting.set(true);
    this.account.requestVerification().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.requesting.set(false)),
    ).subscribe({
      next: user => {
        this.auth.updateUser(user);
        this.notice.set(this.locale.copy().verificationRequested);
      },
      error: error => this.error.set(error instanceof HttpErrorResponse && error.status === 409
        ? this.locale.copy().verificationNeedsClinic
        : this.locale.copy().saveError),
    });
  }

  logOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/connexion'),
      error: () => void this.router.navigate(['/connexion'], { queryParams: { notice: 'logout-error' } }),
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }
}
