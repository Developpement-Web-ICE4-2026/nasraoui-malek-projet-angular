import { Component, DestroyRef, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { CaseFile, CasesService } from './cases';
import { LanguageService } from './locale';

@Component({
  selector: 'sd-case-files', standalone: true,
  template: `
    <section class="files" aria-labelledby="files-heading" [attr.aria-busy]="busy()">
      <h2 id="files-heading">{{ en() ? 'Private attachments' : 'Pièces jointes privées' }}</h2>
      <p>{{ en() ? 'Synthetic files only. PNG, JPEG, PDF or STL, up to 10 MiB. Use a simple file name without spaces.' : 'Fichiers fictifs uniquement. PNG, JPEG, PDF ou STL, 10 Mio maximum. Utilisez un nom simple sans espaces.' }}</p>
      <ul>
        @for (file of files; track file.id) {
          <li><span>{{ file.name }}</span><button type="button" class="text-button" [disabled]="busy()" (click)="download(file)">{{ en() ? 'Download' : 'Télécharger' }}</button></li>
        }
      </ul>
      <label for="case-file">{{ en() ? 'Choose a private file' : 'Choisir un fichier privé' }}</label>
      <input id="case-file" type="file" accept=".png,.jpg,.jpeg,.pdf,.stl" [disabled]="busy()" (change)="select($event)">
      <button class="secondary-button" type="button" [disabled]="busy() || !selected()" (click)="upload()">{{ en() ? 'Attach file' : 'Joindre le fichier' }}</button>
      @if (busy()) { <p role="status">{{ en() ? 'Transferring…' : 'Transfert en cours…' }}</p> }
      @if (notice()) { <p role="status">{{ en() ? 'File attached.' : 'Fichier joint.' }}</p> }
      @if (failed()) { <p class="form-error" role="alert">{{ en() ? 'Transfer failed. Check file name, type and size, then try again.' : 'Échec du transfert. Vérifiez le nom, le type et la taille du fichier, puis réessayez.' }}</p> }
    </section>
  `,
  styles: `.files{margin-block:2rem;display:grid;gap:1rem}.files h2{font-size:1.5rem}.files p{line-height:1.6;max-width:70ch}.files ul{padding:0;list-style:none}.files li{display:flex;align-items:center;justify-content:space-between;gap:1rem;border-bottom:1px solid var(--line)}.files li span{overflow-wrap:anywhere;min-width:0}.files input{max-width:100%;min-height:44px}.files button{justify-self:start}`,
})
export class CaseFiles {
  @Input({ required: true }) caseId = '';
  @Input() files: CaseFile[] = [];
  @Output() readonly attached = new EventEmitter<CaseFile>();
  private readonly api = inject(CasesService);
  private readonly destroyRef = inject(DestroyRef);
  readonly locale = inject(LanguageService);
  readonly busy = signal(false);
  readonly failed = signal(false);
  readonly notice = signal(false);
  readonly selected = signal<File | null>(null);
  en() { return this.locale.language() === 'en'; }
  select(event: Event) { this.selected.set((event.target as HTMLInputElement).files?.[0] ?? null); this.notice.set(false); }
  upload() {
    const file = this.selected();
    if (!file || this.busy()) return;
    this.failed.set(false); this.notice.set(false);
    if (file.size < 1 || file.size > 10485760 || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(file.name)) { this.failed.set(true); return; }
    this.busy.set(true);
    this.api.upload(this.caseId, file).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.busy.set(false))).subscribe({
      next: result => { this.files = [...this.files, result]; this.selected.set(null); this.notice.set(true); this.attached.emit(result); },
      error: () => this.failed.set(true),
    });
  }
  download(file: CaseFile) {
    this.failed.set(false); this.busy.set(true);
    this.api.download(file.id).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.busy.set(false))).subscribe({
      next: signed => { const link = document.createElement('a'); link.href = signed.url; link.rel = 'noreferrer'; link.click(); },
      error: () => this.failed.set(true),
    });
  }
}
