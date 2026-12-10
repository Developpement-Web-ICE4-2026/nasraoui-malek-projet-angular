import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { expect, it } from 'vitest';
import { BookingService, LabDatePipe, futureLabSlotValidator, labDateParts, labTimeToDate } from './booking';

it('converts Tunis wall-clock time to UTC and back (UTC+1, no DST)', () => {
  expect(labTimeToDate('2027-01-12', '09:00').toISOString()).toBe('2027-01-12T08:00:00.000Z');
  expect(labTimeToDate('2027-07-01', '00:30').toISOString()).toBe('2027-06-30T23:30:00.000Z');
  expect(labDateParts('2027-06-30T23:30:00.000Z')).toEqual({ date: '2027-07-01', time: '00:30' });
});

it('formats instants in Tunis time whatever the browser timezone', () => {
  const pipe = new LabDatePipe();
  expect(pipe.transform('2027-01-12T08:00:00Z', 'fr', 'time')).toBe('09:00');
  expect(pipe.transform('2027-01-12T08:00:00Z', 'en', 'date')).toMatch(/^Tuesday,? 12 January 2027$/);
  expect(pipe.transform('2027-01-11T23:30:00Z', 'fr', 'date')).toBe('mardi 12 janvier 2027'); // already the 12th in Tunis
  expect(pipe.transform(null, 'fr')).toBe('');
});

it('rejects a slot whose Tunis start time is not in the future', () => {
  const now = () => Date.parse('2027-01-12T08:00:00Z'); // 09:00 in Tunis
  const group = (date: string, time: string) =>
    new FormGroup({ date: new FormControl(date), time: new FormControl(time) }, { validators: futureLabSlotValidator(now) });
  expect(group('2027-01-12', '09:00').errors).toEqual({ pastSlot: true });
  expect(group('2027-01-12', '08:30').errors).toEqual({ pastSlot: true });
  expect(group('2027-01-12', '09:05').errors).toBeNull();
  expect(group('', '09:00').errors).toBeNull(); // the required validator reports the missing date
});

it('sends booking calls to the versioned API with only the needed fields', () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const service = TestBed.inject(BookingService);
  const http = TestBed.inject(HttpTestingController);

  service.request('slot-1', 'Présentation du laboratoire').subscribe();
  const request = http.expectOne('/api/v1/appointments');
  expect(request.request.method).toBe('POST');
  expect(request.request.body).toEqual({ slotId: 'slot-1', reason: 'Présentation du laboratoire' });
  request.flush({});

  service.decide('a/1', 'ACCEPT', 'ignored').subscribe();
  const accept = http.expectOne('/api/v1/appointments/a%2F1/decision');
  expect(accept.request.method).toBe('PATCH');
  expect(accept.request.body).toEqual({ decision: 'ACCEPT' });
  accept.flush({});

  service.decide('a1', 'RESCHEDULE', 'slot-2').subscribe();
  expect(http.expectOne('/api/v1/appointments/a1/decision').request.body).toEqual({ decision: 'RESCHEDULE', slotId: 'slot-2' });
  http.verify();
});
