import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth';
import { finalize, forkJoin } from 'rxjs';
import { AppointmentCard, appointmentCardCopy } from '../appointment-card/appointment-card';
import { Appointment, BookingService, LabDatePipe, Slot, labDateParts } from '../booking';
import { LanguageService } from '../locale';

interface SlotDay {
  key: string;
  first: string;
  slots: Slot[];
}

/** Dentist booking page: free slots grouped by Tunis day, a reactive request form and own appointments. */
@Component({
  selector: 'sd-booking-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LabDatePipe, AppointmentCard],
  template: `
    <section class="staff-page wrap" aria-labelledby="booking-heading">
      <a class="staff-back" routerLink="/compte">← {{ locale.copy().accountTitle }}</a>
      <div class="staff-heading">
        <div>
          <h1 id="booking-heading">{{ locale.copy().bookingTitle }}</h1>
          <p class="staff-intro">{{ locale.copy().bookingIntro }} {{ locale.copy().labTimeNote }}</p>
        </div>
        <button class="secondary-button" type="button" (click)="logOut()">{{ locale.copy().staffSignOut }}</button>
      </div>

      @if (notice()) { <p class="form-notice" role="status" aria-live="polite">{{ notice() }}</p> }
      @if (error()) {
        <p class="form-error" role="alert">{{ error() }}</p>
        <button class="secondary-button" type="button" (click)="load()">{{ locale.copy().retry }}</button>
      }

      <div class="staff-workspace">
        <section class="service-inventory" aria-labelledby="mine-heading">
          <h2 id="mine-heading" class="section-title">{{ locale.copy().myAppointments }}</h2>
          @if (loading()) {
            <p role="status">{{ locale.copy().loading }}</p>
          } @else {
            @for (appointment of appointments(); track appointment.id) {
              <sd-appointment-card [appointment]="appointment" [language]="locale.language()" [copy]="cardCopy()"
                                   [busy]="busyId() === appointment.id" (cancel)="cancel(appointment)" />
            } @empty {
              <p>{{ locale.copy().myAppointmentsEmpty }}</p>
            }
          }
        </section>

        <section class="service-editor" aria-labelledby="slots-heading">
          <h2 id="slots-heading">{{ locale.copy().slotsHeading }}</h2>
          @if (!loading() && !days().length) {
            <p>{{ locale.copy().slotsEmpty }}</p>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              @for (day of days(); track day.key) {
                <fieldset class="slot-day">
                  <legend>{{ day.first | labDate:locale.language():'date' }}</legend>
                  <div class="slot-options">
                    @for (slot of day.slots; track slot.id) {
                      <label class="slot-option">
                        <input type="radio" formControlName="slotId" [value]="slot.id" name="slotId">
                        <span>{{ slot.startAt | labDate:locale.language():'time' }} – {{ slot.endAt | labDate:locale.language():'time' }}</span>
                      </label>
                    }
                  </div>
                </fieldset>
              }
              @if (showError('slotId')) { <p class="field-error" id="slot-error">{{ locale.copy().slotRequired }}</p> }
              <div class="form-field">
                <label for="booking-reason">{{ locale.copy().reasonLabel }}</label>
                <textarea id="booking-reason" formControlName="reason" rows="4" maxlength="1000"
                          aria-describedby="booking-reason-hint"
                          [attr.aria-invalid]="showError('reason') ? 'true' : null"></textarea>
                <p id="booking-reason-hint" class="field-hint">{{ locale.copy().reasonHint }}</p>
                @if (showError('reason')) { <p class="field-error">{{ locale.copy().reasonInvalid }}</p> }
              </div>
              <button class="primary-button" type="submit" [disabled]="sending()">
                {{ sending() ? locale.copy().requestSending : locale.copy().requestSubmit }}
              </button>
            </form>
          }
        </section>
      </div>
    </section>
  `,
})
export class BookingPage {
  readonly locale = inject(LanguageService);
  private readonly booking = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly slots = signal<Slot[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(false);
  readonly sending = signal(false);
  readonly submitted = signal(false);
  readonly busyId = signal<string | null>(null);
  readonly notice = signal('');
  readonly error = signal('');
  readonly cardCopy = computed(() => appointmentCardCopy(this.locale.copy()));

  /** Free slots grouped by their Tunis calendar day (not the browser's). */
  readonly days = computed<SlotDay[]>(() => {
    const groups = new Map<string, SlotDay>();
    for (const slot of this.slots()) {
      const key = labDateParts(slot.startAt).date;
      const day = groups.get(key) ?? { key, first: slot.startAt, slots: [] };
      day.slots.push(slot);
      groups.set(key, day);
    }
    return [...groups.values()];
  });

  readonly form = this.formBuilder.nonNullable.group({
    slotId: ['', [Validators.required, (control: AbstractControl<string>) => this.slotStillOffered(control)]],
    reason: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({ slots: this.booking.freeSlots(), mine: this.booking.mine() }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: ({ slots, mine }) => {
        this.slots.set(slots);
        this.appointments.set(mine);
        this.form.controls.slotId.updateValueAndValidity();
      },
      error: () => this.error.set(this.locale.copy().bookingLoadError),
    });
  }

  showError(name: 'slotId' | 'reason'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.notice.set('');
    this.error.set('');
    this.sending.set(true);
    const { slotId, reason } = this.form.getRawValue();
    this.booking.request(slotId, reason).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.sending.set(false)),
    ).subscribe({
      next: () => {
        this.form.reset();
        this.submitted.set(false);
        this.notice.set(this.locale.copy().requestSent);
        this.load();
      },
      error: (error: unknown) => {
        this.error.set(error instanceof HttpErrorResponse && error.status === 409
          ? this.locale.copy().requestConflict : this.locale.copy().saveError);
        this.load();
      },
    });
  }

  cancel(appointment: Appointment): void {
    this.notice.set('');
    this.error.set('');
    this.busyId.set(appointment.id);
    this.booking.cancel(appointment.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busyId.set(null)),
    ).subscribe({
      next: () => {
        this.notice.set(this.locale.copy().canceledNotice);
        this.load();
      },
      error: () => {
        this.error.set(this.locale.copy().saveError);
        this.load();
      },
    });
  }

  logOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/connexion'),
      error: () => void this.router.navigate(['/connexion'], { queryParams: { notice: 'logout-error' } }),
    });
  }

  /** Validator bound to the latest list: a slot taken meanwhile disappears and invalidates the choice. */
  private slotStillOffered(control: AbstractControl<string>): ValidationErrors | null {
    if (!control.value) return null;
    return this.slots().some(slot => slot.id === control.value) ? null : { required: true };
  }
}
