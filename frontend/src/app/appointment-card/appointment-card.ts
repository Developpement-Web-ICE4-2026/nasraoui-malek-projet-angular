import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { Appointment, Decision, LabDatePipe, Slot } from '../booking';
import type { LanguageService, Locale } from '../locale';

export interface AppointmentCardCopy {
  status: Record<Appointment['status'], string>;
  heldUntil: string;
  requester: string;
  reason: string;
  cancel: string;
  confirmCancel: string;
  keep: string;
  accept: string;
  reject: string;
  rescheduleTo: string;
  rescheduleApply: string;
  noFreeSlot: string;
}

export interface DecisionEvent {
  decision: Decision;
  slotId?: string;
}

/**
 * One appointment. The parent owns the HTTP calls: this component only emits `cancel` or
 * `decision`. Client mode offers cancellation; staff mode adds accept/reject and a reschedule
 * picker fed by `freeSlots`.
 */
@Component({
  selector: 'sd-appointment-card',
  standalone: true,
  imports: [LabDatePipe],
  template: `
    <article class="appointment-card" [attr.data-status]="appointment.status">
      <div class="appointment-head">
        <h3>{{ appointment.startAt | labDate:language:'date' }}</h3>
        <span class="status-badge" [attr.data-status]="appointment.status">{{ copy.status[appointment.status] }}</span>
      </div>
      <p class="appointment-time">
        {{ appointment.startAt | labDate:language:'time' }} – {{ appointment.endAt | labDate:language:'time' }}
      </p>
      @if (appointment.status === 'PENDING') {
        <p class="field-hint">{{ copy.heldUntil }} {{ appointment.holdUntil | labDate:language }}</p>
      }
      @if (requesterLine) {
        <p><span class="meta-label">{{ copy.requester }}</span> {{ requesterLine }}</p>
      }
      <p class="appointment-reason"><span class="meta-label">{{ copy.reason }}</span> {{ appointment.reason }}</p>

      @if (open) {
        <div class="appointment-actions">
          @if (mode === 'staff' && appointment.status === 'PENDING') {
            <button class="primary-button" type="button" [disabled]="busy" (click)="decision.emit({ decision: 'ACCEPT' })"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 5 5L20 6" /></svg>{{ copy.accept }}</button>
            <button class="text-button" type="button" [disabled]="busy" (click)="decision.emit({ decision: 'REJECT' })">{{ copy.reject }}</button>
          }
          @if (mode === 'staff') {
            @if (freeSlots.length) {
              <span class="reschedule">
                <label [for]="'move-' + appointment.id">{{ copy.rescheduleTo }}</label>
                <select #target [id]="'move-' + appointment.id">
                  @for (slot of freeSlots; track slot.id) {
                    <option [value]="slot.id">{{ slot.startAt | labDate:language }}</option>
                  }
                </select>
                <button class="secondary-button" type="button" [disabled]="busy"
                        (click)="decision.emit({ decision: 'RESCHEDULE', slotId: target.value })"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 2v4m10-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></svg>{{ copy.rescheduleApply }}</button>
              </span>
            } @else {
              <p class="field-hint">{{ copy.noFreeSlot }}</p>
            }
          }
          @if (confirming()) {
            <button class="danger-button" type="button" [disabled]="busy" (click)="confirming.set(false); cancel.emit()">{{ copy.confirmCancel }}</button>
            <button class="text-button" type="button" (click)="confirming.set(false)">{{ copy.keep }}</button>
          } @else {
            <button class="text-button" type="button" [disabled]="busy" (click)="confirming.set(true)">{{ copy.cancel }}</button>
          }
        </div>
      }
    </article>
  `,
})
export class AppointmentCard {
  @Input({ required: true }) appointment!: Appointment;
  @Input({ required: true }) language!: Locale;
  @Input({ required: true }) copy!: AppointmentCardCopy;
  @Input() mode: 'client' | 'staff' = 'client';
  @Input() freeSlots: Slot[] = [];
  @Input() busy = false;
  @Output() readonly cancel = new EventEmitter<void>();
  @Output() readonly decision = new EventEmitter<DecisionEvent>();

  readonly confirming = signal(false);

  get requesterLine(): string {
    const requester = this.appointment.requester;
    return requester ? [requester.displayName, requester.email, requester.clinic].filter(Boolean).join(' · ') : '';
  }

  /** Pending requests and confirmed future appointments can still change. */
  get open(): boolean {
    return this.appointment.status === 'PENDING'
      || (this.appointment.status === 'ACCEPTED' && Date.parse(this.appointment.startAt) > Date.now());
  }
}

/** Builds the card labels from the current language's copy. */
export function appointmentCardCopy(copy: ReturnType<LanguageService['copy']>): AppointmentCardCopy {
  return {
    status: copy.appointmentStatus, heldUntil: copy.heldUntil, requester: copy.requesterLabel, reason: copy.reasonHeading,
    cancel: copy.cancelAppointment, confirmCancel: copy.confirmCancel, keep: copy.keepAppointment, accept: copy.accept,
    reject: copy.reject, rescheduleTo: copy.rescheduleTo, rescheduleApply: copy.rescheduleApply, noFreeSlot: copy.noFreeSlot,
  };
}
