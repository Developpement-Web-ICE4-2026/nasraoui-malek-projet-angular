# Academic compliance matrix
| Requirement | Planned evidence | Status |
|---|---|---|
| Reusable components @Input/@Output | `frontend/src/app/language-switch.ts`, `frontend/src/app/service-card/service-card.ts`, `frontend/src/app/user-management/user-row.ts` and their specs | Language switch, public service card and staff account row (`decision`/`roleChange` outputs) use explicit inputs/outputs |
| @if/@for | `frontend/src/app/lab-overview.ts`, `frontend/src/app/catalog-list.ts` and `language-switch.ts` | Verified in standalone views and catalog states |
| Custom pipe | `frontend/src/app/catalog.ts` (`ServiceTitle`), `frontend/src/app/account.ts` (`RoleLabelPipe`) | Bilingual service title and role labels |
| Services + DI | `frontend/src/app/locale.ts`, injected in `app.ts` and `lab-overview.ts` | Verified |
| Route parameters | `frontend/src/app/service-detail.ts` | Public service detail reads the `:slug` route parameter |
| Reactive forms + custom validator | `frontend/src/app/sign-in/sign-in.ts`, `frontend/src/app/service-management/service-management.ts`, `frontend/src/app/account-page/account-page.ts` | Sign-in/registration, service editor, clinic form; slug, Tunisian postal code and phone validators (`account.ts`) |
| HttpClient + complete CRUD | `frontend/src/app/catalog.ts`, `frontend/src/app/service-management/service-management.ts`, `backend/src/catalog.controller.ts` | Service list/detail/create/update/archive |
| Signals | `frontend/src/app/locale.ts` selected language and computed copy | Verified |
| Unit test service + component | Frontend specs; run `npm test` in `frontend` | 8 passed across 6 files |
| Guards + interceptors | `frontend/src/app/auth.guard.ts` (`roleGuard`), `frontend/src/app/auth.interceptor.ts` (token + 401 session interceptors), `backend/src/auth.guard.ts` (`SessionGuard`, `@Authorize`) | Role-based routes; the API enforces the same roles (401/403) and per-clinic ownership |
| Swagger every endpoint | `backend/src/health.controller.ts`, `backend/src/catalog.controller.ts`, `backend/src/auth.controller.ts` | Health and catalog/auth routes documented |
| Swagger screenshot README | `docs/screenshots/foundation/swagger-health.png` | Actual readiness response captured |
| Docker frontend multi-stage Node/Nginx | `frontend/Dockerfile`, `frontend/nginx.conf` | Implemented; clean container run pending because Docker is unavailable on this host |
| Docker backend, compose, dockerignore, env.example | `backend/Dockerfile`, `docker-compose.yml`, both `.dockerignore` files and `.env.example` | Compose parsed; engine verification pending because Docker is unavailable on this host |
| Course org, repo nomenclature, professor collaboration | actual GitHub | Planned |
| Kanban 5 columns, issues, deadlines, assignee | `docs/agile/backlog.json` and generated views | Local board verified; remote board and real deadlines pending |
| Feature branches, regular commits, PRs | `git log --oneline --all` | Local commits and branches verified; remote PRs pending |
| Report PDF, presentation, defense | final deliverables | Planned |

Add actual file paths, test commands, screenshots and PR links during development. Cite external libraries, assets and AI assistance as required; understand and justify all code. No fabricated evidence.
