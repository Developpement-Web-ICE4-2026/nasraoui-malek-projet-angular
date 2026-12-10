import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { Auth, UserProfile, homeFor } from '../auth';
import { LanguageService } from '../locale';

/** Accepts only same-site relative return URLs, so a crafted link cannot redirect off-site. */
export function safeReturnUrl(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  return value.startsWith('/connexion') ? null : value;
}

@Component({
  selector: 'sd-sign-in',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="staff-page wrap" aria-labelledby="sign-in-heading">
      <a routerLink="/" class="staff-back">{{ locale.copy().backServices }}</a>
      <div class="staff-login">
        <h1 id="sign-in-heading">{{ registering() ? locale.copy().registerTitle : locale.copy().signInTitle }}</h1>
        <p class="staff-intro">{{ registering() ? locale.copy().registerIntro : locale.copy().signInIntro }}</p>

        @if (notice()) { <p class="form-notice" role="status">{{ notice() }}</p> }

        @if (submitted() && form.invalid) {
          <div #errorSummary class="form-summary" role="alert" tabindex="-1" aria-labelledby="login-errors-heading">
            <h2 id="login-errors-heading">{{ locale.copy().formSummary }}</h2>
            <ul>
              @if (registering() && form.controls.displayName.invalid) {
                <li><a href="#account-name">{{ locale.copy().displayNameInvalid }}</a></li>
              }
              @if (form.controls.email.invalid) {
                <li><a href="#account-email">{{ locale.copy().staffEmailInvalid }}</a></li>
              }
              @if (form.controls.password.invalid) {
                <li><a href="#account-password">{{ locale.copy().staffPasswordInvalid }}</a></li>
              }
            </ul>
          </div>
        }

        @if (loginError()) { <p class="form-error" role="alert">{{ loginError() }}</p> }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (registering()) {
            <div class="form-field">
              <label for="account-name">{{ locale.copy().displayName }}</label>
              <input id="account-name" name="displayName" type="text" autocomplete="name" formControlName="displayName"
                     maxlength="120"
                     [attr.aria-invalid]="submitted() && form.controls.displayName.invalid ? 'true' : null"
                     [attr.aria-describedby]="submitted() && form.controls.displayName.invalid ? 'account-name-error' : null">
              @if (submitted() && form.controls.displayName.invalid) {
                <p id="account-name-error" class="field-error">{{ locale.copy().displayNameInvalid }}</p>
              }
            </div>
          }
          <div class="form-field">
            <label for="account-email">{{ locale.copy().staffEmail }}</label>
            <input id="account-email" name="email" type="email" autocomplete="username"
                   spellcheck="false" formControlName="email"
                   [attr.aria-invalid]="submitted() && form.controls.email.invalid ? 'true' : null"
                   [attr.aria-describedby]="submitted() && form.controls.email.invalid ? 'account-email-error' : null">
            @if (submitted() && form.controls.email.invalid) {
              <p id="account-email-error" class="field-error">{{ locale.copy().staffEmailInvalid }}</p>
            }
          </div>
          <div class="form-field">
            <label for="account-password">{{ locale.copy().staffPassword }}</label>
            <input id="account-password" name="password" type="password"
                   [attr.autocomplete]="registering() ? 'new-password' : 'current-password'"
                   formControlName="password"
                   [attr.aria-invalid]="submitted() && form.controls.password.invalid ? 'true' : null"
                   [attr.aria-describedby]="submitted() && form.controls.password.invalid ? 'account-password-error' : null">
            @if (submitted() && form.controls.password.invalid) {
              <p id="account-password-error" class="field-error">{{ locale.copy().staffPasswordInvalid }}</p>
            }
          </div>
          <div class="form-actions">
            <button class="primary-button" type="submit" [disabled]="loading()">
              @if (registering()) {
                {{ loading() ? locale.copy().registering : locale.copy().registerSubmit }}
              } @else {
                {{ loading() ? locale.copy().staffSigningIn : locale.copy().staffSignIn }}
              }
            </button>
            <button class="text-button" type="button" (click)="toggleMode()">
              {{ registering() ? locale.copy().haveAccount : locale.copy().needAccount }}
            </button>
          </div>
        </form>
        <p class="staff-note">{{ locale.copy().staffLocalNote }} {{ locale.copy().googleNote }}</p>
      </div>
    </section>
  `,
})
export class SignIn {
  readonly locale = inject(LanguageService);
  private readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly registering = signal(false);
  readonly loginError = signal('');
  readonly notice = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    displayName: [{ value: '', disabled: true }, [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]],
  });

  constructor() {
    const notice = this.route.snapshot.queryParamMap.get('notice');
    if (notice === 'logout-error') this.loginError.set(this.locale.copy().staffLogoutError);
    if (notice === 'expired') this.notice.set(this.locale.copy().sessionExpiredNotice);
  }

  toggleMode(): void {
    this.registering.update(value => !value);
    this.submitted.set(false);
    this.loginError.set('');
    const name = this.form.controls.displayName;
    if (this.registering()) name.enable();
    else name.disable();
  }

  submit(): void {
    this.submitted.set(true);
    this.loginError.set('');
    if (this.form.invalid) {
      this.errorSummary()?.nativeElement.focus();
      return;
    }

    this.loading.set(true);
    const { displayName, email, password } = this.form.getRawValue();
    const request: Observable<UserProfile> = this.registering()
      ? this.auth.register(displayName, email, password)
      : this.auth.login(email, password);
    request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: user => {
        const destination = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')) ?? homeFor(user.role);
        void this.router.navigateByUrl(destination);
      },
      error: error => this.loginError.set(this.describe(error)),
    });
  }

  private describe(error: unknown): string {
    const copy = this.locale.copy();
    if (!(error instanceof HttpErrorResponse)) return copy.staffCredentialsError;
    switch (error.status) {
      case 503: return copy.staffConfigError;
      case 404: return copy.staffLocalOnly;
      case 409: return copy.emailTaken;
      case 429: return copy.tooManyAttempts;
      default: return copy.staffCredentialsError;
    }
  }
}
