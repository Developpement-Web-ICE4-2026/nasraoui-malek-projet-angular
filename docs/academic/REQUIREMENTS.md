# Academic compliance matrix
| Requirement | Planned evidence | Status |
|---|---|---|
| Reusable components @Input/@Output | `frontend/src/app/language-switch.ts` and `language-switch.spec.ts` | Verified by unit and browser tests |
| @if/@for | `frontend/src/app/lab-overview.ts` and `language-switch.ts` | @for verified; @if pending |
| Custom pipe | remaining deadline | Planned |
| Services + DI | `frontend/src/app/locale.ts`, injected in `app.ts` and `lab-overview.ts` | Verified |
| Route parameters | cases/:id, portfolio/:id | Planned |
| Reactive forms + custom validator | booking/deadline | Planned |
| HttpClient + complete CRUD | services + portfolio endpoints | Planned |
| Signals | `frontend/src/app/locale.ts` selected language and computed copy | Verified |
| Unit test service + component | `frontend/src/app/locale.spec.ts`, `language-switch.spec.ts`; run `npm test` in frontend | 3 passed |
| Guards + interceptors | roles/auth/error handling | Planned |
| Swagger every endpoint | `backend/src/health.controller.ts`, `backend/test/health.test.mjs` | Current health and readiness routes documented |
| Swagger screenshot README | `docs/screenshots/foundation/swagger-health.png` | Actual readiness response captured |
| Docker frontend multi-stage Node/Nginx | `frontend/Dockerfile`, `frontend/nginx.conf` | Implemented; clean container run pending |
| Docker backend, compose, dockerignore, env.example | `backend/Dockerfile`, `docker-compose.yml`, both `.dockerignore` files and `.env.example` | Compose parsed; engine verification pending |
| Course org, repo nomenclature, professor collaboration | actual GitHub | Planned |
| Kanban 5 columns, issues, deadlines, assignee | `docs/agile/backlog.json` and generated views | Local board verified; remote board and real deadlines pending |
| Feature branches, regular commits, PRs | `git log --oneline --all` | Local commits and branches verified; remote PRs pending |
| Report PDF, presentation, defense | final deliverables | Planned |

Add actual file paths, test commands, screenshots and PR links during development. Cite external libraries, assets and AI assistance as required; understand and justify all code. No fabricated evidence.
