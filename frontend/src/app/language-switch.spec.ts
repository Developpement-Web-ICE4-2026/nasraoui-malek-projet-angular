import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { LanguageSwitch } from './language-switch';

it('renders the selected input and emits the language chosen by the user', () => {
  const fixture = TestBed.createComponent(LanguageSwitch);
  fixture.componentRef.setInput('value', 'fr');
  fixture.componentRef.setInput('label', 'Langue');
  fixture.detectChanges();
  const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
  expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
  expect(buttons[1].getAttribute('aria-pressed')).toBe('false');
  const onChange = vi.fn();
  fixture.componentInstance.languageChange.subscribe(onChange);
  buttons[1].click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith('en');
});
