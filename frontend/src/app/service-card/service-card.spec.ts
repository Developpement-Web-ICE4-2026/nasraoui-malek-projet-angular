import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { ServiceCard } from './service-card';

it('renders the localized service title and emits selection on a normal link click', () => {
  const fixture = TestBed.createComponent(ServiceCard);
  fixture.componentRef.setInput('service', {
    slug: 'zirconia',
    titleFr: 'Prothèses en zircone',
    titleEn: 'Zirconia prostheses',
  });
  fixture.componentRef.setInput('language', 'fr');
  fixture.detectChanges();

  const anchor = (fixture.nativeElement as HTMLElement).querySelector('a');
  expect(anchor?.textContent).toContain('Prothèses en zircone');
  expect(anchor?.getAttribute('href')).toBe('/services/zirconia');
  const selected = vi.fn();
  fixture.componentInstance.serviceSelected.subscribe(selected);
  anchor?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  expect(selected).toHaveBeenCalledExactlyOnceWith('zirconia');
});
