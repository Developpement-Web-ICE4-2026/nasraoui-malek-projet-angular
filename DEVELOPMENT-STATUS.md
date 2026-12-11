# SelmiDental development status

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
| SD-015 | En cours | Migration `0002_users_roles_clinics` (User, Clinic, ClinicMembership, AuditEvent). Local sign-in/registration backed by the database (`backend/src/auth.service.ts`), sessions in `session.service.ts`, Google ID-token verifier in `google-token.verifier.ts`, tested with locally generated RSA keys. On 11 Dec, the owner-supplied client ID and selected owner email were added only to ignored `backend/.env.local`; `/api/v1/auth/config` reports Google enabled and the button renders at `http://localhost:4200/connexion`. API readiness is HTTP 200 after restart. Owner's real popup attempt returned **Google `Error 400: origin_mismatch`**. **Next:** add the exact authorized JavaScript origin `http://localhost:4200` to this OAuth web client in Google Cloud; retry after saving/propagation. The selected account receives ADMIN only after successful verified sign-in. |
| SD-016 | En revue | USER by default; clinic + verification request; STAFF/ADMIN approve or reject; ADMIN-only role changes (no ADMIN grant, no self-change); audit events in the same transaction (`users.controller.ts`). |
| SD-017 | En revue | `roleGuard`, `authInterceptor`, `sessionErrorInterceptor` in Angular; `SessionGuard` + `@Authorize(...)` on the API with 401/403 in Swagger. |
| SD-018 | En revue | `/compte` account page; `GET/PUT /me/clinic`; `GET /clinics/:id` limited to staff or members; Tunisian postal code and phone validators on client and server. |

Test results (10 December 2026, real runs): backend `npm test` 4/4; `npm run test:db` 2/2 suites (catalog + new `test/auth.test.mjs` covering roles, 403s, IDOR, audit, throttling, Google token checks, local-mode shutdown); frontend `npm test` 18 tests in 9 files; Angular production build passed; `npm run e2e` 15/15 in Chrome (`PW_CHANNEL=chrome`, ports 4220/5120 because 4210/5100 were held by servers from an earlier session) at 375/768/1440 px, with ephemeral staff/admin credentials that were not saved. Screenshots: `docs/screenshots/auth/`. The e2e runs left fictional `e2e-*@example.local` accounts in the local database.

**Ten of 44 backlog items (22.7%)** are now `En revue`: SD-006, SD-007, SD-009, SD-010, SD-011, SD-012, SD-016, SD-017, SD-018, SD-035.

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

**Fourteen of 44 backlog items (31.8%)** are now `En revue`: SD-006, 007, 009, 010, 011, 012, 016, 017, 018, 022, 023, 024, 025, 035.

## Demonstration

Open the [homepage](http://127.0.0.1:4200/) and switch to English. Open [Swagger UI](http://127.0.0.1:5000/swagger) and execute the health operation. Commands for restarting both applications are in [README](README.md).

The Angular production build succeeded. `npm test` passed eight frontend tests across six files; the backend `npm test` passed four HTTP/contract tests. The database-backed `npm run test:catalog` passed, and `npm run e2e` passed all 10 Playwright tests in Chrome at 375, 768 and 1440 pixels. Browser coverage includes public catalog/about routes, bilingual staff CRUD, failure/empty states, and retry. Final [laboratory screenshots](docs/screenshots/foundation/laboratory-1440.png) and [staff screenshots](docs/screenshots/foundation/staff-1440.png) are available alongside 375px and 768px captures. The conservative minimum contrast of ivory on the darkened hero artwork was 5.02:1. The browser test account was ephemeral and not saved.

## Current and upcoming work

SD-007 runs PostgreSQL 17.12 on 127.0.0.1:5433 with a dedicated application login. A migration and seed each ran twice. The second migration found nothing pending and the service count stayed at one. Swagger executed `GET /api/v1/health/ready` against the local database with HTTP 200. Local connection settings reside outside Git. For a Windows restart, the native cluster is under `%LOCALAPPDATA%/SelmiDentalDemo/pg17` and its `pg_ctl.exe` is in the project-local `.tools/postgres-distribution/package/native/bin`.

**Fourteen of 44 backlog items (31.8%) have met their local technical acceptance checks**: SD-006, SD-007, SD-009, SD-010, SD-011, SD-012, SD-016, SD-017, SD-018, SD-022, SD-023, SD-024, SD-025 and SD-035. They are in `En revue` pending course/user review. This count weights each issue equally.

Sprint 2 is not fully complete. SD-013 (technology showcase and CRUD) and SD-014 (contact form and acknowledgment) remain in `Backlog`. The demo staff identity is strictly local-only; it is not production authentication. A clean `docker compose up --build` verification is also pending because Docker is not installed/available on this host.

SD-008 includes the frontend and backend Dockerfiles, PostgreSQL, MinIO and Mailpit. A static check parsed the six-service Compose definition and verified its build contexts, service dependencies and loopback port bindings. Docker Desktop and WSL are unavailable on this host, so the clean launch is pending. The non-container local demo remains available. Cloudflare R2 integration settings and private access boundaries are recorded in the architecture document. The owner has created Neon, Vercel and Cloudflare accounts. Course GitHub access, Resend integration, Google OAuth real sign-in verification and domain purchase are pending.

Before production, confirm the proposed booking hold and equipment rights with the lab. The 24-hour pending hold and 30-minute slot are documented demo assumptions. The equipment photos remain development references.

The Vercel CLI authenticated and read one team. A Neon SQL smoke check returned 1 on development branch `selmidental-dev`, which expires 17 December 2026 at 20:20 Tunis time. The local API continues to use the local database. The Google OAuth client ID is configured only in the ignored local environment; use `localhost:4200` for Google origin matching. The separate hosted MCP sessions still require OAuth sign-in. [Environment details](docs/setup/ENVIRONMENT-STATUS.md)
