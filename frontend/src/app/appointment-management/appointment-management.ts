import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, finalize, forkJoin } from 'rxjs';
import { AppointmentCard, DecisionEvent, appointmentCardCopy } from '../appointment-card/appointment-card';
import {
  Appointment, BookingService, LabDatePipe, ManagedSlot, OutboxRow, futureLabSlotValidator, labDateParts, labTimeToDate,
} from '../booking';
import { Router } from '@angular/router';
import { Auth } from '../auth';
import { LanguageService } from '../locale';
import { StaffTabs, staffTabs } from '../staff-tabs';

@Component({
  selector: 'sd-appointment-management',
  standalone: true,
  imports: [ReactiveFormsModule, LabDatePipe, AppointmentCard, StaffTabs],
  template: `
    <section class="staff-page wrap" aria-labelledby="appointments-heading">
      <sd-staff-tabs [tabs]="tabs()" current="/admin/rendez-vous" [label]="locale.copy().staffNavLabel" />
      <div class="staff-heading">
        <div>
          <h1 id="appointments-heading">{{ locale.copy().appointmentsTitle }}</h1>
          <p class="staff-intro">{{ locale.copy().appointmentsIntro }} {{ locale.copy().labTimeNote }}</p>
        </div>
        <button class="secondary-button" type="button" (click)="logOut()">{{ locale.copy().staffSignOut }}</button>
      </div>

      @if (notice()) { <p class="form-notice" role="status" aria-live="polite">{{ notice() }}</p> }
      @if (error()) {
        <p class="form-error" role="alert">{{ error() }}</p>
        <button class="secondary-button" type="button" (click)="load()">{{ locale.copy().retry }}</button>
      }

      <div class="staff-workspace">
        <section class="service-inventory" aria-labelledby="requests-heading">
          <h2 id="requests-heading" class="section-title">{{ locale.copy().requestsHeading }}</h2>
          @if (loading()) {
            <p role="status">{{ locale.copy().loading }}</p>
          } @else {
            @for (appointment of appointments(); track appointment.id) {
              <sd-appointment-card [appointment]="appointment" [language]="locale.language()" [copy]="cardCopy()"
                                   mode="staff" [freeSlots]="freeSlots()" [busy]="busyId() === appointment.id"
                                   (decision)="decide(appointment, $event)" (cancel)="cancel(appointment)" />
            } @empty {
              <p>{{ locale.copy().requestsEmpty }}</p>
            }
          }
        </section>

        <div class="staff-column">
          <section class="service-editor" aria-labelledby="slot-form-heading">
            <h2 id="slot-form-heading">{{ editing() ? locale.copy().slotFormEdit : locale.copy().slotFormCreate }}</h2>
            <form [formGroup]="slotForm" (ngSubmit)="saveSlot()" novalidate>
              <div class="slot-fields">
                <div class="form-field">
                  <label for="slot-date">{{ locale.copy().slotDate }}</label>
                  <input id="slot-date" type="date" formControlName="date" [attr.aria-invalid]="fieldError('date') ? 'true' : null">
                  @if (fieldError('date')) { <p class="field-error">{{ locale.copy().slotDateInvalid }}</p> }
                </div>
                <div class="form-field">
                  <label for="slot-time">{{ locale.copy().slotTime }}</label>
                  <input id="slot-time" type="time" step="300" formControlName="time" [attr.aria-invalid]="fieldError('time') ? 'true' : null">
                  @if (fieldError('time')) { <p class="field-error">{{ locale.copy().slotTimeInvalid }}</p> }
                </div>
                <div class="form-field">
                  <label for="slot-duration">{{ locale.copy().slotDuration }}</label>
                  <select id="slot-duration" formControlName="duration">
                    @for (minutes of durations; track minutes) {
                      <option [ngValue]="minutes">{{ minutes }} {{ locale.copy().minutes }}</option>
                    }
                  </select>
                </div>
              </div>
              @if (slotForm.hasError('pastSlot') && (slotForm.touched || slotSubmitted())) {
                <p class="field-error" role="alert">{{ locale.copy().pastSlot }}</p>
              }
              <div class="form-actions">
                <button class="primary-button" type="submit" [disabled]="savingSlot()">
                  {{ savingSlot() ? locale.copy().adminSaving : (editing() ? locale.copy().slotSave : locale.copy().slotCreate) }}
                </button>
                @if (editing()) {
                  <button class="text-button" type="button" (click)="resetSlotForm()">{{ locale.copy().adminCancel }}</button>
                }
              </div>
            </form>
          </section>

          <section class="service-editor" aria-labelledby="slot-list-heading">
            <h2 id="slot-list-heading">{{ locale.copy().slotsManageHeading }}</h2>
            @for (slot of slots(); track slot.id) {
              <article class="service-admin-row slot-row">
                <div class="service-admin-copy">
                  <h3>{{ slot.startAt | labDate:locale.language() }} – {{ slot.endAt | labDate:locale.language():'time' }}</h3>
                  <span class="status-badge" [attr.data-state]="slot.state">{{ locale.copy().slotState[slot.state] }}</span>
                  @if (slot.holder) { <span class="slot-holder">{{ slot.holder }}</span> }
                </div>
                @if (slot.state === 'FREE') {
                  <div class="service-admin-actions">
                    @if (deleting() === slot.id) {
                      <button class="danger-button" type="button" (click)="deleteSlot(slot)">{{ locale.copy().confirmDelete }}</button>
                      <button class="text-button" type="button" (click)="deleting.set(null)">{{ locale.copy().adminCancel }}</button>
                    } @else {
                      <button class="text-button" type="button" (click)="editSlot(slot)">{{ locale.copy().adminEdit }}</button>
                      <button class="text-button" type="button" (click)="deleting.set(slot.id)">{{ locale.copy().deleteSlot }}</button>
                    }
                  </div>
                }
              </article>
            } @empty {
              <p>{{ locale.copy().slotsManageEmpty }}</p>
            }
          </section>

          <section class="service-editor" aria-labelledby="outbox-heading">
            <h2 id="outbox-heading">{{ locale.copy().outboxHeading }}</h2>
            <p class="field-hint">{{ locale.copy().outboxIntro }}</p>
            @if (outbox().length) { <p class="outbox-summary">{{ outboxSummary() }}</p> }
            <ul class="outbox-list">
              @for (row of outbox().slice(0, 8); track row.id) {
                <li>
                  <span>{{ locale.copy().outboxTemplate[row.template] ?? row.template }}</span>
                  <span class="outbox-when">{{ row.createdAt | labDate:locale.language() }}</span>
                  <span class="status-badge" [attr.data-outbox]="row.status">{{ locale.copy().outboxStatus[row.status] }}</span>
                  @if (row.status === 'PENDING' && row.attempts === 0 && row.lastError) {
                    <span class="field-hint outbox-error">{{ locale.copy().outboxNotConfigured }}</span>
                  } @else if (row.status === 'FAILED' && row.lastError) {
                    <span class="field-hint outbox-error">{{ row.lastError }}</span>
                  }
                </li>
              } @empty {
                <li>{{ locale.copy().outboxEmpty }}</li>
              }
            </ul>
            @if (unsent()) {
              <button class="secondary-button" type="button" (click)="retryOutbox()">{{ locale.copy().outboxRetry }}</button>
            }
          </section>
        </div>
      </div>
    </section>
  `,
})
export class AppointmentManagement {
  readonly locale = inject(LanguageService);
  private readonly booking = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly durations = [15, 30, 45, 60, 90, 120];
  readonly slots = signal<ManagedSlot[]>([]);
  readonly appointments = signal<Appointment[]>([]);
  readonly outbox = signal<OutboxRow[]>([]);
  readonly loading = signal(false);
  readonly savingSlot = signal(false);
  readonly slotSubmitted = signal(false);
  readonly editing = signal<string | null>(null);
  readonly deleting = signal<string | null>(null);
  readonly busyId = signal<string | null>(null);
  readonly notice = signal('');
  readonly error = signal('');

  readonly cardCopy = computed(() => appointmentCardCopy(this.locale.copy()));
  readonly freeSlots = computed(() => this.slots().filter(slot => slot.state === 'FREE' && Date.parse(slot.startAt) > Date.now()));
  readonly outboxSummary = computed(() => {
    const count = (status: OutboxRow['status']) => String(this.outbox().filter(row => row.status === status).length);
    return this.locale.copy().outboxSummary
      .replace('{sent}', count('SENT')).replace('{pending}', count('PENDING')).replace('{failed}', count('FAILED'));
  });
  readonly unsent = computed(() => this.outbox().some(row => row.status === 'PENDING' || row.status === 'FAILED'));
  readonly tabs = computed(() => staffTabs(this.locale.copy()));

  readonly slotForm = this.formBuilder.nonNullable.group({
    date: ['', Validators.required],
    time: ['09:00', Validators.required],
    duration: [30],
  }, { validators: futureLabSlotValidator() });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({ slots: this.booking.managedSlots(), appointments: this.booking.all(), outbox: this.booking.outbox() }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: ({ slots, appointments, outbox }) => {
        this.slots.set(slots);
        // Open items first (pending, then upcoming confirmed); closed history after.
        const rank = (item: Appointment) => item.status === 'PENDING' ? 0 : item.status === 'ACCEPTED' ? 1 : 2;
        this.appointments.set([...appointments].sort((a, b) => rank(a) - rank(b) || a.startAt.localeCompare(b.startAt)));
        this.outbox.set(outbox);
      },
      error: () => this.error.set(this.locale.copy().bookingLoadError),
    });
  }

  fieldError(name: 'date' | 'time'): boolean {
    const control = this.slotForm.controls[name];
    return control.invalid && (control.touched || this.slotSubmitted());
  }

  editSlot(slot: ManagedSlot): void {
    const { date, time } = labDateParts(slot.startAt);
    const duration = Math.round((Date.parse(slot.endAt) - Date.parse(slot.startAt)) / 60_000);
    this.editing.set(slot.id);
    this.slotForm.reset({ date, time, duration });
  }

  resetSlotForm(): void {
    this.editing.set(null);
    this.slotSubmitted.set(false);
    this.slotForm.reset({ date: '', time: '09:00', duration: 30 });
  }

  saveSlot(): void {
    this.slotSubmitted.set(true);
    this.slotForm.markAllAsTouched();
    if (this.slotForm.invalid) return;
    const { date, time, duration } = this.slotForm.getRawValue();
    const start = labTimeToDate(date, time);
    const body = { startAt: start.toISOString(), endAt: new Date(start.getTime() + duration * 60_000).toISOString() };
    const id = this.editing();
    this.savingSlot.set(true);
    this.run(id ? this.booking.updateSlot(id, body) : this.booking.createSlot(body), {
      success: id ? this.locale.copy().slotUpdated : this.locale.copy().slotCreated, conflict: this.locale.copy().slotConflict,
      done: () => this.savingSlot.set(false), onSuccess: () => this.resetSlotForm(),
    });
  }

  deleteSlot(slot: ManagedSlot): void {
    this.deleting.set(null);
    this.run(this.booking.deleteSlot(slot.id), { success: this.locale.copy().slotDeleted, conflict: this.locale.copy().slotConflict });
  }

  decide(appointment: Appointment, event: DecisionEvent): void {
    this.busyId.set(appointment.id);
    this.run(this.booking.decide(appointment.id, event.decision, event.slotId),
      { success: this.locale.copy().decisionSaved, done: () => this.busyId.set(null) });
  }

  cancel(appointment: Appointment): void {
    this.busyId.set(appointment.id);
    this.run(this.booking.cancel(appointment.id), { success: this.locale.copy().canceledNotice, done: () => this.busyId.set(null) });
  }

  logOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/connexion'),
      error: () => void this.router.navigate(['/connexion'], { queryParams: { notice: 'logout-error' } }),
    });
  }

  retryOutbox(): void {
    this.run(this.booking.retryOutbox(), { success: this.locale.copy().outboxRetried });
  }

  /** Runs one mutation, then reloads everything; a 409 means someone else changed the data meanwhile. */
  private run(request: Observable<unknown>, options: { success: string; conflict?: string; done?: () => void; onSuccess?: () => void }): void {
    this.notice.set('');
    this.error.set('');
    request.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => options.done?.())).subscribe({
      next: () => {
        options.onSuccess?.();
        this.notice.set(options.success);
        this.load();
      },
      error: (error: unknown) => {
        const conflict = error instanceof HttpErrorResponse && error.status === 409;
        this.error.set(conflict ? options.conflict ?? this.locale.copy().decisionError : this.locale.copy().saveError);
        this.load();
      },
    });
  }
}
