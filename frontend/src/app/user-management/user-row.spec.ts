import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { ManagedUser } from '../account';
import { UserRow } from './user-row';

const user: ManagedUser = {
  id: 'u1', email: 'dentist@example.local', displayName: 'Dr Test', role: 'USER', verification: 'PENDING',
  locale: 'fr', provider: 'local', createdAt: '2026-12-10T00:00:00Z',
  clinic: { id: 'c1', name: 'Cabinet test', addressLine: '1 rue', city: 'Sfax', postalCode: '3000', phone: '+216 74 000 000' },
};
const copy = { approve: 'Approuver', reject: 'Refuser', noClinic: 'Aucun', roleFor: 'Rôle de', applyRole: 'Appliquer' };

it('shows the clinic and emits a verification decision', () => {
  const fixture = TestBed.createComponent(UserRow);
  fixture.componentRef.setInput('user', user);
  fixture.componentRef.setInput('language', 'fr');
  fixture.componentRef.setInput('copy', copy);
  fixture.componentRef.setInput('mode', 'verification');
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  expect(element.textContent).toContain('Cabinet test · Sfax 3000');
  expect(element.textContent).toContain('Utilisateur');

  const decided = vi.fn();
  fixture.componentInstance.decision.subscribe(decided);
  [...element.querySelectorAll('button')].find(button => button.textContent?.includes('Approuver'))?.click();
  expect(decided).toHaveBeenCalledExactlyOnceWith('APPROVE');
});

it('emits the selected role only when role changes are allowed', () => {
  const fixture = TestBed.createComponent(UserRow);
  fixture.componentRef.setInput('user', user);
  fixture.componentRef.setInput('language', 'en');
  fixture.componentRef.setInput('copy', copy);
  fixture.detectChanges();
  expect((fixture.nativeElement as HTMLElement).querySelector('select')).toBeNull();

  fixture.componentRef.setInput('canChangeRole', true);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const select = element.querySelector('select')!;
  select.value = 'STAFF';
  const changed = vi.fn();
  fixture.componentInstance.roleChange.subscribe(changed);
  element.querySelector<HTMLButtonElement>('.secondary-button')!.click();
  expect(changed).toHaveBeenCalledExactlyOnceWith('STAFF');
});
