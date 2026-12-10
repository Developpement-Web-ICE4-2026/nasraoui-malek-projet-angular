import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { LanguageService } from './locale';

beforeEach(() => localStorage.removeItem('selmidental.language'));
afterEach(() => localStorage.removeItem('selmidental.language'));

it('uses French when the stored language is unknown', () => {
  localStorage.setItem('selmidental.language', 'unknown');
  const service = TestBed.inject(LanguageService);
  expect(service.language()).toBe('fr');
  expect(document.documentElement.lang).toBe('fr');
});

it('restores English, then persists a change to French', () => {
  localStorage.setItem('selmidental.language', 'en');
  const service = TestBed.inject(LanguageService);
  expect(service.copy().heading).toBe('Our craft');
  service.select('fr');
  expect(service.copy().heading).toBe('Notre savoir-faire');
  expect(document.documentElement.lang).toBe('fr');
  expect(localStorage.getItem('selmidental.language')).toBe('fr');
});
