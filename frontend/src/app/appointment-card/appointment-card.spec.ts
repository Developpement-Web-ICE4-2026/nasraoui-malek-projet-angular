import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { Appointment } from '../booking';
import { AppointmentCard, AppointmentCardCopy } from './appointment-card';

const future = (hours: number) => new Date(Date.now() + hours * 3600_000).toISOString();
const appointment: Appointment = {
  id: 'a1', slotId: 's1', status: 'PENDING', startAt: future(48), endAt: future(48.5), holdUntil: future(24),
  reason: 'Présentation du flux numérique', decidedAt: null, createdAt: future(0),
  requester: { id: 'u1', displayName: 'Dr Test', email: 'dr@example.local', clinic: 'Cabinet test · Sfax' },
};
const copy: AppointmentCardCopy = {
  status: { PENDING: 'En attente', ACCEPTED: 'Confirmé', REJECTED: 'Refusé', CANCELED: 'Annulé', EXPIRED: 'Expiré' },
  heldUntil: 'Réservé jusqu’au', requester: 'Demandeur', reason: 'Objet', cancel: 'Annuler', confirmCancel: 'Confirmer',
  keep: 'Garder', accept: 'Accepter', reject: 'Refuser', rescheduleTo: 'Autre créneau', rescheduleApply: 'Déplacer',
  noFreeSlot: 'Aucun créneau libre',
};

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(AppointmentCard);
  fixture.componentRef.setInput('appointment', appointment);
  fixture.componentRef.setInput('language', 'fr');
  fixture.componentRef.setInput('copy', copy);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

const button = (element: HTMLElement, text: string) =>
  [...element.querySelectorAll('button')].find(item => item.textContent?.trim() === text);

it('asks for confirmation before emitting a cancellation (client mode)', () => {
  const { fixture, element } = render({});
  expect(element.textContent).toContain('En attente');
  expect(element.textContent).toContain('Réservé jusqu’au');
  expect(button(element, 'Accepter')).toBeUndefined();

  const canceled = vi.fn();
  fixture.componentInstance.cancel.subscribe(canceled);
  button(element, 'Annuler')!.click();
  fixture.detectChanges();
  expect(canceled).not.toHaveBeenCalled();
  button(element, 'Confirmer')!.click();
  expect(canceled).toHaveBeenCalledOnce();
});

it('emits staff decisions, including a reschedule to the selected free slot', () => {
  const freeSlots = [{ id: 's2', startAt: future(72), endAt: future(72.5) }, { id: 's3', startAt: future(96), endAt: future(96.5) }];
  const { fixture, element } = render({ mode: 'staff', freeSlots });
  expect(element.textContent).toContain('Dr Test · dr@example.local · Cabinet test · Sfax');
  const decisions = vi.fn();
  fixture.componentInstance.decision.subscribe(decisions);

  button(element, 'Accepter')!.click();
  element.querySelector('select')!.value = 's3';
  button(element, 'Déplacer')!.click();
  expect(decisions.mock.calls).toEqual([[{ decision: 'ACCEPT' }], [{ decision: 'RESCHEDULE', slotId: 's3' }]]);
});

it('offers no action on closed appointments', () => {
  const { element } = render({ appointment: { ...appointment, status: 'REJECTED' }, mode: 'staff' });
  expect(element.textContent).toContain('Refusé');
  expect(element.querySelectorAll('button').length).toBe(0);
});
