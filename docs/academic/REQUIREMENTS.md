# Academic compliance matrix
| Requirement | Planned evidence | Status |
|---|---|---|
| Reusable components @Input/@Output | `frontend/src/app/language-switch.ts`, `frontend/src/app/service-card/service-card.ts` and their specs | Language switch and public service card use explicit inputs/outputs |
| @if/@for | `frontend/src/app/lab-overview.ts`, `frontend/src/app/catalog-list.ts` and `language-switch.ts` | Verified in standalone views and catalog states |
| Custom pipe | `frontend/src/app/catalog.ts` (`ServiceTitle`) | Bilingual service title selection |
| Services + DI | `frontend/src/app/locale.ts`, injected in `app.ts` and `lab-overview.ts` | Verified |
| Route parameters | `frontend/src/app/service-detail.ts` | Public service detail reads the `:slug` route parameter |
| Reactive forms + custom validator | `frontend/src/app/admin-login/admin-login.ts`, `frontend/src/app/service-management/service-management.ts` | Staff sign-in and service editor; slug validator |
| HttpClient + complete CRUD | `frontend/src/app/catalog.ts`, `frontend/src/app/service-management/service-management.ts`, `backend/src/catalog.controller.ts` | Service list/detail/create/update/archive |
| Signals | `frontend/src/app/locale.ts` selected language and computed copy | Verified |
| Unit test service + component | Frontend specs; run `npm test` in `frontend` | 8 passed across 6 files |
| Guards + interceptors | `frontend/src/app/auth.guard.ts`, `frontend/src/app/auth.interceptor.ts`, `backend/src/demo-staff.guard.ts` | Staff route and API writes fail closed outside local demo mode |
| Swagger every endpoint | `backend/src/health.controller.ts`, `backend/src/catalog.controller.ts`, `backend/src/auth.controller.ts` | Health and catalog/auth routes documented |
| Swagger screenshot README | `docs/screenshots/foundation/swagger-health.png` | Actual readiness response captured |
| Docker frontend multi-stage Node/Nginx | `frontend/Dockerfile`, `frontend/nginx.conf` | Implemented; clean container run pending because Docker is unavailable on this host |
| Docker backend, compose, dockerignore, env.example | `backend/Dockerfile`, `docker-compose.yml`, both `.dockerignore` files and `.env.example` | Compose parsed; engine verification pending because Docker is unavailable on this host |
| Course org, repo nomenclature, professor collaboration | actual GitHub | Planned |
| Kanban 5 columns, issues, deadlines, assignee | `docs/agile/backlog.json` and generated views | Local board verified; remote board and real deadlines pending |
| Feature branches, regular commits, PRs | `git log --oneline --all` | Local commits and branches verified; remote PRs pending |
| Report PDF, presentation, defense | final deliverables | Planned |

Add actual file paths, test commands, screenshots and PR links during development. Cite external libraries, assets and AI assistance as required; understand and justify all code. No fabricated evidence.
