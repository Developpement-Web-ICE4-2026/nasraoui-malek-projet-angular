# SelmiDental development status

## Course GitHub publication gate (17 December 2026)

The owner authorized publication to the `Angluar-ICE4` course organization and creation of the 44-item GitHub Project. No repository, issue, pull request, Project or remote was created. The browser bridge was unavailable, the GitHub public API timed out, Git Credential Manager had no stored GitHub credential, and the official CLI download did not complete. The authenticated account, organization membership, assigned repository, naming rule and professor access could not be verified.

The 39-commit genuine branch history includes the Swagger asset fix and clean Compose regression at `bd8149f`; `main` remains the planning starter. Branch-only scanning found no credential patterns, and `.playwright-mcp/` is absent from development branches. Genuine commit history does contain a direct SSO-protected API Preview URL. Publication stopped under the private-link security gate; removing it from current files does not remove its historical occurrence. The academic score remains 23/26 (88.5%). No Docker or regression test was repeated because this checkpoint changed documentation only.

## Production authentication repair (14 December 2026)

Branch `fix/production-auth`, commit `034a766`. Public Production previously routed `/api/*` to Angular HTML because frontend Production lacked backend rewrite variables; API Production lacked configuration. The owner authorized public password registration without email verification. Hosted email registration/login now creates USER/NONE identities, uses scrypt and persistent database throttling, and preserves local-only demo identities. Migration 0009 was applied explicitly to separate Neon development and production branches. Production received all nine checked-in migrations and one synthetic service; there were no pre-existing users and test accounts were removed.

Frontend Production now rewrites `/api/*` to the no-domain, SSO-protected API Production deployment with a server-side protection bypass. Direct anonymous backend requests return 302; public same-origin readiness returns JSON 200, anonymous `/me` returns 401. Production API has hosted mode, pooled Neon URL, exact public CORS origin, Google client ID and rate-limit key; no Google admin email. Live API checks passed registration 201, login 200, `/me` 200, logout 204, revoked token 401, role escalation 400 and invalid Google credential 401. No application session cookie was issued. CORS echoed the exact public origin and omitted the allow-origin header for an untrusted origin.

Backend build, local auth test 1/1, hosted email test against Neon development 1/1, frontend build and focused auth component tests 7/7 passed. Headless Chrome on the public site passed desktop registration/logout and Pixel 7 login/logout with no horizontal overflow. Google Identity Services rendered its button without console errors, but no real Google account round trip or Google Cloud authorized-origin review was performed. Private R2 uploads and external email remain unavailable. The academic Compose architecture and Sprint 7 were untouched.

## Sprint 6.5 · Cloud Integration (14 December 2026)

Branch `feature/sd-039-cloud-integration`; SD-039 remains **En cours**. Persistent one-hour bearer sessions now store only SHA-256 token hashes in PostgreSQL, re-read current roles and support logout revocation (`4375197`). New migration `0008_persistent_sessions` passed local `db:migrate`; focused local auth test passed 1/1, including cross-instance resolution and revocation. The academic Compose topology was not changed or rebuilt.

The approved Neon `selmidental-dev` branch was empty, answered `SELECT 1` on PostgreSQL 18.7, and now has all eight checked-in migrations plus one synthetic zirconia service. Its expiry was extended from 17 to **21 December 2026 20:20 Tunis**; Neon rejected the requested 14 January date as exceeding its maximum. Hosted migrations and catalog seeding run explicitly through guarded scripts on a direct TLS connection. Runtime uses a pooled TLS connection with a two-connection limit per instance. No local data was copied.

The separate Vercel `selmidental-api` project uses native NestJS and Node 22.x, with approved Preview environment settings for hosted mode, pooled Neon and Google. Vercel first selected the shared `src/app.ts` instead of `src/main.ts`, then required a direct NestJS import in `main.ts`; both issues were fixed. An unintended first Production build was removed immediately. The owner approved a no-domain protected bootstrap; the resulting [protected API Preview]([protected API Preview URL withheld]) is READY. Live authenticated checks returned readiness OK, one synthetic catalog service, Google configured/local sign-in false and 35 Swagger paths; an unauthenticated health request returned HTTP 302 to SSO. The Vercel automation check created a project protection bypass secret, whose value was neither printed nor committed; it should be revoked after integration checks.

The full Angular Vercel build/routing configuration and hosted private R2 adapter are implemented locally. Backend `npm run build` and two focused hosted CORS/storage tests passed; frontend `npm run build` passed after route configuration. The Cloudflare dashboard is signed out, so no private R2 bucket or scoped keys were created, and no hosted attachment flow was tested. The frontend still serves the old protected marketing-only Preview; no same-origin online journey, real Google hosted sign-in, responsive/browser check or public Production deployment is verified. External SMTP remains disabled; hosted outbox messages are unsent. Sprint 7 untouched.

## Sprint 1 · local application foundation

The French-first Angular homepage and NestJS health API run locally. Swagger UI executes the current endpoint. The approved artwork is copied unchanged into the frontend. System sans-serif is the fallback for the proposed Manrope family.

| Work | Evidence |
|---|---|
| SD-003 local board | 44 items validated by `python docs/agile/render_backlog.py --check`. GitHub course access is pending. |
| SD-004 environment | All six skills discovered in Codex. Playwright and Context7 completed MCP handshakes. See [environment status](docs/setup/ENVIRONMENT-STATUS.md). |
| SD-005 conception | Use cases, domain classes, deployment, booking sequence, lifecycle and ERD in [architecture diagrams](docs/architecture/diagrams.md). Lab review pending. |
| SD-006/009/010 foundation | Strict standalone Angular, language service, localized route, versioned REST controller, OpenAPI, pinned dependency manifests and lockfiles. |

## Sprint 3 · authentication, roles and clinics (started 10 December 2026, branch `feature/sd-015-018-auth`)

Sprint 3 was started at the owner's request before SD-013 and SD-014 (Sprint 2) were finished; those two remain in `Backlog`.

| Issue | Status | Evidence |
|---|---|---|
| SD-015 | En revue | Migration `0002_users_roles_clinics` (User, Clinic, ClinicMembership, AuditEvent). Local sign-in/registration backed by the database (`backend/src/auth.service.ts`), sessions in `session.service.ts`, Google ID-token verifier in `google-token.verifier.ts`, tested with locally generated RSA keys. Owner reports successful real Google sign-in and working appointment flow. The owner-supplied client ID and selected owner email remain only in ignored `backend/.env.local`; the button and API config were previously verified at `http://localhost:4200/connexion`. Marked for owner/course review; real Mailpit/Docker verification remains pending. |
| SD-016 | En revue | USER by default; clinic + verification request; STAFF/ADMIN approve or reject; ADMIN-only role changes (no ADMIN grant, no self-change); audit events in the same transaction (`users.controller.ts`). |
| SD-017 | En revue | `roleGuard`, `authInterceptor`, `sessionErrorInterceptor` in Angular; `SessionGuard` + `@Authorize(...)` on the API with 401/403 in Swagger. |
| SD-018 | En revue | `/compte` account page; `GET/PUT /me/clinic`; `GET /clinics/:id` limited to staff or members; Tunisian postal code and phone validators on client and server. |

Test results (10 December 2026, real runs): backend `npm test` 4/4; `npm run test:db` 2/2 suites (catalog + new `test/auth.test.mjs` covering roles, 403s, IDOR, audit, throttling, Google token checks, local-mode shutdown); frontend `npm test` 18 tests in 9 files; Angular production build passed; `npm run e2e` 15/15 in Chrome (`PW_CHANNEL=chrome`, ports 4220/5120 because 4210/5100 were held by servers from an earlier session) at 375/768/1440 px, with ephemeral staff/admin credentials that were not saved. Screenshots: `docs/screenshots/auth/`. The e2e runs left fictional `e2e-*@example.local` accounts in the local database.

At the Sprint 3 checkpoint before the later OAuth confirmation, ten of 44 items (22.7%) were in review: SD-006, SD-007, SD-009, SD-010, SD-011, SD-012, SD-016, SD-017, SD-018 and SD-035.

## Sprint 5 · booking and transactional email (started 10 December 2026, branch `feature/sd-022-025-booking`)

Started at the owner's request with Sprint 4 (portfolio, STL viewer, storage) skipped for now: the 3D/STL work is deferred, SD-019 and SD-021 remain in `Backlog`. Branch created from the Sprint 3 branch, so it contains the unmerged auth work.

| Issue | Status | Evidence |
|---|---|---|
| SD-022 | En revue | Migration `0003_booking_outbox`: `AvailabilitySlot` with a gist exclusion constraint (no overlapping windows) and CHECK `endAt > startAt`. Staff CRUD `POST/PUT/DELETE /availability`, `GET /availability/manage`; public `GET /availability`. Only free slots can be moved or deleted (409 otherwise). |
| SD-023 | En revue | `POST /appointments` locks the slot, expires elapsed holds with database time, limits each user to 3 open requests, holds for min(24 h, slot start). Partial unique index `Appointment_live_slot_key` = one live occupant. Page `/rendez-vous`. |
| SD-024 | En revue | `PATCH /appointments/:id/decision` (ACCEPT/REJECT/RESCHEDULE) and `/cancel`; slots locked in ID order; failed counterproposal rolls back. `AppointmentEvent` history. Staff page `/admin/rendez-vous`. |
| SD-025 | En revue | `EmailOutbox` (unique `eventKey`, claim-before-send, attempts, last error), FR/EN templates in Tunis time without the dentist's free text, `GET /outbox`, `POST /outbox/retry`, dependency-free SMTP adapter for Mailpit (local mode only). **Not verified against a real Mailpit** (Docker unavailable); tested with an in-test SMTP server. |

Fix found during this sprint: the Prisma 7.10 pg driver adapter sends/parses timestamps without an offset, so on this PostgreSQL (session zone `Africa/Lagos`, UTC+1) timestamptz values were stored one hour early. `DatabaseService` now opens sessions with `TimeZone=UTC`; booking raw SQL returns ids or epoch milliseconds only. Earlier tables use `timestamp` without zone and are unaffected in meaning.

Design notes: API uses `PUT /availability/:id` (whole new time range) rather than the `PATCH` sketched in ARCHITECTURE.md. A staff reschedule moves the appointment and marks it confirmed (the dentist is emailed and can cancel); there is no separate dentist acceptance step. Expiry is applied lazily on reads and writes (no background timer, matching the serverless plan). New reusable components: `StaffTabs` (shared staff navigation) and `AppointmentCard` (`@Input` appointment/copy/mode/freeSlots, `@Output` `cancel`/`decision`); custom `LabDatePipe`; custom validator `futureLabSlotValidator`.

Test results (10 December 2026, real runs): backend `npm test` 4/4; `npm run test:db` 3/3 suites (catalog, auth, new `test/booking.test.mjs`; booking suite also run 3× in a row, stable); frontend `npm test` 25 tests in 11 files; Angular production build passed; Playwright 19/19 in Chrome (`PW_CHANNEL=chrome`, `E2E_WEB_PORT=4220`, `E2E_API_PORT=5120`), including the new booking flow at 375/768/1440 px. Screenshots: `docs/screenshots/booking/`. Without `SMTP_HOST` the local API leaves emails `PENDING` (shown in the staff outbox panel). E2E runs leave fictional `e2e-booking-*@example.local` accounts and canceled appointments in the local database; their slots are deleted by the test.

After Sprint 5 implementation and before the latest OAuth confirmation, fourteen of 44 items (31.8%) were in review: SD-006, 007, 009, 010, 011, 012, 016, 017, 018, 022, 023, 024, 025 and 035.

## Sprint 6 ? SD-026 first milestone (11 December 2026)

Branch `feature/sd-026-case-submission`, based on `ba0c19e`. **SD-026 remains En cours; SD-027?029 remain Backlog.** Private attachments depend on deferred SD-021.

Completed: migration `0004_case_submission` applied to the verified local DB; `cases.controller.ts` and `cases.dto.ts` implement documented creation/read with clinic authorization, unique code, material/reference/instructions, PHYSICAL/DIGITAL input, future deadline and atomic creation audit. `frontend/src/app/cases.ts` and `case-submission/` add the FR/EN form to `/compte`. Requested dates are end of day in Tunis, awaiting lab confirmation. No files or production transitions are implied; SD-027 must replace the initial REQUESTED-only database CHECK.

| Actual check | Result |
|---|---|
| Baseline frontend `npm test`, before edits | 26/26 tests across 11 files |
| Baseline backend `npm test`; `npm run test:db`, before edits | 4/4 contract tests; 3/3 catalog/auth/booking suites |
| `npm run build` in frontend and backend | Both passed after implementation; dependencies/lockfiles unchanged |
| Backend `npm run test:cases` | 1/1 suite: roles, clinic isolation/revocation, fields/dates, both inputs, staff creation, unique codes, audit, OpenAPI |
| Frontend `npm test -- --include=src/app/case-submission/case-submission.spec.ts` | 2/2: date validation, invalid submission, HTTP payload, double-click guard, failure recovery and confirmation |
| Frontend `npm run e2e -- e2e/cases.spec.ts` | 1/1 in Chrome, ports 4230/5130; FR/EN, physical/digital, validation/focus, 375/768/1440 px |

All four element screenshots in `docs/screenshots/cases/` were visually inspected. Existing ivory/emerald design retained. Impeccable detector returned no findings; its required read-only finish review returned **ship** for this extension. This was not a whole-app accessibility audit.

Corrected failures: initial browser fixture sent unsupported registration field `locale` (400), then passed after removing it; preliminary local-target shell check had a quoting syntax error, corrected stdin check passed before migration. Initial patch-format failures were corrected before successful builds. No failed command is counted as passing.

Owner requested minimal tests/token overhead: full regressions were not repeated after edits. Automated checks do not cover every earlier manual acceptance criterion. Google sign-in remains owner-confirmed; Docker unavailable, real Mailpit/cloud unverified. API fixtures clean up; browser tests left fictional accounts and two case requests. No real email or remote publication. Next issue SD-027; SD-021 required before closing SD-026. Commit evidence: `context.md`.

## Demonstration (historical Sprint 2 evidence)

Open the [homepage](http://127.0.0.1:4200/) and switch to English. Open [Swagger UI](http://127.0.0.1:5000/swagger) and execute the health operation. Commands for restarting both applications are in [README](README.md).

The Angular production build succeeded. `npm test` passed eight frontend tests across six files; the backend `npm test` passed four HTTP/contract tests. The database-backed `npm run test:catalog` passed, and `npm run e2e` passed all 10 Playwright tests in Chrome at 375, 768 and 1440 pixels. Browser coverage includes public catalog/about routes, bilingual staff CRUD, failure/empty states, and retry. Final [laboratory screenshots](docs/screenshots/foundation/laboratory-1440.png) and [staff screenshots](docs/screenshots/foundation/staff-1440.png) are available alongside 375px and 768px captures. The conservative minimum contrast of ivory on the darkened hero artwork was 5.02:1. The browser test account was ephemeral and not saved.

## Current and upcoming work

SD-007 runs PostgreSQL 17.12 on 127.0.0.1:5433 with a dedicated application login. A migration and seed each ran twice. The second migration found nothing pending and the service count stayed at one. Swagger executed `GET /api/v1/health/ready` against the local database with HTTP 200. Local connection settings reside outside Git. For a Windows restart, the native cluster is under `%LOCALAPPDATA%/SelmiDentalDemo/pg17` and its `pg_ctl.exe` is in the project-local `.tools/postgres-distribution/package/native/bin`.

**Fifteen of 44 backlog items (34.1%) are in review**: SD-006, SD-007, SD-009, SD-010, SD-011, SD-012, SD-015, SD-016, SD-017, SD-018, SD-022, SD-023, SD-024, SD-025 and SD-035. They are in `En revue` pending course/user review; none is formally Termin?. SD-025 still lacks real Mailpit acceptance; SD-026 is now En cours. This count weights each issue equally.

Sprint 2 is not fully complete. SD-013 (technology showcase and CRUD) and SD-014 (contact form and acknowledgment) remain in `Backlog`. The demo staff identity is strictly local-only; it is not production authentication. A clean `docker compose up --build` verification is also pending because Docker is not installed/available on this host.

SD-008 includes the frontend and backend Dockerfiles, PostgreSQL, MinIO and Mailpit. A static check parsed the six-service Compose definition and verified its build contexts, service dependencies and loopback port bindings. Docker Desktop and WSL are unavailable on this host, so the clean launch and real Mailpit delivery check are pending. The non-container local demo remains available. Cloudflare R2 integration settings and private access boundaries are recorded in the architecture document. The owner has created Neon, Vercel and Cloudflare accounts. Course GitHub access, Resend integration and domain purchase are pending.

Before production, confirm the proposed booking hold and equipment rights with the lab. The 24-hour pending hold and 30-minute slot are documented demo assumptions. The equipment photos remain development references.

The Vercel CLI authenticated and read one team. A Neon SQL smoke check returned 1 on development branch `selmidental-dev`, which expires 17 December 2026 at 20:20 Tunis time. The local API continues to use the local database. Google OAuth was manually confirmed working by the owner; its client ID and selected admin email remain only in the ignored local environment. The separate hosted MCP sessions still require OAuth sign-in. [Environment details](docs/setup/ENVIRONMENT-STATUS.md)
# Docker acceptance — 11 December 2026

SD-008: `docker compose up --build -d` passed on fresh generated volumes; database migrations/seed and all advertised entry points started without cloud credentials. `docker compose exec -T api node test/docker-smoke.mjs` passed readiness, Swagger, frontend proxy/deep route, MinIO live endpoint, one seeded zirconia service and real FR/EN SMTP delivery into Mailpit. Repeated delivery retained two messages and one attempt per row. No external mail sent. Initial sandbox Docker denial required approved runtime access; no application blocker found in the existing baseline.

# SD-021 private attachments — 11 December 2026

Implemented pinned AWS S3 SDK 3.1189.0 (registry engine >=20; existing Node 22 retained), private MinIO signing/finalization/download, migration 0005, authorization checks and immutable final keys. `npm --prefix backend run build` passed. `docker compose exec -T api node --test test/private-files.test.mjs` passed 1/1: 401/403/404, metadata limits, invalid content, anonymous denial, private namespace, finalization idempotency, PUT replay isolation and fail-closed local sessions. Initial test returned 503 because community MinIO does not implement bucket CORS; changed to restricted server-wide CORS, rerun passed. [MinIO source configuration](https://github.com/minio/minio/blob/master/docs/config/README.md). Test file was copied into the container after its build snapshot. No R2 or public-media/3D work performed.


# Sprint 6 review checkpoint — 11 December 2026

SD-026/027/028/029 are implemented and moved to En revue. Migration 0006 expands case statuses and backfills creation history using recorded actor/time. Transitions are staff-only, serialized and audited; rework/rejection/cancellation need reasons, and digital receipt needs a finalized STL. GET /cases and /cases/:id scope dentists to current clinic membership. The dentist list/detail offers status filtering, timeline and private synthetic attachments. The staff dashboard derives active/late/ready counts and offers transitions.

Actual checks: frontend and backend builds passed; Compose API/frontend rebuilt on existing volumes and migration applied at startup; focused API case suite passed 1/1 after its staff-list assertion was corrected for pre-existing demo cases; focused Chrome case flow passed 1/1 after fixing a disabled transition button and test navigation. It covered synthetic PDF upload/download, dentist portal, staff dashboard and a status transition. Portal/dashboard screenshots were inspected. Existing SD-021 private-files suite passed in the prior committed milestone; no full regression was rerun. Native port 5433 database was unavailable, so these DB checks used Compose. Earlier failed commands and browser runs are not counted as passing. Owner reports Google sign-in restored. No 3D work, deployment, patient data or real email.

## Pre-Sprint-7 marketing and UX refinement — 11 December 2026

Branch `feature/marketing-ux-refinement`. The public homepage now uses a responsive emerald/ivory split hero with the provided cast STL rendered by lazily loaded Three.js, STLLoader and OrbitControls. The 100 MB source remains locally in ignored `brand/models/originals/`; `scripts/optimize_stl.py` produces the committed 5 MB display model. CC BY 3.0 source, author, modification and license are credited beside it. Mouse/touch drag, wheel zoom, keyboard arrows, reset, reduced motion, resize and cleanup are implemented. Available equipment images were integrated into the homepage, about page, service covers and galleries, with illustrative and unconfirmed-model captions. Their rights still require confirmation before public launch.

Staff pages have clearer tab navigation with icons and live pending verification, appointment and case counters from a staff-only dashboard endpoint; action buttons, status chips, spacing and form hierarchy were refined. Services support a cover photo and several gallery photos selected from four curated local demo assets. API validation rejects arbitrary paths and duplicate IDs. Migration `0007_service_photos` adds nullable cover and default-empty gallery fields without removing prior records; the existing zirconia service receives illustrative imagery only when those fields are unset. Arbitrary media upload is not included. SD-013 technology editing and Sprint 4 portfolio 3D remain open.

Focused evidence: frontend and backend builds passed; Compose API/frontend rebuilt on existing volumes and remained healthy; `docker compose exec -T api node --test test/catalog.test.mjs` passed 1/1; three Angular spec files passed 5/5 tests; Chrome `e2e/marketing.spec.ts` passed 2/2 at 375/768/1440 px. Responsive public, laboratory, service and staff-navigation screenshots are in `docs/screenshots/marketing/` and were visually inspected. Two synthetic `e2e-marketing-*` services left published by failed earlier attempts were archived via the staff API; the successful test archives its own synthetic service. An initial Angular test run hit a Windows sandbox readlink EPERM and passed when rerun with approved access. No full regression suite, real patient data or external email in this marketing refinement milestone. Google sign-in remains owner-confirmed; no OAuth configuration changed. Milestone stops here for owner visual review before Sprint 7.

# Vercel preview deployment — 11 December 2026

SD-039 remains `En cours`: a static, public-only Angular preview is deployed, but the backend and cloud integrations are not configured. Project `selmidental-preview` is in the SelmiDental Vercel team, rooted at `frontend`, using the Angular preset and Node 22.x. The local deployment source was not connected to Git.

The [Vercel Preview](https://selmidental-preview-dxiqrytat-selmi-dental.vercel.app/) is `READY`. Its build ran `npm run build:preview` and produced `dist/selmidental/browser`. Authenticated `vercel curl` checks returned HTTP 200 for `/`, `/laboratoire` and `/services/zirconia`; direct unauthenticated access redirects to Vercel SSO. `X-Robots-Tag: noindex` is present. Vercel Authentication remains enabled.

Vercel required the first deployment to use the Production environment. After explicit owner approval, that one-time bootstrap used `--prod --skip-domain`; it has no production domain alias. The separately verified user-facing deployment is the Preview above, not a production release.

Validation: local `npm run build:preview` passed; `npm test -- --include=src/app/catalog.spec.ts` passed 2/2; Playwright on the built bundle verified French/English, the zirconia route and no horizontal overflow at 375 px. The remote Vercel Preview build completed successfully.

The frontend preview uses static catalog data and hides private routes. It has no API, Neon database, R2 storage or email integration; no real user or patient data was deployed. `vercel curl` automatically created a Protection Bypass for Automation secret in project settings; the secret value was not exposed or recorded. Revoke it from Deployment Protection settings if no longer needed, without disabling Vercel Authentication.

Follow-up correction (11 Dec): after the owner reported no visible movement, camera auto-orbit was replaced with time-based rotation of the cast mesh itself (0.16 rad/s). The frontend build and single Chrome homepage journey passed. Before/after three-second model captures were visually inspected in `docs/screenshots/marketing/`; reduced-motion handling and manual controls remain. Compose frontend was rebuilt and restarted without touching data.
# 14 December 2026: academic documentation and online diagnosis

Swagger validation/conflict response decorators were completed in auth, catalog and users controllers. `npm run build` in `backend` passed; regenerated OpenAPI inspection found 43/43 operation summaries and response sets and no body-bearing write route lacking 400. `node --test test/health.test.mjs` passed 4/4. README now leads with the unchanged one-command Compose launch and its smoke check; Docker was not rerun.

Vercel project `selmidental-preview` still has only a READY, SSO-protected frontend Preview. Unauthenticated access returned 302 to SSO; the default production domain returned 404 and there is no alias. Local preview build passed; authenticated online requests returned 200 for the public routes, four equipment photos and cast STL, but bypassed protection and did not verify rendering. The owner confirmed publication permission for the four illustrative photos. The owner requested a full hosted application plan rather than a marketing-only public deployment. See `docs/deployment/PROFESSIONAL-PLAN.md`; no cloud resource or access configuration was changed and there is no public working-app URL. Online visual/navigation verification remains pending deployment. Academic Compose and professional online environments remain separate.

# 15 December 2026: Sprint 6.6 marketing Preview

Commit `6ab485e` implements the premium Angular marketing pages, four optimized owner-approved equipment photos, public website settings and technology records, and an ADMIN-only website editor. Migration `0010_website_management` was applied to the separate Neon development branch. Angular and NestJS builds passed; focused frontend auth/guard tests passed 7/7; backend website authorization/API test passed 1/1. Playwright reviewed local 1440/768/375 px layouts and the admin editor; screenshots are in `docs/screenshots/marketing/`. A changed homepage setting appeared without redeployment and was restored.

The new full Angular frontend Preview and separate API Preview are READY. This frontend deployment alone was changed to **Anyone with the link** after owner approval. A deployment-specific share link loaded the new homepage in an isolated unauthenticated Playwright browser; public website and technology API calls returned 200 JSON, while `/api/v1/auth/me` returned 401. The direct API deployment remains SSO-protected. The share token is not committed. The existing Production frontend was not promoted or modified in this sprint. The owner will add authentic laboratory photos and verified contact details later; arbitrary photo upload, real Preview Google sign-in, hosted R2 uploads and external email are still outstanding. Neon development branch expires 21 December 2026 at 20:20 Tunis time. Presentation and report are owner-managed later; Sprint 7 untouched.
