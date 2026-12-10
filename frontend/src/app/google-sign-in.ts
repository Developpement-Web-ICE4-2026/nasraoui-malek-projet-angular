import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, Output, inject, viewChild } from '@angular/core';
import type { Locale } from './locale';

/** The part of Google Identity Services (accounts.google.com/gsi/client) used here. */
interface GoogleIdentity {
  accounts: {
    id: {
      initialize(options: { client_id: string; callback: (response: { credential: string }) => void; ux_mode?: 'popup' }): void;
      renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
    };
  };
}

const scriptUrl = 'https://accounts.google.com/gsi/client';
let loading: Promise<GoogleIdentity> | null = null;

/** Loads Google's script once per page. */
export function loadGoogleIdentity(document: Document = globalThis.document): Promise<GoogleIdentity> {
  const existing = (globalThis as { google?: GoogleIdentity }).google;
  if (existing?.accounts?.id) return Promise.resolve(existing);
  loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.onload = () => {
      const google = (globalThis as { google?: GoogleIdentity }).google;
      if (google?.accounts?.id) resolve(google);
      else reject(new Error('Google Identity Services did not load.'));
    };
    script.onerror = () => {
      loading = null;
      reject(new Error('Google Identity Services could not be reached.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Official "Sign in with Google" button. Emits the Google ID token (`credential`); the parent
 * sends it to the API, which verifies it server-side. Emits `unavailable` if Google cannot load.
 */
@Component({
  selector: 'sd-google-sign-in',
  standalone: true,
  template: `<div #host class="google-button"></div>`,
})
export class GoogleSignInButton implements AfterViewInit, OnChanges {
  @Input({ required: true }) clientId!: string;
  @Input() language: Locale = 'fr';
  @Output() readonly credential = new EventEmitter<string>();
  @Output() readonly unavailable = new EventEmitter<void>();

  private readonly zone = inject(NgZone);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private google: GoogleIdentity | null = null;

  ngAfterViewInit(): void {
    loadGoogleIdentity().then(google => {
      this.google = google;
      google.accounts.id.initialize({
        client_id: this.clientId,
        ux_mode: 'popup',
        callback: response => this.zone.run(() => this.credential.emit(response.credential)),
      });
      this.render();
    }).catch(() => this.zone.run(() => this.unavailable.emit()));
  }

  /** Re-render when the language changes so Google's label follows FR/EN. */
  ngOnChanges(): void {
    if (this.google) this.render();
  }

  private render(): void {
    const host = this.host().nativeElement;
    host.replaceChildren();
    this.google?.accounts.id.renderButton(host, {
      type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular',
      logo_alignment: 'left', width: 300, locale: this.language,
    });
  }
}
