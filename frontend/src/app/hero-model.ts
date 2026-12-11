import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { LanguageService } from './locale';

/** A display-only licensed plaster cast. The source STL is kept outside the public build. */
@Component({
  selector: 'sd-hero-model', standalone: true,
  template: `
    <div class="model-stage" #stage tabindex="0" [attr.aria-label]="locale.language() === 'fr' ? 'Modèle interactif d’un moulage dentaire' : 'Interactive model of a dental cast'" role="img">
      @if (loading()) { <p class="model-message" role="status">{{ locale.language() === 'fr' ? 'Préparation du modèle…' : 'Preparing model…' }}</p> }
      @if (failed()) { <p class="model-message">{{ locale.language() === 'fr' ? 'Modèle 3D indisponible sur cet appareil.' : '3D model unavailable on this device.' }}</p> }
    </div>
    <div class="model-toolbar">
      <span>{{ locale.language() === 'fr' ? 'Glisser ou utiliser les flèches pour tourner · défiler pour zoomer' : 'Drag or use arrow keys to rotate · scroll to zoom' }}</span>
      <button type="button" (click)="reset()">{{ locale.language() === 'fr' ? 'Réinitialiser la vue' : 'Reset view' }}</button>
    </div>
    <p class="model-credit">{{ locale.language() === 'fr' ? '« Plaster cast of teeth » : Artec Group, CC BY 3.0. Modèle simplifié pour l’affichage.' : '“Plaster cast of teeth”: Artec Group, CC BY 3.0. Model simplified for display.' }} <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">{{ locale.language() === 'fr' ? 'Licence' : 'License' }}</a></p>
  `,
  styles: `.model-stage{position:relative;width:100%;height:clamp(25rem,48vw,42rem);overflow:hidden}.model-stage canvas{display:block;width:100%;height:100%;touch-action:none}.model-message{position:absolute;inset:0;display:grid;place-items:center;color:#ecf3ec}.model-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;font-size:.84rem;color:#e7f0ea}.model-toolbar button{min-height:44px;padding:.5rem .75rem;color:#fff;background:transparent;border:1px solid #9fcdb9;border-radius:6px}.model-toolbar button:hover{background:#ffffff20}.model-credit{margin-top:.7rem;font-size:.78rem;line-height:1.5;color:#cce2d4}.model-credit a{text-underline-offset:.2em}`,
})
export class HeroModel implements AfterViewInit, OnDestroy {
  @ViewChild('stage', { static: true }) private stage!: ElementRef<HTMLDivElement>;
  readonly locale = inject(LanguageService);
  readonly loading = signal(true);
  readonly failed = signal(false);
  private cleanup: (() => void) | null = null;
  private resetView: (() => void) | null = null;
  private destroyed = false;

  ngAfterViewInit(): void { void this.start(); }
  ngOnDestroy(): void { this.destroyed = true; this.cleanup?.(); }
  reset(): void { this.resetView?.(); }

  private async start(): Promise<void> {
    try {
      const [three, { STLLoader }, { OrbitControls }] = await Promise.all([
        import('three'), import('three/addons/loaders/STLLoader.js'), import('three/addons/controls/OrbitControls.js'),
      ]);
      if (this.destroyed) return;
      const host = this.stage.nativeElement;
      const scene = new three.Scene();
      const camera = new three.PerspectiveCamera(36, 1, .1, 100);
      const renderer = new three.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = three.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      host.appendChild(renderer.domElement);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = .06;
      controls.autoRotate = false;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      controls.enablePan = false;
      controls.listenToKeyEvents(host);
      controls.minDistance = 4.7;
      controls.maxDistance = 12;
      const ambient = new three.HemisphereLight(0xffffff, 0x245246, 1.25);
      const key = new three.DirectionalLight(0xfff8e8, 2.1); key.position.set(3, 5, -5);
      const rim = new three.DirectionalLight(0x9ad9c0, .8); rim.position.set(-4, 1, 4);
      scene.add(ambient, key, rim);
      const material = new three.MeshPhysicalMaterial({ color: 0xe9e3d7, roughness: .48, metalness: 0, clearcoat: .12, clearcoatRoughness: .5, side: three.DoubleSide });
      const observer = new ResizeObserver(() => {
        const width = host.clientWidth, height = host.clientHeight;
        if (!width || !height) return;
        camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height);
      });
      observer.observe(host);
      let geometry: import('three').BufferGeometry | null = null;
      let mesh: import('three').Mesh | null = null;
      let lastFrame = performance.now();
      const visibility = () => {
        if (document.hidden) renderer.setAnimationLoop(null);
        else {
          lastFrame = performance.now();
          renderer.setAnimationLoop(() => {
            const now = performance.now();
            const elapsed = Math.min((now - lastFrame) / 1000, .05);
            lastFrame = now;
            if (mesh && !reducedMotion.matches) mesh.rotation.y += elapsed * .16;
            controls.update(); renderer.render(scene, camera);
          });
        }
      };
      document.addEventListener('visibilitychange', visibility);
      this.cleanup = () => {
        observer.disconnect(); document.removeEventListener('visibilitychange', visibility);
        renderer.setAnimationLoop(null); controls.dispose(); geometry?.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
      geometry = await new STLLoader().loadAsync('/models/plaster-cast-hero.stl');
      if (this.destroyed) { geometry.dispose(); return; }
      geometry.computeBoundingBox(); geometry.center(); geometry.computeVertexNormals();
      const bounds = geometry.boundingBox!;
      const size = new three.Vector3(); bounds.getSize(size);
      mesh = new three.Mesh(geometry, material);
      // The scan's longest axis is Z; present it horizontally as a dental arch.
      mesh.rotation.y = Math.PI / 2;
      mesh.scale.setScalar(3.9 / Math.max(size.x, size.y, size.z));
      scene.add(mesh);
      const defaultPosition = new three.Vector3(5.5, 2.4, 6.3);
      camera.position.copy(defaultPosition); camera.lookAt(0, 0, 0);
      this.resetView = () => { mesh!.rotation.y = Math.PI / 2; camera.position.copy(defaultPosition); controls.target.set(0, 0, 0); controls.update(); };
      visibility(); this.loading.set(false);
    } catch {
      this.loading.set(false); this.failed.set(true); this.cleanup?.();
    }
  }
}
