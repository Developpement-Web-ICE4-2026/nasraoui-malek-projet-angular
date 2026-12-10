import { FormControl } from '@angular/forms';
import { expect, it } from 'vitest';
import { serviceSlugValidator } from './service-management';

it('accepts stable lowercase service slugs and rejects malformed identifiers', () => {
  expect(serviceSlugValidator(new FormControl('zirconia', { nonNullable: true }))).toBeNull();
  expect(serviceSlugValidator(new FormControl('cad-design-3d', { nonNullable: true }))).toBeNull();
  expect(serviceSlugValidator(new FormControl('Zirconia', { nonNullable: true }))).toEqual({ serviceSlug: true });
  expect(serviceSlugValidator(new FormControl('two--hyphens', { nonNullable: true }))).toEqual({ serviceSlug: true });
});
