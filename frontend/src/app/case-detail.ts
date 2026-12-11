import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Auth } from './auth';
import { CaseDetail as Detail, CasesService } from './cases';
import { CaseFiles } from './case-files';
import { LanguageService } from './locale';
import { allowedCaseTransitions } from './case-status';

@Component({
  standalone: true, imports: [RouterLink, CaseFiles],
  template: `
    <section class="staff-page wrap case-detail" aria-labelledby="detail-title">
      <a [routerLink]="staff() ? '/admin/dossiers' : '/dossiers'">{{ en() ? 'Back to cases' : 'Retour aux dossiers' }}</a>
      @if (loading()) { <p role="status">{{ en() ? 'Loading case…' : 'Chargement du dossier…' }}</p> }
      @else if (failed()) { <p role="alert">{{ en() ? 'Case unavailable or access changed.' : 'Dossier indisponible ou accès modifié.' }}</p> }
      @else if (item(); as dentalCase) {
        <h1 id="detail-title">{{ dentalCase.code }}</h1>
        <p class="staff-intro">{{ dentalCase.referenceCode }} · {{ dentalCase.status.replaceAll('_', ' ') }}</p>
        <dl class="case-facts"><dt>{{ en() ? 'Material' : 'Matériau' }}</dt><dd>{{ dentalCase.material }}</dd>
          <dt>{{ en() ? 'Input' : "Type d'empreinte" }}</dt><dd>{{ dentalCase.inputKind }}</dd>
          <dt>{{ en() ? 'Requested deadline' : 'Date souhaitée' }}</dt><dd>{{ dentalCase.dueAt.slice(0, 10) }}</dd></dl>
        <section aria-labelledby="history-title"><h2 id="history-title">{{ en() ? 'History' : 'Historique' }}</h2>
          <ol class="case-history">@for (event of dentalCase.events; track event.id) {
            <li><strong>{{ event.toStatus.replaceAll('_', ' ') }}</strong> · <time [attr.datetime]="event.at">{{ event.at.slice(0, 16).replace('T', ' ') }} UTC</time>
              @if (event.note) { <p>{{ event.note }}</p> }</li>
          }</ol>
        </section>
        <sd-case-files [caseId]="dentalCase.id" [files]="dentalCase.files" (attached)="refresh()" />
        @if (staff() && options().length) {
          <section aria-labelledby="transition-title"><h2 id="transition-title">{{ en() ? 'Advance work' : 'Suivi de production' }}</h2>
            <label for="next-status">{{ en() ? 'Next status' : 'Prochain statut' }}</label>
            <select id="next-status" [value]="nextStatus()" (change)="nextStatus.set($any($event.target).value)"><option value="">{{ en() ? 'Choose' : 'Choisir' }}</option>
              @for (option of options(); track option) { <option [value]="option">{{ option.replaceAll('_', ' ') }}</option> }
            </select>
            <label for="transition-note">{{ en() ? 'Reason for rejection, cancellation or rework' : 'Motif de refus, annulation ou reprise' }}</label>
            <textarea id="transition-note" #note maxlength="500"></textarea>
            <button type="button" class="primary-button" [disabled]="saving() || !nextStatus()" (click)="transition(nextStatus(), note.value)">{{ en() ? 'Save status' : 'Enregistrer le statut' }}</button>
            @if (transitionError()) { <p role="alert" class="form-error">{{ en() ? 'Status could not be saved. Check the reason and reload.' : 'Statut non enregistré. Vérifiez le motif et rechargez.' }}</p> }
          </section>
        }
      }
    </section>
  `,
  styles: `.case-detail{min-height:60vh}.case-detail h1{font-size:clamp(1.8rem,3vw,2.8rem);line-height:1.2;overflow-wrap:anywhere}.case-facts{display:grid;grid-template-columns:max-content 1fr;gap:.5rem 1.5rem;margin:1.5rem 0}.case-facts dd{margin:0}.case-history{padding-left:1.5rem}.case-history li{padding:.6rem 0;border-bottom:1px solid var(--line)}.case-detail select,.case-detail textarea{display:block;width:min(100%,35rem);min-height:44px;margin:.4rem 0 1rem;border:1px solid var(--line);padding:.5rem}.case-detail textarea{min-height:6rem}.case-detail label{display:block}`,
})
export class CaseDetailPage {
  readonly locale = inject(LanguageService);
  private readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CasesService);
  private readonly destroyRef = inject(DestroyRef);
  readonly item = signal<Detail | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly saving = signal(false);
  readonly transitionError = signal(false);
  readonly nextStatus = signal('');
  constructor() { this.refresh(); }
  staff() { return this.auth.isStaff(); }
  en() { return this.locale.language() === 'en'; }
  options() { const item = this.item(); return item ? allowedCaseTransitions(item.status, item.inputKind) : []; }
  refresh() {
    this.loading.set(true); this.failed.set(false);
    this.api.detail(this.route.snapshot.paramMap.get('id') ?? '').pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: item => { this.item.set(item); this.nextStatus.set(''); this.loading.set(false); },
      error: () => { this.failed.set(true); this.loading.set(false); },
    });
  }
  transition(to: string, note: string) {
    const item = this.item(); if (!item || this.saving() || !this.options().includes(to)) return;
    this.saving.set(true); this.transitionError.set(false);
    this.api.transition(item.id, item.status, to, note.trim() || undefined).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.saving.set(false); this.refresh(); },
      error: () => { this.saving.set(false); this.transitionError.set(true); },
    });
  }
}
