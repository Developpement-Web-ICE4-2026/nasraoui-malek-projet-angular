# Academic compliance matrix
| Requirement | Planned evidence | Status |
|---|---|---|
| Reusable components @Input/@Output | `frontend/src/app/language-switch.ts`, `frontend/src/app/service-card/service-card.ts`, `frontend/src/app/user-management/user-row.ts`, `frontend/src/app/appointment-card/appointment-card.ts`, `frontend/src/app/staff-tabs.ts` and their specs | Language switch, service card, staff account row, appointment card (`cancel`/`decision` outputs) and shared staff tabs use explicit inputs/outputs |
| @if/@for | `frontend/src/app/lab-overview.ts`, `frontend/src/app/catalog-list.ts` and `language-switch.ts` | Verified in standalone views and catalog states |
| Custom pipe | `frontend/src/app/catalog.ts` (`ServiceTitle`), `frontend/src/app/account.ts` (`RoleLabelPipe`), `frontend/src/app/booking.ts` (`LabDatePipe`) | Bilingual service title, role labels, dates always shown in Africa/Tunis |
| Services + DI | `frontend/src/app/locale.ts`, injected in `app.ts` and `lab-overview.ts` | Verified |
| Route parameters | `frontend/src/app/service-detail.ts` | Public service detail reads the `:slug` route parameter |
| Reactive forms + custom validator | `frontend/src/app/sign-in/sign-in.ts`, `frontend/src/app/service-management/service-management.ts`, `frontend/src/app/account-page/account-page.ts` | Sign-in/registration, service editor, clinic form, booking request and slot form; slug, Tunisian postal code/phone validators (`account.ts`), `futureLabSlotValidator` group validator (`booking.ts`) |
| HttpClient + complete CRUD | `frontend/src/app/catalog.ts`, `frontend/src/app/service-management/service-management.ts`, `backend/src/catalog.controller.ts` | Service list/detail/create/update/archive; availability slots full CRUD (`booking.controller.ts`, `appointment-management.ts`) with create/edit/delete through the UI |
| Signals | `frontend/src/app/locale.ts` selected language and computed copy | Verified |
| Unit test service + component | Frontend specs; run `npm test` in `frontend` | 25 passed across 11 files (10 Dec 2026), incl. `booking.spec.ts` (service + pipe + validator) and `appointment-card.spec.ts` |
| Guards + interceptors | `frontend/src/app/auth.guard.ts` (`roleGuard`), `frontend/src/app/auth.interceptor.ts` (token + 401 session interceptors), `backend/src/auth.guard.ts` (`SessionGuard`, `@Authorize`) | Role-based routes; the API enforces the same roles (401/403) and per-clinic ownership |
| Swagger every endpoint | `backend/src/health.controller.ts`, `backend/src/catalog.controller.ts`, `backend/src/auth.controller.ts` | Health, catalog, auth, users, availability, appointments and outbox routes documented (DTOs, params, 400/401/403/404/409) |
| Swagger screenshot README | `docs/screenshots/foundation/swagger-health.png` | Actual readiness response captured |
| Docker frontend multi-stage Node/Nginx | `frontend/Dockerfile`, `frontend/nginx.conf` | Implemented; clean container run pending because Docker is unavailable on this host |
| Docker backend, compose, dockerignore, env.example | `backend/Dockerfile`, `docker-compose.yml`, both `.dockerignore` files and `.env.example` | Compose parsed; engine verification pending because Docker is unavailable on this host |
| Course org, repo nomenclature, professor collaboration | actual GitHub | Planned |
| Kanban 5 columns, issues, deadlines, assignee | `docs/agile/backlog.json` and generated views | Local board verified; remote board and real deadlines pending |
| Feature branches, regular commits, PRs | `git log --oneline --all` | Local commits and branches verified; remote PRs pending |
| Report PDF, presentation, defense | final deliverables | Planned |

Add actual file paths, test commands, screenshots and PR links during development. Cite external libraries, assets and AI assistance as required; understand and justify all code. No fabricated evidence.

11 Dec 2026 SD-026 evidence: `case-submission/case-submission.ts` is a standalone child of `account-page.ts`, with explicit clinic `@Input`s, `@if/@for`, Signals and a reactive form. `cases.ts` provides DI/HttpClient and `futureCaseDateValidator`; the catalog's `ServiceTitle` pipe is reused. Two focused component/service/validator tests passed; baseline 26 tests passed before edits. Backend `cases.test.mjs` passed authorization and validation checks. Chrome case flow passed at 375/768/1440 and FR/EN; screenshots in `docs/screenshots/cases/`. This is submission/read API evidence, not case CRUD, transitions/history or the SD-029 deadline pipe.
