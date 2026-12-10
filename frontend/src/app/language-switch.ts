import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Locale } from './locale';

@Component({
  selector: 'sd-language-switch',
  standalone: true,
  template: `
    <div class="languages" role="group" [attr.aria-label]="label">
      @for (option of languages; track option.code) {
        <button type="button" [attr.lang]="option.code" [attr.aria-label]="option.name"
                [attr.aria-pressed]="value === option.code"
                (click)="languageChange.emit(option.code)">{{ option.label }}</button>
      }
    </div>
  `,
})
export class LanguageSwitch {
  @Input({ required: true }) value!: Locale;
  @Input({ required: true }) label!: string;
  @Output() readonly languageChange = new EventEmitter<Locale>();

  readonly languages = [
    { code: 'fr', label: 'FR', name: 'Français' },
    { code: 'en', label: 'EN', name: 'English' },
  ] as const;
}
