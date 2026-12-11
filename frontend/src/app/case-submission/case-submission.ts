import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, Input, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { CatalogEntry, CatalogService, ServiceTitle } from '../catalog';
import { CasesService, SavedCase, caseDeadline, futureCaseDateValidator } from '../cases';
import { LanguageService } from '../locale';
import { caseCopy } from './case-copy';
import { CaseFiles } from '../case-files';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, ServiceTitle, CaseFiles],
  selector: 'sd-case-submission',
  styleUrl: './case-submission.css',
  templateUrl: './case-submission.html',
})
export class CaseSubmission {
  @Input({ required: true }) clinicId = '';
  @Input({ required: true }) clinicName = '';
  readonly locale = inject(LanguageService);
  readonly copy = computed(() => caseCopy[this.locale.language()]);
  private readonly catalog = inject(CatalogService);
  private readonly cases = inject(CasesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly builder = inject(FormBuilder);
  readonly services = signal<CatalogEntry[]>([]);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly failure = signal<'failed' | 'forbidden' | 'conflict' | 'badRequest' | null>(null);
  readonly saved = signal<SavedCase | null>(null);
  readonly form = this.builder.nonNullable.group({
    serviceId: ['', Validators.required],
    referenceCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/)]],
    material: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    inputKind: this.builder.nonNullable.control<'PHYSICAL' | 'DIGITAL'>('PHYSICAL'),
    dueDate: ['', [Validators.required, futureCaseDateValidator]],
    instructions: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
  });

  constructor() { this.loadServices(); }

  loadServices(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.catalog.list().pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false))).subscribe({
      next: services => {
        this.services.set(services);
        if (!services.some(service => service.slug === this.form.controls.serviceId.value)) this.form.controls.serviceId.setValue('');
      },
      error: () => this.loadFailed.set(true),
    });
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const field = this.form.controls[name];
    return field.invalid && (field.touched || this.submitted());
  }

  submit(): void {
    if (this.saving() || this.saved()) return;
    this.submitted.set(true);
    this.failure.set(null);
    this.form.controls.material.setValue(this.form.controls.material.value.trim());
    this.form.controls.instructions.setValue(this.form.controls.instructions.value.trim());
    this.form.controls.dueDate.updateValueAndValidity();
    if (this.form.invalid || !this.clinicId) {
      this.form.markAllAsTouched();
      const firstInvalid = Object.keys(this.form.controls).find(name => this.form.get(name)?.invalid);
      this.host.nativeElement.querySelector<HTMLElement>(`[formControlName="${firstInvalid}"]`)?.focus();
      return;
    }
    this.saving.set(true);
    const { dueDate, ...values } = this.form.getRawValue();
    this.cases.create({ ...values, clinicId: this.clinicId, dueAt: caseDeadline(dueDate) }).pipe(
      takeUntilDestroyed(this.destroyRef), finalize(() => this.saving.set(false)),
    ).subscribe({
      next: dentalCase => { this.saved.set(dentalCase); this.form.markAsPristine(); },
      error: error => {
        this.failure.set(error instanceof HttpErrorResponse
          ? error.status === 403 ? 'forbidden' : error.status === 409 ? 'conflict' : error.status === 400 ? 'badRequest' : 'failed'
          : 'failed');
      },
    });
  }

  reset(): void {
    this.form.reset();
    this.saved.set(null);
    this.submitted.set(false);
    this.failure.set(null);
  }
}
