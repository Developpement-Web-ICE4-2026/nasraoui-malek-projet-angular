# Product backlog

Local board for **Suivi du projet - SelmiDental**. Estimates are relative story points. Edit backlog.json and run `python docs/agile/render_backlog.py` to refresh both views.

- **Backlog** · SD-014, SD-019, SD-020, SD-030, SD-031, SD-032, SD-033, SD-034, SD-041, SD-042, SD-043, SD-044
- **À faire** · —
- **En cours** · SD-001, SD-002, SD-003, SD-004, SD-005, SD-013, SD-037, SD-039
- **En revue** · SD-006, SD-007, SD-008, SD-009, SD-010, SD-011, SD-012, SD-015, SD-016, SD-017, SD-018, SD-021, SD-022, SD-023, SD-024, SD-025, SD-026, SD-027, SD-028, SD-029, SD-035, SD-036, SD-038, SD-040
- **Terminé** · —

### SD-001 — Confirm lab requirements and release boundaries

Sprint 0 | P0 | Setup | En cours | 3 points

As a lab owner I want approved scope.

Record the physical and digital workflows and decisions that require the laboratory owner.

Acceptance: Validate workflow, privacy gates, exact equipment TBD.
Dependencies: None.
Evidence: PRODUCT.md and SECURITY.md reviewed; lab confirmation pending.

### SD-002 — Prepare brand assets and design system

Sprint 0 | P0 | Setup | En cours | 3 points

As a visitor I want consistent branding.

Inventory publishable graphics and distinguish reference-only equipment imagery.

Acceptance: Approve palette, logo, FR/EN and asset rights.
Dependencies: None.
Evidence: 28 raster files decoded and six SVGs parsed; four catalog photos await rights confirmation.

### SD-003 — Initialize repository and Kanban

Sprint 0 | P0 | Setup | En cours | 2 points

As a student I want traceable work.

Prepare the local history and the five-state board for later course-org synchronization.

Acceptance: Org invitation verified; five columns; issue template; actual branches and PRs.
Dependencies: None.
Evidence: GitHub repository maleknas/SelmiDental is public. All 25 genuine branch tips were published after the protected Preview URL was sanitized from reachable history; authenticated GitHub API reports main as the default branch. Issue, Project and professor-access verification remain in progress.

### SD-004 — Install and verify skills and MCPs

Sprint 0 | P0 | Setup | En cours | 3 points

As a developer I want reviewed tooling.

Review and install the selected design and framework skills and configure the five MCPs.

Acceptance: Review sources and hooks; verify skills and MCP list; no production access.
Dependencies: None.
Evidence: All six skills discovered. Context7 and Playwright handshakes verified. Cloud OAuth pending.

### SD-005 — Validate UML and data model

Sprint 0 | P0 | Design | En cours | 3 points

As a developer I want a clear architecture.

Model role boundaries, case transitions, booking contention and the local deployment.

Acceptance: Use case, sequence, state, class and deployment diagrams reviewed.
Dependencies: SD-001.
Evidence: See docs/architecture/diagrams.md; lab review pending.

### SD-006 — Scaffold Angular and NestJS

Sprint 1 | P0 | Foundation | En revue | 3 points

As a developer I want a running stack.

Boot a routed Angular shell and exercise the Nest health route over HTTP.

Acceptance: Pinned dependencies; health endpoint; strict TypeScript; routing.
Dependencies: None.
Evidence: e09620d: strict Angular/Nest builds, router, lockfiles and live health endpoint.

### SD-007 — Add PostgreSQL Prisma migrations and seed

Sprint 1 | P0 | Foundation | En revue | 3 points

As a professor I want reproducible demo data.

Introduce persistent tables, migrations and repeatable demo fixtures.

Acceptance: Migrations and fictional data; no credentials required.
Dependencies: SD-006.
Evidence: PostgreSQL 17.12 answered locally; migration and seed each ran twice; one zirconia service after both runs.

### SD-008 — Docker Compose local environment

Sprint 1 | P0 | Foundation | En revue | 5 points

As a professor I want one command.

Compose the local database, storage, mail catcher, API and web server.

Acceptance: docker compose up --build; frontend 4200; API 5000; health checks; MinIO and Mailpit.
Dependencies: SD-006, SD-007.
Evidence: 17 Dec 2026: a second isolated project (selmidental_academic_clean_20261217) ran docker compose up --build -d on newly created PostgreSQL, MinIO and credential volumes. All services became healthy; test/docker-smoke.mjs passed readiness, Swagger, SPA/proxy, seed and FR/EN Mailpit delivery. Four DB suites and 22 Chrome cases passed. Two earlier parallel npm installs hit ECONNRESET; sequential Compose build succeeded. No prior containers or volumes were deleted.

### SD-009 — Set up Swagger and API conventions

Sprint 1 | P0 | Foundation | En revue | 2 points

As an API consumer I want documentation.

Expose the versioned API through a documented OpenAPI contract.

Acceptance: All initial endpoints have DTOs, params, codes; /swagger works.
Dependencies: SD-006.
Evidence: 17 Dec 2026: generated OpenAPI contract and local Chrome Swagger UI passed; fresh Docker /swagger, /swagger-json and /swagger/swagger-ui-bundle.js returned 200. Hosted Preview asset fix still needs approved deployment and browser verification; no remote PR exists.

### SD-010 — Create FR/EN shell and design tokens

Sprint 1 | P0 | Foundation | En revue | 3 points

As a visitor I want language choice.

Expose persistent French and English navigation using shared brand tokens.

Acceptance: Language persists; responsive shell; keyboard accessible.
Dependencies: SD-006, SD-002.
Evidence: Angular component/service tests and three Playwright widths passed. French/English switching survives reload.

### SD-011 — Build landing and about pages

Sprint 2 | P0 | Marketing | En revue | 5 points

As a visitor I want to understand lab expertise.

Present the laboratory, workflow and approved photography in both languages.

Acceptance: Approved logo, emerald hero, factual bilingual copy, mobile and desktop.
Dependencies: SD-010.
Evidence: Bilingual laboratory overview and standalone about page. 11 Dec 2026 marketing refinement: premium emerald/ivory responsive hero with interactive, optimized, attributed CC BY 3.0 dental cast; equipment imagery and laboratory presentation labeled illustrative/unconfirmed. Focused Chrome Playwright passed at 375, 768 and 1440 px; screenshots in docs/screenshots/marketing. Visual approval and image rights remain pending.

### SD-012 — Implement services CRUD

Sprint 2 | P0 | Marketing | En revue | 5 points

As staff I want to maintain service catalog.

Connect staff service editing to the public catalog.

Acceptance: Full API CRUD, validation, forms, reusable service card, @Input/@Output.
Dependencies: SD-007, SD-009.
Evidence: Published-only public catalog, staff list/create/update/archive API, validated bilingual forms and reusable service card. 11 Dec 2026: optional cover and multiple gallery photos selected from a curated local demo library; migration 0007 preserves existing services, API validates photo IDs, and focused DB/Chrome tests passed. Arbitrary uploads and image rights approval are outside this refinement milestone.

### SD-013 — Technology showcase and CRUD

Sprint 2 | P0 | Marketing | En cours | 3 points

As staff I want equipment content.

Manage equipment entries with editable translations and model confirmation.

Acceptance: White-stage assets, unknown models labeled, editable content.
Dependencies: SD-012.
Evidence: 15 Dec 2026 Sprint 6.6: four owner-approved optimized product WebPs; bilingual technology rows persisted by migration 0010; ADMIN-only edit of names, descriptions, photo choice, order and publication. Public API serves published rows. Local website authorization test 1/1 and Playwright desktop/tablet/mobile review passed. Create/delete and arbitrary photo upload are not implemented; visual owner review remains.

### SD-014 — Contact form and acknowledgment

Sprint 2 | P0 | Marketing | Backlog | 3 points

As a dentist I want to contact lab.

Submit a validated inquiry and inspect the local acknowledgment.

Acceptance: Reactive form, server validation, rate limit, Mailpit confirmation.
Dependencies: SD-009, SD-010.

### SD-015 — Google identity and local demo login

Sprint 3 | P0 | Auth | En revue | 5 points

As a user I want secure login.

Identify returning users and isolate demo access by environment.

Acceptance: Server verifies token; demo only local; auth tests.
Dependencies: SD-006, SD-007.
Evidence: Local DB-backed login/registration, scrypt, throttling, one-hour hashed sessions and local-only demo endpoints are tested. Google ID-token verification is covered with generated local keys; the owner previously reported real Google sign-in working. On 17 Dec 2026 the isolated auth DB suite and Chrome registration, staff and admin flows passed. Hosted Google sign-in remains unverified.

### SD-016 — Roles and client verification

Sprint 3 | P0 | Auth | En revue | 5 points

As staff I want to approve dentists.

Grant verified-client membership through a staff decision and audit privileged changes.

Acceptance: USER default, CLIENT approval, ADMIN-only staff grant; API denies escalation.
Dependencies: SD-015.
Evidence: USER is the default role. A USER records a clinic and requests verification; STAFF/ADMIN approve (role becomes CLIENT) or reject. Only ADMIN changes roles; ADMIN cannot be granted through the API; nobody can change their own role. Verification decisions and role changes are written to AuditEvent in the same transaction. Covered by test/auth.test.mjs and Playwright at 375/768/1440.

### SD-017 — Guards and interceptors

Sprint 3 | P0 | Auth | En revue | 3 points

As a user I want protected routes.

Enforce route access and centralize session and API errors.

Acceptance: Guard redirects; auth/error interceptor; API enforcement.
Dependencies: SD-015, SD-016.
Evidence: Angular roleGuard/authGuard/staffGuard redirect with a returnUrl that is checked to stay on this site; authInterceptor adds the bearer token only to /api/v1 calls; sessionErrorInterceptor clears the session on 401 and opens /connexion. The API enforces the same rules with SessionGuard + @Authorize (401/403, documented in Swagger). Unit and e2e tests passed.

### SD-018 — Clinic and profile management

Sprint 3 | P0 | Auth | En revue | 3 points

As a client I want correct clinic information.

Let dentists maintain authorized clinic and address details.

Acceptance: Authorized update, ownership checked; bilingual form.
Dependencies: SD-016.
Evidence: GET/PUT /me/clinic lets USER/CLIENT keep their own clinic; GET /clinics/:id allows staff or members only (cross-dentist access returns 403 in tests). Bilingual account page with a reactive form and custom validators for Tunisian postal codes and phone numbers; the server validates the same rules and stores phones as +216 XX XXX XXX.

### SD-019 — Portfolio CRUD and publish controls

Sprint 4 | P0 | Portfolio | Backlog | 5 points

As staff I want to publish approved work.

Manage media-rich portfolio records with explicit publication approval.

Acceptance: Full CRUD second entity; only published items public; media metadata.
Dependencies: SD-012, SD-016.

### SD-020 — Implement reusable STL viewer

Sprint 4 | P0 | Portfolio | Backlog | 5 points

As a dentist I want to inspect work.

Render a synthetic STL with responsive controls and clean up GPU resources.

Acceptance: Rotate, zoom, reset, lazy load, error fallback; synthetic sample only.
Dependencies: SD-019.

### SD-021 — Implement object storage adapters

Sprint 4 | P0 | Portfolio | En revue | 5 points

As staff I want safe files.

Authorize private object transfers and validate finalized uploads.

Acceptance: MinIO local; signed upload/download; size and type checks; private/public separation.
Dependencies: SD-007, SD-016.
Evidence: 11 Dec: private MinIO adapter; migration 0005; 120s signed PUT, 60s signed download, type/content/10 MiB checks, quarantine to immutable private key, ownership rechecked. Local storage integration 1/1 passed after correcting community MinIO CORS. Backend build passed. R2/public portfolio and 3D deferred.

### SD-022 — Manage available appointment slots

Sprint 5 | P0 | Booking | En revue | 5 points

As staff I want to configure calendar.

Maintain non-overlapping availability windows in the laboratory timezone.

Acceptance: Create/edit/remove unoccupied slots; no overlap; timezone display.
Dependencies: SD-007, SD-016.
Evidence: Migration 0003: AvailabilitySlot (timestamptz) with CHECK end>start and a gist exclusion constraint against overlapping windows. Staff-only GET /availability/manage, POST, PUT /:id, DELETE /:id (only free slots: 409 if held/booked; deleting keeps past appointment history via SET NULL), audited. Public GET /availability lists free future slots. Staff page /admin/rendez-vous edits in Tunis time (custom futureLabSlotValidator, LabDatePipe). test/booking.test.mjs: overlap 409 incl. 3 concurrent creations (1 wins), validation 400, 401/403.

### SD-023 — Request appointment and reserve slot

Sprint 5 | P0 | Booking | En revue | 5 points

As a user I want to book a meeting.

Reserve a slot atomically and release stale pending reservations.

Acceptance: Reactive form/custom validator; concurrent requests cannot double book.
Dependencies: SD-022.
Evidence: POST /appointments (USER/CLIENT) locks the slot row, expires elapsed holds with database time, enforces max 3 open requests and inserts PENDING with holdUntil = min(now+24 h, slot start); partial unique index Appointment_live_slot_key backs it up. Six concurrent requests for one slot: exactly one 201, five 409. Elapsed hold -> EXPIRED with history, slot reusable. /rendez-vous page: slots grouped by Tunis day, reactive form (required + slot-still-offered validator, 10–1000 char reason), own list with cancel. Playwright at 375/768/1440.

### SD-024 — Approve reject cancel or reschedule

Sprint 5 | P0 | Booking | En revue | 5 points

As staff I want to manage requests.

Record decisions and counterproposals and queue the corresponding notifications.

Acceptance: Atomic slot release/confirm; history; notifications with date/time.
Dependencies: SD-023.
Evidence: PATCH /appointments/:id/decision (ACCEPT, REJECT, RESCHEDULE to a free slot) and PATCH /:id/cancel (owner or staff). Slots locked in ID order then the appointment; occupied target -> 409 and the original is kept (tested). AppointmentEvent history (actor, from/to status, time, internal note) returned by GET /appointments/:id; non-owner gets 403. Each change enqueues a dated notification. Staff UI: accept/reject, reschedule picker, cancel; Playwright accept+reschedule+cancel.

### SD-025 — Transactional email adapter

Sprint 5 | P0 | Booking | En revue | 3 points

As a dentist I want confirmation.

Deliver localized messages with retryable, uniquely keyed outbox events.

Acceptance: Mailpit demo; FR/EN; idempotency; failure logged; no sensitive data.
Dependencies: SD-007.
Evidence: EmailOutbox idempotency, retry, failure visibility and FR/EN templates are covered by the booking DB suite. On 17 Dec 2026 the fresh isolated Compose smoke test delivered FR/EN synthetic messages to Mailpit and confirmed one attempt per row. No external email was sent.

### SD-026 — Create dental case from physical or digital inputs

Sprint 6 | P0 | Production | En revue | 8 points

As a client I want to submit work.

Capture case material, authorized clinic, impression type and due dates.

Acceptance: Unique code, deadline, required fields, own clinic only, attachments private.
Dependencies: SD-012, SD-018, SD-021.
Evidence: 11 Dec 2026: authorized clinic case creation and bilingual submission; integrated SD-021 private upload and download in the case UI. Focused Compose Chrome flow passed with synthetic PDF, case portal and staff transition. Case API suite passed 1/1. Owner/course review pending; no real patient data.

### SD-027 — Case status transitions and history

Sprint 6 | P0 | Production | En revue | 5 points

As staff I want to track production.

Record allowed production and rework steps and an attributable history.

Acceptance: Server validates transitions; rework; history actor/time; no unauthorized changes.
Dependencies: SD-026.
Evidence: 11 Dec 2026: migration 0006 expands status constraint and backfills creation history from real timestamps. Server transition graph, stale-status lock, reason validation, digital STL gate and atomic history/audit. Focused case API suite 1/1 passed, including race and unauthorized transition checks; Chrome staff transition passed. Owner/course review pending.

### SD-028 — Dentist portal with case list and detail

Sprint 6 | P0 | Production | En revue | 5 points

As a client I want to track orders.

Present an authorized case list and a routable timeline.

Acceptance: Route :id, filters with Signals, no cross-client access.
Dependencies: SD-026, SD-027.
Evidence: 11 Dec 2026: clinic-scoped GET /cases, /dossiers list with Signal status filter, /dossiers/:id detail with timeline and private files. Cross-clinic list/detail checks passed in focused API suite; Chrome dentist flow passed and portal screenshot inspected. Owner/course review pending.

### SD-029 — Staff dashboard and deadline pipe

Sprint 6 | P0 | Production | En revue | 3 points

As staff I want to identify late work.

Compute staff workload and deadline indicators from current records.

Acceptance: Actual counts, custom remaining-time pipe, status filters, loading/error states.
Dependencies: SD-027.
Evidence: 11 Dec 2026: /admin/dossiers dashboard computes active, overdue and ready counts from authorized case records; Signal status filter, loading/error/empty states and CaseRemainingPipe. Chrome staff dashboard and transition flow passed; screenshot inspected. Owner/course review pending.

### SD-030 — Schedule collection and delivery

Sprint 7 | P0 | Logistics | Backlog | 5 points

As staff I want organized transport.

Schedule incoming impressions and outgoing finished work at clinic addresses.

Acceptance: Physical vs digital handling; clinic address; scheduled times; statuses.
Dependencies: SD-026, SD-027.

### SD-031 — Confirm pickup and delivery

Sprint 7 | P0 | Logistics | Backlog | 3 points

As staff I want traceable handover.

Confirm individual transport events and retain history on rescheduling.

Acceptance: Timestamps, history, reschedule, no false delivery.
Dependencies: SD-030.

### SD-032 — Newsletter opt-in and unsubscribe

Sprint 7 | P1 | Communication | Backlog | 3 points

As a user I want control of marketing.

Record affirmative consent and allow recipients to withdraw it.

Acceptance: Consent timestamps; unsubscribe; transactional separate.
Dependencies: SD-007, SD-025.

### SD-033 — Newsletter draft preview and send

Sprint 7 | P1 | Communication | Backlog | 5 points

As staff I want announcements.

Preview and deliver demo newsletters to eligible consented recipients.

Acceptance: Demo sends only; authorized recipients; duplicate prevention; approval before real send.
Dependencies: SD-016, SD-032.

### SD-034 — Production summary

Sprint 7 | P1 | Analytics | Backlog | 3 points

As staff I want workload visibility.

Aggregate production counts using selected date ranges.

Acceptance: Real aggregate counts, period filters, no fabricated metrics.
Dependencies: SD-027, SD-030.

### SD-035 — Unit tests for component and service

Sprint 8 | P0 | Quality | En revue | 3 points

As a professor I want Angular tests.

Exercise component behavior and injected services in isolation.

Acceptance: Actual executed test output; meaningful cases.
Dependencies: SD-006.
Evidence: 17 Dec 2026: frontend unit suite passed 28/28 in the preceding academic checkpoint; on freshly built isolated Compose images, four DB suites and all 22 Chrome browser tests passed with no skips. Component/service and authorization/booking/case coverage is mapped in docs/academic-compliance.md.

### SD-036 — API authorization and booking concurrency tests

Sprint 8 | P0 | Quality | En revue | 5 points

As a client I want privacy.

Verify permission boundaries and simultaneous reservations against the API and database.

Acceptance: IDOR denial, invalid transition, duplicate slot, error codes.
Dependencies: SD-016, SD-023.
Evidence: 17 Dec 2026: isolated catalog/auth/booking/cases DB suites passed 4/4, covering CRUD, role and object authorization, booking contention and case transitions. Broader security review and course acceptance remain pending.

### SD-037 — Playwright visual and functional audit

Sprint 8 | P0 | Quality | En cours | 5 points

As a user I want accessible UX.

Exercise both locales at all three target viewport widths.

Acceptance: 375/768/1440 screenshots, keyboard, FR/EN, loading/errors, anti-slop.
Dependencies: SD-010.
Evidence: 17 Dec 2026: isolated clean Compose regression passed 22/22 Chrome browser cases with no skips, including FR/EN and responsive flows. A whole-app keyboard, loading/error and visual review is still pending.

### SD-038 — Fresh Docker acceptance test

Sprint 8 | P0 | Quality | En revue | 3 points

As a professor I want a clean launch.

Start the stack with fresh isolated volumes and validate its advertised entry points.

Acceptance: Clean compose build, demo flows, no external account, Swagger screenshot.
Dependencies: SD-008, SD-009.
Evidence: 17 Dec 2026: a fresh isolated docker compose up --build -d launched all six services with generated credentials and no cloud account; smoke, four database suites and 22/22 Chrome cases passed. Swagger routes returned 200. Course acceptance remains pending.

### SD-039 — Configure development Neon and Vercel preview

Sprint 8 | P1 | Deploy | En cours | 3 points

As a developer I want a preview.

Inspect approved development infrastructure and verify compatibility before preview.

Acceptance: Approved cloud resources only; synthetic data; storage and email adapters.
Dependencies: SD-008.
Evidence: 14 Dec 2026: public full Angular Production at selmidental-preview.vercel.app with synthetic catalog, hosted password auth and directly protected API. 15 Dec Sprint 6.6: separate frontend/API Previews READY against Neon development branch migrated through 0010; owner-approved frontend deployment Share setting permits anyone with its link, while direct API keeps SSO. Isolated Playwright loaded the share link; public technology/website APIs returned 200 and anonymous /auth/me returned 401. Production was not promoted. Google login, private R2 uploads and external mail remain outstanding; Neon development branch expires 21 Dec 2026 20:20 Tunis.

### SD-040 — Complete README and requirement traceability

Sprint 9 | P0 | Docs | En revue | 3 points

As a professor I want reproducibility.

Cross-reference coursework with reproducible commands, screenshots and committed source.

Acceptance: Commands, URLs, source attribution, Swagger screenshot, actual evidence.
Dependencies: SD-006, SD-009.
Evidence: README documents clean Compose launch, URLs, assets and checks; Swagger screenshot is included. docs/academic-compliance.md maps requirements to actual source and verified tests. Professor review remains pending.

### SD-041 — Write French report and presentation

Sprint 9 | P0 | Docs | Backlog | 5 points

As a student I want clear defense materials.

Explain business workflows, architecture and verified results in French.

Acceptance: Explain architecture, diagrams, tradeoffs, tests, results and limitations.
Dependencies: SD-040.

### SD-042 — Practice individual defense

Sprint 9 | P0 | Docs | Backlog | 2 points

As a student I want to explain my code.

Rehearse the demo and explanations using the local stack.

Acceptance: Demo script, Q&A, identify actual file paths, backup demo.
Dependencies: SD-041.

### SD-043 — Professional launch readiness

Sprint 9 | P1 | Launch | Backlog | 5 points

As lab owner I want controlled rollout.

Obtain operational, privacy and publication approvals for professional use.

Acceptance: Privacy/legal approval, authorized images, commercial plan, backups, training, explicit go-live approval.
Dependencies: SD-036, SD-038.

### SD-044 — QR tracking and printable case sheet

Sprint 10 | P2 | Future | Backlog | 5 points

As staff I want easier tracking.

Evaluate printable tracking aids after required workflows are delivered.

Acceptance: Optional after MVP; no personal data in QR.
Dependencies: SD-031.
