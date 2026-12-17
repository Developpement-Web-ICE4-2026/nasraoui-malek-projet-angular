# SelmiDental — Shared project context

> 17 December 2026 academic sprint checkpoint: `fix/academic-swagger-assets` adds explicit hosted Swagger static-asset inclusion, descriptive OpenAPI parameters and a Chrome-rendered Swagger check/screenshot. Local Angular build (28 tests), API build (5 tests), Swagger Chrome and Compose config passed. Fresh Compose runtime is blocked by the stopped Docker engine; database-backed regression and hosted Preview verification remain open. No remote, deployment or production data changed. See `docs/academic-compliance.md` and `docs/agile/GITHUB-PUBLICATION-PLAN.md`. Earlier history below remains as recorded.

> Purpose: compact handoff between Claude Code, Codex and the project owner. Read this first in a new session. It records durable decisions and the latest reported progress, not a replacement for the backlog or source code.
>
> Current checkpoint (15 December 2026): Sprint 6.6 marketing redesign is implemented and deployed to a full-app Vercel Preview. Its deployment-specific Share link is accessible without Vercel authentication; private SelmiDental routes retain app authentication and the direct API Preview retains Vercel SSO. Production still serves the earlier design. Academic Docker remains independent; Sprint 7 is untouched. Older entries below are chronological history.

## 1. Project and scope

- Brand: **SelmiDental** (not SelmiDental.space). Proposed future domain: `selmidental.space`; purchase postponed.
- Existing Tunisian dental prosthetics laboratory; individual university Angular project first, professional rollout after approval.
- Replace paper/notebook management with a bilingual (French default, English available) public website, dentist portal and staff workspace.
- Lab collects physical impressions and delivers finished prostheses; also accepts digital scans. No billing, invoicing or payments in current scope.
- Technology showcase: zirconia, CAD/CAM, dental CAD, milling, two resin printers and intraoral scanning. Exact equipment models deferred; supplied equipment photos are development references, not confirmed models or licensed production assets.
- Main modules: public services/technology, contact, authentication, portfolio/STL, appointments, clients/clinics, dental cases, collection/delivery, notifications/newsletters, dashboard.

## 2. Decisions to preserve


| ID | Decision | Status / rationale |
|---|---|---|
| D01 | Installed Angular 22.2.2, TypeScript 6.0.3, standalone components, Signals, reactive forms, HttpClient, routing and explicit `@Input`/`@Output` | Verified manifests on 11 Dec; older Angular 20 target was stale. Existing versions and lockfiles preserved. |
| D02 | NestJS REST API, Prisma, PostgreSQL, versioned `/api/v1` and Swagger UI | Existing foundation; do not replace with a different stack. |
| D03 | Local-first development with PostgreSQL; Docker Compose includes MinIO and Mailpit | Fresh Compose startup and smoke test passed on 11 Dec; repeat on another clean machine for course acceptance. |
| D04 | Vercel + Neon for proposed cloud hosting, R2 object storage, Resend email | Academic Compose and professional online environments remain independent. Hosted full-app work requires persistent sessions, serverless API, private storage and explicit release approval. Verify commercial terms and health-data requirements before launch. |
| D05 | Google sign-in for production; local-only demo authentication during development | Four roles: ADMIN (technical), STAFF (lab operations), CLIENT (verified dentist), USER (registered visitor). Default USER; staff approval for CLIENT; privileged assignment restricted. Enforce on server. |
| D06 | Preserve approved SD monogram and wordmark | Emerald cinematic public site; clean ivory staff/client UI. Use existing assets, not regenerated logos. Palette: #0B1F1A, #0F6B57, #8FCAB1, #F6F7F4, #0A0A0A. Manrope proposed; system sans-serif currently used as fallback. |
| D07 | Bilingual dynamic catalog and portfolio | Staff-editable content; published-only public records. No invented equipment specs or business claims. Three.js STL viewer planned. |
| D08 | Appointment booking uses staff-managed availability and approval | Atomic reservation; prevent double booking. Demo assumptions: 30-minute slots, 24-hour pending hold; require lab confirmation. |
| D09 | Dental case lifecycle with history and logistics | Request → collection (if applicable) → received → production → quality control → ready → out for delivery → delivered. Digital cases may skip collection. |
| D10 | Private dental data must stay separate from public media | Fictional data only for development; enforce ownership, authorization, private storage and secure temporary access. No real patient files until legal/privacy/hosting review. |
| D11 | Marketing newsletters are opt-in | Unsubscribe, separate transactional mail, no actual external sends without approval. |
| D12 | Local Git and Agile backlog until course GitHub access | Genuine commits, dates, branches and eventual PRs; no fabricated history or progress. |
| D13 | Efficient sprint-by-sprint coding | Reuse foundation, targeted tests, concise output, no repeat setup or broad audits unless needed. Stop at sprint boundary for review. |

## 3. Latest confirmed backlog snapshot

**21 / 44 issues are `En revue`; none is formally complete.** This is an equal-item count, not an effort measure. Sprint 6 issues await owner/course review.

Current milestone: **academic compliance and online deployment planning** on `feature/sd-039-online-plan`. Sprint 6 case features remain in review. The homepage uses a 3D cast; the deferred Sprint 4 portfolio viewer/CRUD is still open. SD-013 technology editing and SD-014 contact remain open.

| Issue | Work | Latest reported status / evidence |
|---|---|---|
| SD-001 | Requirements and release boundaries | In progress in earlier backlog; lab confirmation pending. |
| SD-002 | Brand and design system | In progress in earlier backlog; logo approved, equipment image rights pending. |
| SD-003 | Repository and Kanban | Local board of 44 items validated; course GitHub access pending. |
| SD-004 | Skills and MCPs | Six skills discovered in Codex; Playwright and Context7 handshakes verified. Hosted OAuth pending. Claude availability not yet verified. |
| SD-005 | UML and data model | Use cases, classes, deployment, booking sequence, lifecycle and ERD prepared; lab review pending. |
| SD-006 | Angular/NestJS scaffold | En revue — strict standalone Angular, running API, pinned manifests and lockfiles. |
| SD-007 | PostgreSQL/Prisma | En revue — migration and seed repeatable; database readiness HTTP 200. |
| SD-008 | Docker Compose | In progress — six-service Compose and Dockerfiles statically validated; runtime test blocked. |
| SD-009 | Swagger and API conventions | En revue — Swagger executes health endpoint. |
| SD-010 | FR/EN shell | En revue — language persistence, navigation and browser tests. |
| SD-011 | Homepage and about page | En revue — premium responsive 3D hero, illustrative technology photos, bilingual laboratory page; Chrome screenshots at 375/768/1440 px. Visual approval and image rights pending. |
| SD-012 | Services CRUD | En revue — public catalog, protected staff editing/archive, curated cover and multiple gallery photos; focused DB and Chrome tests passed. Arbitrary uploads are not part of this milestone. |
| SD-013 | Technology showcase and CRUD | Backlog — visual photo showcase added, but editable technology records remain open. |
| SD-014 | Contact form and acknowledgment | Backlog — deferred when Sprint 3 started; still open. |
| SD-015 | Google identity and local demo login | En revue — DB-backed local login/registration, scrypt, 429 throttling, local-only; server Google ID-token verifier tested with local keys. Owner reports real Google sign-in works. Client ID and selected owner email remain only in ignored `backend/.env.local`. |
| SD-016 | Roles and client verification | En revue — USER default, verification request, staff approve/reject → CLIENT, ADMIN-only role changes (no ADMIN grant, no self-change), audit events. |
| SD-017 | Guards and interceptors | En revue — Angular `roleGuard`, token + 401 session interceptors; API `SessionGuard`/`@Authorize` with 401/403. |
| SD-018 | Clinic and profile management | En revue — `/compte` page, own-clinic API, membership check on `/clinics/:id` (IDOR test), Tunisian postal/phone validators. |
| SD-022 | Availability slots | En revue — staff CRUD `/availability`, exclusion constraint (no overlap), only free slots editable/deletable, Tunis-time UI `/admin/rendez-vous`. |
| SD-023 | Request and reserve slot | En revue — row lock + partial unique index; 6 concurrent requests → 1 wins; 24 h hold (or slot start), lazy expiry, max 3 open per user; page `/rendez-vous`. |
| SD-024 | Decisions | En revue — accept/reject/reschedule/cancel, slots locked in ID order, rollback on occupied target, `AppointmentEvent` history, 403 for non-owners. |
| SD-025 | Email adapter | En revue — `EmailOutbox` (unique eventKey, retry, failure visible), FR/EN templates without free text, SMTP adapter local-only. Real Mailpit delivery not verified (no Docker). |
| SD-035 | Angular component/service unit tests | En revue — required minimum reportedly satisfied. |
| SD-039 | Neon/Vercel development preview | In progress — protected Angular Preview deployed at `https://selmidental-preview-dxiqrytat-selmi-dental.vercel.app/`; no backend, Neon connection, or public access. |

Other issues: consult `docs/agile/backlog.json`; do not assume completion merely because a prompt was created. Earlier snapshot statuses for SD-001–005 are carried forward only as context; verify the live board. No Sprint 3 completion is confirmed.

## 4. Sprint roadmap

| Sprint | Issues | Scope / state |
|---|---|---|
| 0 | SD-001–005 | Initiation — local preparations done in part; approvals/access remain. |
| 1 | SD-006–010 | Foundation — 4/5 in review; Docker pending. |
| 2 | SD-011–014 | Marketing — 2/4 in review; SD-013/014 still open. |
| 3 | SD-015–018 | Auth — 3/4 in review; SD-015 awaits real Google sign-in verification. |
| 4 | SD-019–021 | Portfolio CRUD, STL viewer, object storage — skipped for now at owner's request (3D deferred); pending. |
| 5 | SD-022–025 | Slots, booking, decisions, email adapter — 4/4 in review; Mailpit runtime passed locally. |
| 6 | SD-026–029 | Dental cases, history, dentist portal, deadline pipe/dashboard — 4/4 in review. |
| 7 | SD-030–034 | Logistics, newsletter, analytics — pending. |
| 8 | SD-035–039 | Quality/deployment — unit test task in review, cloud setup partial; remaining acceptance pending. |
| 9 | SD-040–043 | README/traceability, report, defense, launch — pending. |
| 10 | SD-044 | Optional QR tracking and printable case sheet — deferred. |

## 5. Environment and demonstration

| Entry | Address / detail |
|---|---|
| Angular homepage | `http://127.0.0.1:4200/` |
| About | `http://127.0.0.1:4200/laboratoire` |
| Service example | `http://127.0.0.1:4200/services/zirconia` (requires seed data) |
| Sign-in / registration | `http://127.0.0.1:4200/connexion` (`/admin/login` redirects here) |
| Dentist account | `http://127.0.0.1:4200/compte` |
| Services management | `http://127.0.0.1:4200/admin/services` |
| Accounts and verification | `http://127.0.0.1:4200/admin/utilisateurs` |
| Book an appointment (USER/CLIENT) | `http://127.0.0.1:4200/rendez-vous` |
| Slots, requests, email outbox (staff) | `http://127.0.0.1:4200/admin/rendez-vous` |
| Swagger | `http://127.0.0.1:5000/swagger` |
| DB readiness | `http://127.0.0.1:5000/api/v1/health/ready` |
| PostgreSQL | 17.12, `127.0.0.1:5433`, dedicated application login. |
| Native Windows cluster | `%LOCALAPPDATA%/SelmiDentalDemo/pg17` |
| Native pg_ctl directory | `.tools/postgres-distribution/package/native/bin` |

Use the current README for startup commands. Servers must be running; these URLs are not evidence they are currently live. Local staff/admin login uses `APP_MODE=local`, `DEMO_STAFF_EMAIL`/`DEMO_STAFF_PASSWORD` and optional `DEMO_ADMIN_EMAIL`/`DEMO_ADMIN_PASSWORD` (12–128 characters) in ignored `backend/.env.local`; anyone can self-register as `USER` at `/connexion` in local mode. Never reuse a Google password or commit secret values. Browser test identity was ephemeral.

### Latest checks (11 December 2026, Sprint 6 start)

- Before edits: frontend `npm test` **26/26** in 11 files; backend `npm test` **4/4**; backend `npm run test:db` **3/3** (catalog/auth/booking). These reverify earlier local work, not every manual acceptance criterion.
- After edits: both `npm run build` commands passed; backend `npm run test:cases` **1/1**; frontend `npm test -- --include=src/app/case-submission/case-submission.spec.ts` **2/2**; `npm run e2e -- e2e/cases.spec.ts` **1/1** in Chrome (ports 4230/5130), FR/EN and 375/768/1440 px.
- Migration `0004_case_submission` applied to the verified local database. Screenshots: `docs/screenshots/cases/` (actual element captures).
- Browser fixture initially failed (unsupported registration `locale` field); fixed fixture, focused rerun passed. An initial local-target shell check had quoting syntax error; corrected stdin check passed before migration. No failed command is counted as a pass.
- Owner asks to minimize tests/token use: narrow reads and output; rerun only affected checks. Full regression suites were not repeated after changes. Compose/Mailpit passed later; cloud and external OAuth were not retested in this sprint.

### Historical test results (10 December 2026, Sprint 5)

- Angular production build: passed.
- Frontend `npm test`: 25 tests across 11 files passed.
- Backend `npm test`: 4 HTTP/contract tests passed.
- Database-backed `npm run test:db` (catalog + auth + booking suites): 3/3 passed; booking suite also passed 3 consecutive runs.
- `npm run e2e`: 19 Chrome Playwright tests passed (`PW_CHANNEL=chrome`, `E2E_WEB_PORT=4220`, `E2E_API_PORT=5120`) at 375/768/1440 px, incl. staff publishes slots → dentist books → staff accepts → reschedules → cancels → deletes slots. Bundled Chromium is not installed; use installed Chrome.
- Screenshots: `docs/screenshots/auth/`, `docs/screenshots/booking/`.
- Email: tested against an in-test SMTP server only; set `SMTP_HOST`/`SMTP_PORT` in `backend/.env.local` to use a local Mailpit. Without it, outbox rows stay `PENDING`.
- Migrations and seed each ran twice; second migration found none pending and service count remained one.
- Reported minimum ivory-on-darkened-hero contrast: 5.02:1.
- Screenshots: `docs/screenshots/foundation/` (including `laboratory-1440.png` and `staff-1440.png`).
- Docker runtime and real cloud deployments: **not verified**.

## 6. Blockers / external services

| Item | Latest state / next action |
|---|---|
| Docker / WSL | Fresh-volume Compose startup and `test/docker-smoke.mjs` passed on 11 Dec, including Mailpit delivery. Repeat on a second clean machine for course acceptance. |
| GitHub | Professor's course-org access pending; keep local Git, local board, real feature branches and commits. |
| Neon | Project `raspy-bar-86741297`, org `org-soft-sky-16702639`. Development branch `selmidental-dev` returned `SELECT 1`; reported expiration **17 Dec 2026 20:20 Tunis time**. Verify/extend or recreate a development branch if needed; local API still uses local DB. |
| Vercel | Project `selmidental-preview` has a READY, SSO-protected frontend Preview. First-deployment Production bootstrap has no domain alias. No backend/Neon integration; hosted MCP OAuth remains pending. |
| Cloudflare R2 | Account created; storage integration not verified. |
| Resend / Google Cloud | Resend integration is pending. Owner reports Google sign-in restored. Keep OAuth configuration in ignored local environment files; no production OAuth recheck in this sprint. |
| Domain | Not purchased; defer. |
| Lab approvals | Workflow, booking assumptions, equipment/photo rights, privacy and commercial cloud arrangements before real launch. |

## 7. Academic non-negotiables

- Reusable components and explicit `@Input`/`@Output`, structural directives (`@if`/`@for`), at least one custom pipe, services/DI, routing with parameters, reactive forms with custom validator, HttpClient, Signals, at least one component and one service unit test.
- Full CRUD for at least two entities; document endpoint and delete/archive behavior and verify through UI/API. Do not infer all Angular requirements are complete from existing catalog alone.
- Bonus: Guards and Interceptors, with backend authorization independently enforced.
- Swagger descriptions, parameters, request bodies, response codes and real README screenshot.
- Frontend multi-stage Node/Nginx Dockerfile, API Dockerfile, Compose, .dockerignore, .env.example, one-command clean launch without external credentials.
- Course repo naming/organization, five-state Kanban, Issues/PRs, real regular commits, report PDF, presentation and individual defense. Cite sources and document AI-assisted work appropriately.

## 8. Next action

1. Review the hosted full-app plan in `docs/deployment/PROFESSIONAL-PLAN.md`; keep the protected Preview and Compose academic stack separate. No public working-app URL exists yet.
2. Implement and verify the hosted API, database, persistent sessions and private storage in isolated development before requesting deployment approval. Use only synthetic records; keep external mail disabled pending approval.
3. Review Sprint 6 and marketing visuals; keep SD-013/014 and SD-019/020 deferred. Stop before Sprint 7 or additional 3D work.

## 9. Where to read and what to update

| File | Responsibility |
|---|---|
| `context.md` | Compact cross-agent handoff: current snapshot, durable decisions, blockers, next step. |
| `AGENTS.md` / `CLAUDE.md` | Persistent agent instructions; keep concise, optionally reference this file. |
| `DEVELOPMENT-STATUS.md` | Detailed implementation status and test evidence. |
| `docs/agile/backlog.json` | Authoritative editable issue data. |
| `docs/agile/BACKLOG.md`, `docs/agile/backlog.csv` | Generated views; regenerate via `python docs/agile/render_backlog.py`. |
| `docs/setup/ENVIRONMENT-STATUS.md` | Tools, skills, MCPs and account setup. |
| `PRODUCT.md`, `DESIGN.md`, `SECURITY.md` | Functional requirements, visual rules, security constraints. |
| `docs/architecture/diagrams.md` | Architecture/UML diagrams; consult other architecture files as needed. |
| `README.md` | Actual startup instructions and reproducibility. |
| `prompts/` | Sprint-specific instructions; a prompt is not evidence a sprint is done. |

## 10. Handoff protocol (every completed task/sprint)

- Read this file first; verify relevant live files, not the whole repository. Read only applicable sections of persistent instructions and specifications.
- Use one coding agent per working tree. Reuse dependencies and existing patterns. Owner preference (11 Dec): minimize tests and token use; narrow reads, concise tool output, no repeated passing checks unless a relevant change or failure warrants them. Retain essential authorization and required UI checks.
- Update `backlog.json` (and regenerate views), `DEVELOPMENT-STATUS.md` and this file with the actual outcome. Use the real Git commit and actual test results, not planned results. Preserve prior decisions unless deliberately superseded and record why.
- Keep this handoff compact: replace stale status instead of appending long logs; detailed evidence stays in the status and test files.
- Before a new session, record current branch/commit, validated issues, next issue, any dirty files/blockers and test commands/results. Fresh context does not reset usage limits.
- Never commit secrets, actual patient data or fabricated progress. No paid/destructive/production actions or external sends without approval.

### Decision/change log template

| Date | Decision or change | Reason | Affected issues/files |
|---|---|---|---|
| 2026-12-10 | Baseline handoff created from owner-provided status; Sprint 2 remaining work retained. | Avoid repeating setup when switching agents. | `context.md`, SD-013, SD-014 |
| 2026-12-10 | Sprint 3 started before SD-013/014 were finished. | Owner request. | SD-013–018 |
| 2026-12-10 | Users stored in PostgreSQL with `(provider, providerSubject)` as identity; sessions stay in-memory bearer tokens; the role is re-read on each request. | Role changes apply immediately; no token in web storage (D05, SECURITY.md). | SD-015–017, `backend/src/session.service.ts` |
| 2026-12-10 | ADMIN/STAFF exist only as env bootstrap accounts in local mode; ADMIN cannot be granted through the API. | Never a public admin bootstrap; prevents escalation. | SD-016, `auth.service.ts`, `users.controller.ts` |
| 2026-12-10 | Staff login moved from `/admin/login` to `/connexion` (redirect kept); logout moved to `POST /auth/logout`. | One sign-in for all four roles. | SD-015, SD-017 |
| 2026-12-10 | Sprint 5 started; Sprint 4 skipped for now. | Owner request ("skip the 3D parts"). | SD-019–025 |
| 2026-12-10 | DB sessions forced to `TimeZone=UTC`; booking tables use `timestamptz`; raw SQL returns no timestamps. | Prisma 7.10 pg adapter drops offsets: values were shifted 1 h on this server (zone Africa/Lagos). | `database.service.ts`, `booking.service.ts` |
| 2026-12-10 | Booking integrity enforced in the DB (exclusion constraint, partial unique index) plus row locks; lazy hold expiry, no timers. | Concurrency-safe and serverless-compatible (ARCHITECTURE.md). | SD-022–024, migration `0003_booking_outbox` |
| 2026-12-10 | Email via outbox + own minimal SMTP client (no new dependency), local mode only. | Idempotency/failure visibility; no real sends without approval (D11). | SD-025, `mail.service.ts` |
| 2026-12-10 | Google sign-in button + `GOOGLE_ADMIN_EMAIL` owner bootstrap (env-only, verified Google email). Supersedes "ADMIN only via local env accounts" for the owner's Google account. | Owner asked to sign in with Gmail; local demo logins kept failing because port 4200 was an old static server (Codex `python -m http.server`) and 5000 an outdated API. | SD-015, `auth.service.ts`, `google-sign-in.ts` |
| 2026-12-10 | Playwright ports configurable (`E2E_WEB_PORT`, `E2E_API_PORT`); proxy is now `proxy.e2e.conf.mjs`. | Earlier dev servers were blocking the default ports. | `frontend/playwright.config.ts` |
| 2026-12-11 | Owner-supplied Google OAuth client ID saved only in ignored `backend/.env.local`; API restarted and config endpoint/button verified. | Enable real Google sign-in without committing local configuration. | SD-015, `backend/.env.local` |
| 2026-12-11 | Real Google popup returned `Error 400: origin_mismatch` from `http://localhost:4200`. | Correct the Authorized JavaScript origins on the Google Cloud OAuth web client before retry. | SD-015, `context.md` |
| 2026-12-11 | Owner confirmed Google OAuth and appointment booking work; SD-015 moved to `En revue`. | Update status after successful manual browser flow; keep Mailpit/Docker verification explicitly pending. | SD-015, SD-022–025, `context.md` |
| 2026-12-11 | Started Sprint 6 with SD-026 submission only; uploads remain unavailable pending SD-021. | Owner requested Sprint 6; preserve deferred storage boundary and report partial acceptance honestly. | SD-026, case API/form, context/backlog |
| 2026-12-11 | Minimize repeated tests and large tool outputs. | Owner requested lower token use; initial regression checks passed. | Session workflow and test evidence |
| 2026-12-11 | Created `selmidental-preview` and deployed a protected frontend Preview. A one-time Production bootstrap used `--skip-domain` after Vercel rejected a first Preview deployment; the owner explicitly approved it. | Preview verification only; no domain alias, backend, Neon, real data or production release. | SD-039, `frontend/vercel.json`, `DEVELOPMENT-STATUS.md` |

### Latest handoff (11 December 2026)

- Current branch `feature/vercel-public-preview`; deployment used the local working tree before commit and the Vercel project has no Git connection. Commit `c065b7b` records the preview configuration and deployment evidence; nothing was pushed remotely. Sprint 6 SD-026–029 and SD-021 remain `En revue`; SD-013/014 and Sprint 4 portfolio 3D remain open. Stop before Sprint 7.
- Case history migration `0006_case_history` applied by the Compose API startup to its existing demo volume. Staff transitions have an allowed graph, stale-status check, reason requirement and atomic history/audit. Digital receipt requires a finalized STL. Dentist list and detail enforce clinic membership; staff dashboard counts use current case records. Private synthetic upload/download is available in submission and detail.
- Marketing checks: frontend and backend builds passed; Compose rebuilt on existing volumes and migration `0007_service_photos` applied. Catalog API test passed 1/1, focused frontend component tests 5/5, Chrome marketing journeys 2/2 at 375/768/1440 px. Screenshots in `docs/screenshots/marketing/` were inspected. Two published synthetic `e2e-marketing-*` services from earlier test attempts were archived through the staff API. No full regression suite was repeated.
- Owner reports Google sign-in restored and Docker working. Only local demo configuration was used; no secrets, real patient data, production mutation, real email, or remote PR. Source 100 MB STL stays locally in ignored `brand/models/originals/`; the reproducible 5 MB optimized copy and CC BY 3.0 attribution are public. Equipment photo rights and exact models require lab confirmation before production.
- 11 Dec correction: owner could not see the earlier camera orbit. The viewer now rotates the cast mesh itself at 0.16 rad/s (about one turn in 39 seconds); reset restores its starting angle, manual camera controls remain, and reduced-motion preference stops rotation. Frontend build and focused Chrome homepage test passed 1/1 against the restarted Compose frontend. Actual model screenshots three seconds apart in `docs/screenshots/marketing/model-turn-*.png` were visually inspected and show a clear change in angle. The earlier screenshot-buffer inequality alone was insufficient evidence.
- Vercel SD-039 partial result: [protected Preview](https://selmidental-preview-dxiqrytat-selmi-dental.vercel.app/) is READY with Angular/Node 22.x and the public-only preview build. `vercel inspect` confirmed `target=preview`; authenticated `vercel curl` returned HTTP 200 for `/`, `/laboratoire` and `/services/zirconia`. Direct unauthenticated access redirects to Vercel SSO and responses carry `X-Robots-Tag: noindex`. The first required Production bootstrap used `--skip-domain`; it has no production alias. Vercel `curl` created a persistent Protection Bypass for Automation secret; its value was not exposed or recorded, and it can be revoked in Deployment Protection settings. The frontend is static with preview catalog data; no API, Neon, R2 or email integration is configured. SD-039 remains `En cours`.
- Focused deployment checks: local `npm run build:preview` passed; `npm test -- --include=src/app/catalog.spec.ts` passed 2/2; Playwright on the built bundle verified French/English, the service route and no horizontal overflow at 375 px. Vercel's remote Preview build passed.
- Next: owner reviews the protected Preview and marketing visuals/image rights; resolve the access and cloud-integration gates before considering SD-039 complete. Sprint 7 remains untouched.

### Latest handoff (14 December 2026)

- Academic Swagger fixes and Docker-first README were committed as `5c43853` on `feature/sd-009-swagger-docs` after the prior audit commit `6376c60`. Backend build passed; generated OpenAPI contains 43/43 summaries and response sets and no body-bearing write route without 400. Focused health/OpenAPI test passed 4/4. Docker was not rebuilt. `docs/ACADEMIC-COMPLIANCE.md` now marks Swagger codes and startup instructions VERIFIED; second-machine Compose acceptance remains open.
- Vercel diagnosis: linked project `selmidental-preview` and protected Preview are READY. Public GET `/` returned 302 to Vercel SSO; `https://selmidental-preview.vercel.app/` returned 404 `DEPLOYMENT_NOT_FOUND`; no alias exists. Local `npm run build:preview` passed, with four equipment WebPs and the attributed STL present and no `.env` files. Authenticated `vercel curl` returned 200 for the public routes, four photos and model asset; it bypasses protection and does not verify rendering or public access. There is **no verified public URL**. No Vercel, Neon or R2 setting was changed. The owner confirmed publication permission for the four equipment photos, while the actual equipment models remain unconfirmed.
- The owner clarified that the online goal is the **full working application**, not a public marketing-only deployment, and requested a hosted API/data plan before deployment. The reviewable plan is `docs/deployment/PROFESSIONAL-PLAN.md` (commit `c943656`). Current blockers are a Vercel API runtime, persistent sessions, a verified separate Neon database/migration path, private R2 storage, same-origin routing and hosted auth checks; real external email and patient data remain disabled. Online navigation/responsiveness/photos/translations/3D rotation have not been verified on a public URL. Current branch `feature/sd-039-online-plan`; Sprint 7 untouched.

### Sprint 6.5 checkpoint (14 December 2026)

**Production auth repair, later 14 December:** The owner approved public password registration without email verification. Commit `034a766` adds hosted email identities with scrypt passwords, PostgreSQL HMAC-keyed rate limits (migration 0009), USER/NONE default, and keeps local demo identities disabled online. Explicit guarded migration of all nine migrations plus one synthetic service went to separate Neon `production`; it had zero existing users. Public full Angular Production is https://selmidental-preview.vercel.app/connexion. Frontend Production `/api/*` uses server-side `BACKEND_URL`/secret bypass to reach the no-domain, SSO-protected API Production deployment; direct anonymous API remains 302. Public readiness JSON 200, auth config JSON 200, anonymous `/me` 401. Live synthetic API registration/login/logout/revocation and Chrome desktop registration/mobile login passed; test users were deleted. CORS accepts only the public origin. Google button renders, invalid ID token returns 401, but real Google account login and Google Cloud origin configuration remain unverified. No production Google admin bootstrap, R2 or external email. Academic Compose unchanged; Sprint 7 untouched. See `docs/deployment/PROFESSIONAL-PLAN.md` for details.

- Owner approved cloud implementation, Neon development branch extension/migrations, a separate Vercel API project, protected Preview credentials, R2 development bucket/keys, and a no-domain Vercel bootstrap. Public Production release was **not** approved. Current branch `feature/sd-039-cloud-integration`; commit `4375197` records persistent database-backed sessions and migration 0008. Further cloud runtime/config/docs changes are on this branch; check `git status` and commit genuinely.
- Neon `selmidental-dev` PG18.7 had no schema before approved writes. All eight checked-in migrations and one synthetic zirconia record were applied via explicit guarded direct-TLS scripts. Pooled TLS runtime URL is separate. Neon refused expiry 14 Jan 2027 as over its maximum; current expiry is **21 Dec 2026 20:20 Tunis**. Renew/recreate before then.
- API project `selmidental-api` is separate from the frontend and uses native Vercel NestJS/Node22. A first unintended Production build was removed immediately; after owner approval a no-domain SSO-protected bootstrap and protected API Preview were created. [Protected API Preview]([protected API Preview URL withheld]/) is READY: authenticated readiness OK, one synthetic catalog record, Google configured/local sign-in false, 35 Swagger paths. Direct anonymous health returns HTTP 302 to SSO. No public working-app URL exists. Vercel automation check created a bypass secret; revoke after integration checks.
- `src/app.ts` was renamed to `src/application.ts` because Vercel selected it before `main.ts`; `main.ts` now imports NestJS directly per native entrypoint detection. Hosted runtime enforces pooled Neon and exact HTTPS frontend CORS; local demo login is disabled. Full Angular Vercel config uses `/api` and `/swagger` forwarding plus static/SPA routing, but has not been deployed or tested online. The old frontend Preview remains marketing-only.
- Hosted R2 adapter is coded and focused config tests pass, but Cloudflare dashboard requires sign-in. No bucket, scoped keys or browser CORS exists yet; hosted uploads are unavailable. Google client ID/admin email are in protected API Preview variables, but the public web origin has not been authorized or tested in Google Cloud. External mail remains disabled. Backend build, hosted CORS/storage tests 2/2, local auth test 1/1 and frontend build passed; no Compose rebuild or full browser verification was run. Sprint 7 untouched.

### Sprint 6.6 marketing checkpoint (15 December 2026)

- Branch `feature/sprint-6-6-premium-marketing`; genuine commit `6ab485e` implements the premium Angular homepage and responsive navigation, equipment showcase, workflow, contact/legal/privacy/error pages, favicon, titles, sitemap and an ADMIN-only website management UI. Four owner-approved equipment images were optimized to local WebP. The Creality model is deliberately unnamed. No laboratory photographs or unverified contact facts were invented.
- Prisma migration `0010_website_management` and NestJS public/admin endpoints persist editable bilingual website settings and four equipment entries. The approved migration was applied to the separate Neon development branch, not Production. Local backend website authorization test 1/1, frontend focused tests 7/7, and Angular/NestJS builds passed. Local Playwright reviewed desktop/tablet/mobile and admin; changing a homepage setting appeared publicly without redeploy and was then restored. Screenshots are in `docs/screenshots/marketing/`.
- API Preview `selmidental-i1dpztpz5-selmi-dental.vercel.app` is directly SSO-protected. Frontend Preview `selmidental-preview-dvm82fgd0-selmi-dental.vercel.app` is READY and uses same-origin `/api/v1` proxying to that API. The owner approved **Anyone with the link** for this deployment only. Vercel generated a deployment-specific share link; it is intentionally not stored in Git. In a fresh isolated Playwright context, that link loaded the new homepage without Vercel login; `/api/v1/technologies` and `/api/v1/website` returned 200 JSON, and anonymous `/api/v1/auth/me` returned 401. Production was not changed.
- Remaining visual/content review: owner will supply authorized laboratory photos and verified contact/legal details later. The admin currently selects from curated public photos; arbitrary photo upload is not implemented. Real Google sign-in on the new Preview and hosted private R2 uploads remain unverified/unavailable. Neon development branch expires **21 December 2026 at 20:20 Tunis**; renew before further Preview use. No patient data, external email or Sprint 7 work.
