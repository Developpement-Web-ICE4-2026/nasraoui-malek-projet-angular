import { Pipe, PipeTransform, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from './auth';
import { CasesService, SavedCase } from './cases';
import { LanguageService } from './locale';
import { StaffTabs, staffTabs } from './staff-tabs';

@Pipe({ name: 'caseRemaining', standalone: true, pure: true })
export class CaseRemainingPipe implements PipeTransform {
  transform(dueAt: string, language: 'fr' | 'en'): string {
    const days = Math.ceil((new Date(dueAt).getTime() - Date.now()) / 86400000);
    if (days < 0) return language === 'fr' ? `En retard de ${-days} j` : `${-days} d late`;
    if (days === 0) return language === 'fr' ? "Aujourd'hui" : 'Today';
    return language === 'fr' ? `${days} j restants` : `${days} d left`;
  }
}

@Component({
  standalone: true, imports: [RouterLink, FormsModule, CaseRemainingPipe, StaffTabs],
  template: `
    <section class="staff-page wrap case-board" aria-labelledby="case-board-title">
      @if (staff()) { <sd-staff-tabs [tabs]="tabs()" current="/admin/dossiers" [label]="locale.copy().staffNavLabel" /> }
      <div class="staff-heading"><div>
        <h1 id="case-board-title">{{ staff() ? (en() ? 'Production dashboard' : 'Tableau de production') : (en() ? 'My cases' : 'Mes dossiers') }}</h1>
        <p class="staff-intro">{{ en() ? 'Fictional work requests and current laboratory status.' : 'Demandes fictives et état actuel au laboratoire.' }}</p>
      </div></div>
      @if (staff()) {
        <div class="case-metrics" aria-label="Case counts">
          <p><strong>{{ active() }}</strong>{{ en() ? 'Active' : 'En cours' }}</p>
          <p><strong>{{ overdue() }}</strong>{{ en() ? 'Overdue' : 'En retard' }}</p>
          <p><strong>{{ ready() }}</strong>{{ en() ? 'Ready to deliver' : 'Prêts à livrer' }}</p>
        </div>
      }
      <label for="case-filter">{{ en() ? 'Filter by status' : 'Filtrer par statut' }}</label>
      <select id="case-filter" [(ngModel)]="statusFilter">
        <option value="ALL">{{ en() ? 'All statuses' : 'Tous les statuts' }}</option>
        @for (status of statuses; track status) { <option [value]="status">{{ status.replaceAll('_', ' ') }}</option> }
      </select>
      @if (loading()) { <p role="status">{{ en() ? 'Loading cases…' : 'Chargement des dossiers…' }}</p> }
      @else if (failed()) { <p role="alert">{{ en() ? 'Cases could not be loaded.' : 'Impossible de charger les dossiers.' }}</p><button type="button" class="secondary-button" (click)="load()">{{ en() ? 'Retry' : 'Réessayer' }}</button> }
      @else if (!visible().length) { <p role="status">{{ en() ? 'No cases match this view.' : 'Aucun dossier dans cette vue.' }}</p> }
      @else { <ul class="case-list">@for (item of visible(); track item.id) {
        <li><div><strong>{{ item.code }}</strong><span>{{ item.referenceCode }} · {{ item.status.replaceAll('_', ' ') }}</span></div>
          <span>{{ item.dueAt | caseRemaining:locale.language() }}</span>
          <a [routerLink]="[detailBase(), item.id]">{{ en() ? 'View case' : 'Voir le dossier' }}</a></li>
      }</ul> }
    </section>
  `,
  styles: `.case-board{min-height:60vh}.case-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:1rem;margin:1.5rem 0}.case-metrics p{border-top:2px solid var(--emerald);padding-top:.7rem}.case-metrics strong{display:block;font-size:2rem}.case-board select{display:block;min-height:44px;margin:.5rem 0 1.5rem;padding:.4rem;background:white;border:1px solid var(--line)}.case-list{list-style:none;padding:0}.case-list li{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 2rem;border-top:1px solid var(--line);padding:1rem 0}.case-list li div{display:grid;gap:.3rem;margin-right:auto}.case-list a{min-height:44px;display:inline-flex;align-items:center;color:var(--emerald);font-weight:700}`,
})
export class CaseBoard {
  readonly locale = inject(LanguageService);
  readonly tabs = computed(() => staffTabs(this.locale.copy()));
  private readonly auth = inject(Auth);
  private readonly api = inject(CasesService);
  private readonly destroyRef = inject(DestroyRef);
  readonly cases = signal<SavedCase[]>([]);
  readonly filter = signal('ALL');
  get statusFilter(): string { return this.filter(); }
  set statusFilter(value: string) { this.filter.set(value); }
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly statuses = ['REQUESTED', 'AWAITING_COLLECTION', 'RECEIVED', 'IN_PRODUCTION', 'QUALITY_CONTROL', 'READY_FOR_DELIVERY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REJECTED', 'CANCELED'];
  readonly visible = computed(() => this.cases().filter(item => this.filter() === 'ALL' || item.status === this.filter()));
  readonly active = computed(() => this.cases().filter(item => !['DELIVERED', 'REJECTED', 'CANCELED'].includes(item.status)).length);
  readonly overdue = computed(() => this.cases().filter(item => !['DELIVERED', 'REJECTED', 'CANCELED'].includes(item.status) && Date.parse(item.dueAt) < Date.now()).length);
  readonly ready = computed(() => this.cases().filter(item => item.status === 'READY_FOR_DELIVERY').length);
  constructor() { this.load(); }
  staff() { return this.auth.isStaff(); }
  en() { return this.locale.language() === 'en'; }
  detailBase() { return this.staff() ? '/admin/dossiers' : '/dossiers'; }
  load() {
    this.loading.set(true); this.failed.set(false);
    this.api.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: cases => { this.cases.set(cases); this.loading.set(false); },
      error: () => { this.failed.set(true); this.loading.set(false); },
    });
  }
}
