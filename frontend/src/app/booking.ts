import { HttpClient } from '@angular/common/http';
import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import type { Locale } from './locale';

/** The laboratory's timezone: the API stores UTC, the UI always shows and edits Tunis time. */
export const labTimeZone = 'Africa/Tunis';

export type AppointmentStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELED' | 'EXPIRED';
export type SlotState = 'FREE' | 'HELD' | 'BOOKED';
export type Decision = 'ACCEPT' | 'REJECT' | 'RESCHEDULE';

export interface Slot {
  id: string;
  startAt: string;
  endAt: string;
}

export interface ManagedSlot extends Slot {
  state: SlotState;
  appointmentId: string | null;
  holder: string | null;
}

export interface Appointment {
  id: string;
  slotId: string | null;
  status: AppointmentStatus;
  startAt: string;
  endAt: string;
  holdUntil: string;
  reason: string;
  decidedAt: string | null;
  createdAt: string;
  requester?: { id: string; displayName: string; email: string; clinic: string | null };
}

export interface OutboxRow {
  id: string;
  eventKey: string;
  template: string;
  status: 'PENDING' | 'SENDING' | 'SENT' | 'FAILED';
  attempts: number;
  lastError: string | null;
  createdAt: string;
  sentAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);

  freeSlots() {
    return this.http.get<Slot[]>('/api/v1/availability');
  }

  managedSlots() {
    return this.http.get<ManagedSlot[]>('/api/v1/availability/manage');
  }

  createSlot(slot: Omit<Slot, 'id'>) {
    return this.http.post<Slot>('/api/v1/availability', slot);
  }

  updateSlot(id: string, slot: Omit<Slot, 'id'>) {
    return this.http.put<Slot>(`/api/v1/availability/${encodeURIComponent(id)}`, slot);
  }

  deleteSlot(id: string) {
    return this.http.delete<void>(`/api/v1/availability/${encodeURIComponent(id)}`);
  }

  request(slotId: string, reason: string) {
    return this.http.post<Appointment>('/api/v1/appointments', { slotId, reason });
  }

  mine() {
    return this.http.get<Appointment[]>('/api/v1/appointments/mine');
  }

  all() {
    return this.http.get<Appointment[]>('/api/v1/appointments');
  }

  cancel(id: string) {
    return this.http.patch<Appointment>(`/api/v1/appointments/${encodeURIComponent(id)}/cancel`, {});
  }

  decide(id: string, decision: Decision, slotId?: string) {
    return this.http.patch<Appointment>(`/api/v1/appointments/${encodeURIComponent(id)}/decision`,
      decision === 'RESCHEDULE' ? { decision, slotId } : { decision });
  }

  outbox() {
    return this.http.get<OutboxRow[]>('/api/v1/outbox');
  }

  retryOutbox() {
    return this.http.post<{ attempted: number }>('/api/v1/outbox/retry', {});
  }
}

/** Minutes the lab clock is ahead of UTC at the given instant (Intl handles any future DST rule). */
export function labOffsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: labTimeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(item => item.type === type)?.value);
  const asUtc = Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute'), part('second'));
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60_000);
}

/** "2027-01-12" + "09:00" in Tunis → the UTC instant. */
export function labTimeToDate(date: string, time: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  return new Date(naive - labOffsetMinutes(naive) * 60_000);
}

/** The inverse: a UTC instant → Tunis date and time strings for form inputs. */
export function labDateParts(iso: string): { date: string; time: string } {
  const shifted = new Date(Date.parse(iso) + labOffsetMinutes(Date.parse(iso)) * 60_000).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

/**
 * Custom group validator: the date + time controls, read as Tunis time, must lie in the future.
 * `now` is injectable for tests.
 */
export function futureLabSlotValidator(now: () => number = Date.now): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const date = group.get('date')?.value as string | undefined;
    const time = group.get('time')?.value as string | undefined;
    if (!date || !time || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
    return labTimeToDate(date, time).getTime() > now() ? null : { pastSlot: true };
  };
}

const formats: Record<'datetime' | 'date' | 'time', Intl.DateTimeFormatOptions> = {
  datetime: { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' },
  date: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  time: { hour: '2-digit', minute: '2-digit' },
};

/** Custom pipe: any instant shown in Tunis time, e.g. {{ slot.startAt | labDate:locale.language():'time' }}. */
@Pipe({ name: 'labDate', standalone: true })
export class LabDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined, language: Locale, style: keyof typeof formats = 'datetime'): string {
    if (value === null || value === undefined || value === '') return '';
    return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', { timeZone: labTimeZone, ...formats[style] })
      .format(new Date(value));
  }
}
