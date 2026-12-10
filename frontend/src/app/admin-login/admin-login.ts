import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../auth';
import { LanguageService } from '../locale';

@Component({
  selector: 'sd-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="staff-page wrap" aria-labelledby="staff-login-heading">
      <a routerLink="/" class="staff-back">{{ locale.copy().backServices }}</a>
      <div class="staff-login">
        <h1 id="staff-login-heading">{{ locale.copy().staffLoginTitle }}</h1>
        <p class="staff-intro">{{ locale.copy().staffLoginIntro }}</p>

        @if (submitted() && form.invalid) {
          <div #errorSummary class="form-summary" role="alert" tabindex="-1"
               aria-labelledby="login-errors-heading">
            <h2 id="login-errors-heading">{{ locale.copy().formSummary }}</h2>
            <ul>
              @if (form.controls.email.invalid) {
                <li><a href="#staff-email">{{ locale.copy().staffEmailInvalid }}</a></li>
              }
              @if (form.controls.password.invalid) {
                <li><a href="#staff-password">{{ locale.copy().staffPasswordInvalid }}</a></li>
              }
            </ul>
          </div>
        }

        @if (loginError()) { <p class="form-error" role="alert">{{ loginError() }}</p> }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-field">
            <label for="staff-email">{{ locale.copy().staffEmail }}</label>
            <input id="staff-email" name="email" type="email" autocomplete="username"
                   spellcheck="false" formControlName="email"
                   [attr.aria-invalid]="submitted() && form.controls.email.invalid ? 'true' : null"
                   [attr.aria-describedby]="submitted() && form.controls.email.invalid ? 'staff-email-error' : null">
            @if (submitted() && form.controls.email.invalid) {
              <p id="staff-email-error" class="field-error">{{ locale.copy().staffEmailInvalid }}</p>
            }
          </div>
          <div class="form-field">
            <label for="staff-password">{{ locale.copy().staffPassword }}</label>
            <input id="staff-password" name="password" type="password" autocomplete="current-password"
                   formControlName="password"
                   [attr.aria-invalid]="submitted() && form.controls.password.invalid ? 'true' : null"
                   [attr.aria-describedby]="submitted() && form.controls.password.invalid ? 'staff-password-error' : null">
            @if (submitted() && form.controls.password.invalid) {
              <p id="staff-password-error" class="field-error">{{ locale.copy().staffPasswordInvalid }}</p>
            }
          </div>
          <button class="primary-button" type="submit" [disabled]="loading()">
            {{ loading() ? locale.copy().staffSigningIn : locale.copy().staffSignIn }}
          </button>
        </form>
        <p class="staff-note">{{ locale.copy().staffLocalNote }}</p>
      </div>
    </section>
  `,
})
export class AdminLogin {
  readonly locale = inject(LanguageService);
  private readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly loginError = signal('');
  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]],
  });

  constructor() {
    if (this.route.snapshot.queryParamMap.get('notice') === 'logout-error') {
      this.loginError.set(this.locale.copy().staffLogoutError);
    }
  }

  submit(): void {
    this.submitted.set(true);
    this.loginError.set('');
    if (this.form.invalid) {
      this.errorSummary()?.nativeElement.focus();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination = returnUrl === '/admin/services' ? returnUrl : '/admin/services';
        void this.router.navigateByUrl(destination);
      },
      error: error => {
        this.loginError.set(error instanceof HttpErrorResponse && error.status === 503
          ? this.locale.copy().staffConfigError
          : error instanceof HttpErrorResponse && error.status === 404
            ? this.locale.copy().staffLocalOnly
            : this.locale.copy().staffCredentialsError);
      },
    });
  }
}
