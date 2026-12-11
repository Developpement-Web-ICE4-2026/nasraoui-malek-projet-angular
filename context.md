# SelmiDental — Shared project context

> Purpose: compact handoff between Claude Code, Codex and the project owner. Read this first in a new session. It records durable decisions and the latest reported progress, not a replacement for the backlog or source code.
>
> Baseline: Sprint 5 handoff from 10 December 2026, reconciled against the live branch/backlog on 11 December. Historical implementation and test results below are reported by prior runs; this session verified the configured OAuth API response and rendered Google button, but did not complete a real Google sign-in.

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
| D01 | Angular 20 target, TypeScript, standalone components, Signals, reactive forms, HttpClient, routing and explicit `@Input`/`@Output` | Academic requirement; verify actual installed version in package manifests before changing anything. |
| D02 | NestJS REST API, Prisma, PostgreSQL, versioned `/api/v1` and Swagger UI | Existing foundation; do not replace with a different stack. |
| D03 | Local-first development with PostgreSQL; Docker Compose target includes MinIO and Mailpit | Professor must be able to run `docker compose up --build` without cloud credentials. Actual clean Compose run is pending. |
| D04 | Vercel + Neon for proposed cloud hosting, R2 object storage, Resend email | Integrate later; keep development and production isolated. Verify commercial terms and health-data requirements before launch. |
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

**14 / 44 issues (31.8%) have passed local technical acceptance checks and are `En revue`** (equal-task count, not effort or formal completion).

Current milestone: **Sprint 5 — Booking**, started 2026-12-10 at the owner's request on branch `feature/sd-022-025-booking` (branched from the unmerged Sprint 3 branch). SD-022–025 in review. Sprint 4 skipped for now (owner: "skip the 3D parts"): SD-019/020/021 stay in `Backlog`. Sprint 3: SD-015 has a configured local Google client ID; real Google sign-in remains unverified. Sprint 2: SD-013/014 still in `Backlog`.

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
| SD-011 | Homepage and about page | En revue — bilingual homepage and standalone laboratory page. |
| SD-012 | Services CRUD | En revue — published public catalog and protected local staff create/update/archive, bilingual forms; database-backed tests. Verify/document delete semantics for academic CRUD. Last reported commit `c2e1e95`, branch `feature/sd-012-public-catalog`. |
| SD-013 | Technology showcase and CRUD | Backlog — deferred when Sprint 3 started; still open. |
| SD-014 | Contact form and acknowledgment | Backlog — deferred when Sprint 3 started; still open. |
| SD-015 | Google identity and local demo login | En cours — DB-backed local login/registration, scrypt, 429 throttling, local-only; server Google ID-token verifier tested with local keys. On 11 Dec the owner-supplied client ID and selected owner email were saved only in ignored `backend/.env.local`; API config confirms Google enabled and button renders at `/connexion` on `localhost:4200`. Owner's real popup attempt returned `Error 400: origin_mismatch`, confirming the Google Cloud OAuth client's authorized JavaScript origin needs correction to exact `http://localhost:4200`. Selected account becomes ADMIN only after verified sign-in succeeds. |
| SD-016 | Roles and client verification | En revue — USER default, verification request, staff approve/reject → CLIENT, ADMIN-only role changes (no ADMIN grant, no self-change), audit events. |
| SD-017 | Guards and interceptors | En revue — Angular `roleGuard`, token + 401 session interceptors; API `SessionGuard`/`@Authorize` with 401/403. |
| SD-018 | Clinic and profile management | En revue — `/compte` page, own-clinic API, membership check on `/clinics/:id` (IDOR test), Tunisian postal/phone validators. |
| SD-022 | Availability slots | En revue — staff CRUD `/availability`, exclusion constraint (no overlap), only free slots editable/deletable, Tunis-time UI `/admin/rendez-vous`. |
| SD-023 | Request and reserve slot | En revue — row lock + partial unique index; 6 concurrent requests → 1 wins; 24 h hold (or slot start), lazy expiry, max 3 open per user; page `/rendez-vous`. |
| SD-024 | Decisions | En revue — accept/reject/reschedule/cancel, slots locked in ID order, rollback on occupied target, `AppointmentEvent` history, 403 for non-owners. |
| SD-025 | Email adapter | En revue — `EmailOutbox` (unique eventKey, retry, failure visible), FR/EN templates without free text, SMTP adapter local-only. Real Mailpit delivery not verified (no Docker). |
| SD-035 | Angular component/service unit tests | En revue — required minimum reportedly satisfied. |
| SD-039 | Neon/Vercel development preview | In progress in earlier backlog — SQL smoke check and CLI auth only, no confirmed preview deployment. |

Other issues: consult `docs/agile/backlog.json`; do not assume completion merely because a prompt was created. Earlier snapshot statuses for SD-001–005 and SD-039 are carried forward only as context; verify the live board. No Sprint 3 completion is confirmed.

## 4. Sprint roadmap

| Sprint | Issues | Scope / state |
|---|---|---|
| 0 | SD-001–005 | Initiation — local preparations done in part; approvals/access remain. |
| 1 | SD-006–010 | Foundation — 4/5 in review; Docker pending. |
| 2 | SD-011–014 | Marketing — 2/4 in review; SD-013/014 still open. |
| 3 | SD-015–018 | Auth — 3/4 in review; SD-015 awaits real Google sign-in verification. |
| 4 | SD-019–021 | Portfolio CRUD, STL viewer, object storage — skipped for now at owner's request (3D deferred); pending. |
| 5 | SD-022–025 | Slots, booking, decisions, email adapter — 4/4 in review (Mailpit runtime pending Docker). |
| 6 | SD-026–029 | Dental cases, history, dentist portal, deadline pipe/dashboard — pending. |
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

### Latest test results (run 2026-12-10, Sprint 5)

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
| Docker / WSL | Unavailable on current host; install or use another capable machine. Clean `docker compose up --build` is a mandatory academic acceptance gate. |
| GitHub | Professor's course-org access pending; keep local Git, local board, real feature branches and commits. |
| Neon | Project `raspy-bar-86741297`, org `org-soft-sky-16702639`. Development branch `selmidental-dev` returned `SELECT 1`; reported expiration **17 Dec 2026 20:20 Tunis time**. Verify/extend or recreate a development branch if needed; local API still uses local DB. |
| Vercel | CLI authenticated and read one team; hosted MCP OAuth and deployment pending. |
| Cloudflare R2 | Account created; storage integration not verified. |
| Resend / Google Cloud | Resend integration is pending. Google client ID and selected owner email are configured only in ignored `backend/.env.local`. API reports Google enabled and the GIS button renders at `http://localhost:4200/connexion`. Owner's real attempt returned `Error 400: origin_mismatch`; add exact authorized JavaScript origin `http://localhost:4200` to the Google Cloud OAuth web client, save, wait for propagation, then retry. The selected account receives ADMIN only after verified Google sign-in succeeds. |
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

1. Owner review of Sprint 5 on branch `feature/sd-022-025-booking` (includes Sprint 3 commits) and of Sprint 3 itself.
1b. Lab to confirm booking assumptions: 24 h hold, 3 open requests per user, staff reschedule = confirmed new time (no dentist acceptance step), durations 15–240 min.
2. SD-015: client ID, selected owner email, and button are configured locally. Google returned `Error 400: origin_mismatch`; add `http://localhost:4200` (origin only, no path) under the OAuth client's Authorized JavaScript origins in Google Cloud and save. Retry at `http://localhost:4200/connexion`, explicitly select the intended ADMIN account, and verify it lands in the admin workspace. If access is then blocked, add that account to OAuth consent-screen Test users. Move SD-015 to `En revue` only after a real Google round-trip.
3. Finish Sprint 2: SD-013 (technology CRUD) and SD-014 (contact form, Mailpit/outbox).
4. Sprint 6 (SD-026–029, dental cases) or, when the owner wants, Sprint 4 without/with the 3D parts (SD-019 portfolio CRUD and SD-021 storage do not require the STL viewer SD-020).
4b. When Docker is available: verify Mailpit receives the booking emails (SD-025) as part of SD-008/SD-038.
5. On 11 Dec, frontend port 4200 and API port 5000 were verified live; the API was restarted to read the owner-supplied client ID. Browser testing must use `localhost:4200` for Google origin matching.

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
- Use one coding agent per working tree. Reuse dependencies, installed skills and code; do not redo setup or cloud authentication unless it blocks the task. Prefer targeted tests, then sprint-level regression checks. Keep output short.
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

### Latest handoff

- Branch `feature/sd-022-025-booking`, HEAD `9b08d70`. Migration `0003_booking_outbox` applied to the local DB.
- In review: SD-006, 007, 009, 010, 011, 012, 016, 017, 018, 022, 023, 024, 025, 035 (14/44). In progress: SD-015 (Google blocked). SD-036 partially covered by the booking tests.
- SD-015 update (11 Dec): client ID and selected owner email configured locally; API `/api/v1/auth/config` reports Google enabled, GIS button rendered at `/connexion`, readiness is HTTP 200. Real popup returned `Error 400: origin_mismatch`; exact Google Cloud origin fix is `http://localhost:4200`. No successful Google login yet.
- Next: owner adds/saves the exact authorized JavaScript origin, retries sign-in, and verifies ADMIN role; after that review Sprint 5 → continue deferred SD-013/014 or the next agreed sprint.
- Blockers: Google Cloud authorized origin fix and real OAuth round-trip, Docker runtime (also needed to verify Mailpit), GitHub access, provider integrations, lab confirmations.
- Local DB contains fictional `e2e-*@example.local` accounts and canceled demo appointments created by browser tests.
