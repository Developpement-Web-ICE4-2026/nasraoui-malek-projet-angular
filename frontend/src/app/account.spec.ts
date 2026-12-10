import { FormControl } from '@angular/forms';
import { expect, it } from 'vitest';
import { RoleLabelPipe, tunisianPhoneValidator, tunisianPostalCodeValidator } from './account';
import { safeReturnUrl } from './sign-in/sign-in';

const control = (value: string) => new FormControl(value, { nonNullable: true });

it('validates Tunisian postal codes and phone numbers', () => {
  expect(tunisianPostalCodeValidator(control('3000'))).toBeNull();
  expect(tunisianPostalCodeValidator(control(''))).toBeNull();
  expect(tunisianPostalCodeValidator(control('30000'))).toEqual({ tunisianPostalCode: true });
  expect(tunisianPostalCodeValidator(control('30a0'))).toEqual({ tunisianPostalCode: true });
  for (const valid of ['74 000 000', '+216 98 123 456', '0021622123456', '71-234-567']) {
    expect(tunisianPhoneValidator(control(valid))).toBeNull();
  }
  for (const invalid of ['12', '01 234 567', '+33 6 12 34 56 78']) {
    expect(tunisianPhoneValidator(control(invalid))).toEqual({ tunisianPhone: true });
  }
});

it('labels roles in the selected language', () => {
  const pipe = new RoleLabelPipe();
  expect(pipe.transform('CLIENT', 'fr')).toBe('Dentiste vérifié');
  expect(pipe.transform('STAFF', 'en')).toBe('Laboratory staff');
});

it('accepts only same-site return URLs after sign-in', () => {
  expect(safeReturnUrl('/admin/services')).toBe('/admin/services');
  for (const unsafe of [null, 'https://evil.example', '//evil.example', '/\\evil.example', '/connexion?x=1']) {
    expect(safeReturnUrl(unsafe)).toBeNull();
  }
});
