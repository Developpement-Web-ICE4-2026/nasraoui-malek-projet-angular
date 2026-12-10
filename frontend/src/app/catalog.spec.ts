import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { expect, it } from 'vitest';
import { CatalogService, ServiceTitle } from './catalog';

it('loads catalog data from the same-origin versioned API', () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const service = TestBed.inject(CatalogService);
  const http = TestBed.inject(HttpTestingController);
  service.list().subscribe(items => expect(items[0].slug).toBe('zirconia'));
  http.expectOne('/api/v1/services').flush([{ slug: 'zirconia', titleFr: 'Zircone', titleEn: 'Zirconia' }]);
  http.verify();
});

it('selects the published title for each language', () => {
  const pipe = new ServiceTitle();
  const service = { slug: 'zirconia', titleFr: 'Zircone', titleEn: 'Zirconia' };
  expect(pipe.transform(service, 'fr')).toBe('Zircone');
  expect(pipe.transform(service, 'en')).toBe('Zirconia');
});
