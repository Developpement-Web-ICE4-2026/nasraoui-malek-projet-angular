# Angular concepts for the defense

## Demonstrate the foundation

Open the overview in a fresh browser profile. French is the default. Tab to the skip link and press Enter, switch to English using the keyboard, then refresh. Point out the changed page language in the document inspector and the persisted preference in local storage.

| Concept | Source and example | Explain it aloud |
|---|---|---|
| Standalone component | `frontend/src/app/app.ts` imports `RouterOutlet` and `LanguageSwitch`. | The component declares its own template dependencies. The outer shell stays mounted as the router selects page content. |
| Explicit inputs and outputs | `frontend/src/app/language-switch.ts` declares `@Input() label`, a required selected value and `@Output() languageChange`. | The parent provides the current value. A button emits the user's choice. The parent decides how to apply it, so the switch can also be used in a portal. |
| Control flow | `@for (option of languages; track option.code)` in the switch. | Angular renders one control per language and identifies it with a stable key. The overview also loops over translated workflow descriptions. |
| Service and dependency injection | `inject(LanguageService)` in the shell and overview. | A root provider supplies one shared instance for both components. Angular injects the document into the service so the selected language also reaches assistive technology. |
| Signals | `selected.asReadonly()` and `computed(() => copy[this.selected()])` in `frontend/src/app/locale.ts`. | A language change invalidates the derived copy. Components read the result in their templates; the service owns updates and persistence. |
| Routing | `provideRouter` in `frontend/src/main.ts`. | The empty path renders the laboratory overview inside the outlet. Unknown paths redirect to that route. |
| Component and service tests | `frontend/src/app/language-switch.spec.ts` and `locale.spec.ts`. | TestBed provides real Angular inputs, outputs and injected services. Browser tests separately exercise keyboard behavior, routing and persistence after a reload. |

## Concepts scheduled in later slices

The following are proposed examples. Implementation evidence belongs in [the requirements matrix](REQUIREMENTS.md) as each slice lands.

| Concept | Intended use and example | Defense point |
|---|---|---|
| Conditional rendering | SD-028, `@if (cases().length) { … }` | Distinguish populated lists from loading, empty and error states. |
| Custom pipe | SD-029, `dueAt \| remainingTime` | Reuse presentation logic for a production deadline. Test boundary dates. |
| Route parameters | SD-028, `cases/:id` | The parameter selects a case. The API checks clinic ownership before returning it. |
| Reactive forms and validation | SD-023, `new FormControl('', Validators.required)` and a booking validator | The form model tracks inputs and errors. The backend independently validates the request and atomically claims the slot. |
| HttpClient and CRUD | SD-012/019, `http.patch('/api/v1/services/' + id, changes)` | A typed service loads and mutates catalog records. Use GET, POST, PATCH and DELETE according to their semantics. |
| Role-based guards | SD-017, `canActivate: [staffGuard]` | A guard controls navigation. Separate backend role and ownership checks protect the data. |
| HTTP interceptors | SD-017, `withInterceptors([authInterceptor, errorInterceptor])` | Register cross-cutting request handling once and limit credentials to the application API. |

## Questions to practice

- How does switching the language update both the heading and the browser's accessibility language?
- What happens when a browser disables local storage? The current language remains in the service signal for the visit.
- What does the health endpoint prove? It demonstrates that the Nest application accepts HTTP requests under the versioned prefix. Database readiness will require its own check after SD-007.
