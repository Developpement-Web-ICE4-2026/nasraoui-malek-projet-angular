import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl } from '@angular/forms';
import { expect, it } from 'vitest';
import { CaseSubmission } from './case-submission';
import { futureCaseDateValidator } from '../cases';

it('rejects past and impossible requested dates', () => {
  for (const date of ['2020-01-01', '2099-02-30', 'not-a-date']) {
    expect(futureCaseDateValidator(new FormControl(date, { nonNullable: true }))).toEqual({ futureCaseDate: true });
  }
  expect(futureCaseDateValidator(new FormControl('2099-01-01', { nonNullable: true }))).toBeNull();
});

it('keeps a failed request for correction and submits the clinic and Tunis deadline through the service', async () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(CaseSubmission);
  fixture.componentRef.setInput('clinicId', 'demo-clinic');
  fixture.componentRef.setInput('clinicName', 'Demo clinic');
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/api/v1/services').flush([{ slug: 'zirconia', titleFr: 'Zircone', titleEn: 'Zirconia' }]);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  component.submit();
  http.expectNone('/api/v1/cases');
  component.form.setValue({ serviceId: 'zirconia', referenceCode: 'DEMO-001', material: 'Zircone',
    inputKind: 'DIGITAL', dueDate: '2099-01-01', instructions: 'Fictional instructions only.' });
  component.submit();
  component.submit(); // Double click must not dispatch a second in-flight request.
  const request = http.expectOne('/api/v1/cases');
  expect(request.request.method).toBe('POST');
  expect(request.request.body.clinicId).toBe('demo-clinic');
  expect(request.request.body.dueAt).toBe('2099-01-01T23:59:59+01:00');
  expect(request.request.body.attachments).toBeUndefined();
  request.flush({}, { status: 409, statusText: 'Conflict' });
  expect(component.form.controls.referenceCode.value).toBe('DEMO-001');
  expect(component.failure()).toBe('conflict');
  expect(component.saving()).toBe(false);
  component.submit();
  http.expectOne('/api/v1/cases').flush({ code: 'SD-demo', status: 'REQUESTED' });
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('SD-demo');
  expect(fixture.nativeElement.querySelector('form')).toBeNull();
  http.verify();
});
