# Product backlog
All items are proposed, not completed. P0 required, P1 professional enhancements, P2 optional. Deadlines TBD until actual submission date is known. Owner: Malek Nasraoui.

### SD-001 — Confirm lab requirements and release boundaries
Sprint 0 | P0 | Setup

As a lab owner I want approved scope.

Acceptance: Validate workflow, privacy gates, exact equipment TBD.

### SD-002 — Prepare brand assets and design system
Sprint 0 | P0 | Setup

As a visitor I want consistent branding.

Acceptance: Approve palette, logo, FR/EN and asset rights.

### SD-003 — Initialize repository and Kanban
Sprint 0 | P0 | Setup

As a student I want traceable work.

Acceptance: Org invitation verified; five columns; issue template; actual branches and PRs.

### SD-004 — Install and verify skills and MCPs
Sprint 0 | P0 | Setup

As a developer I want reviewed tooling.

Acceptance: Review sources and hooks; verify skills and MCP list; no production access.

### SD-005 — Validate UML and data model
Sprint 0 | P0 | Design

As a developer I want a clear architecture.

Acceptance: Use case, sequence, state, class and deployment diagrams reviewed.

### SD-006 — Scaffold Angular and NestJS
Sprint 1 | P0 | Foundation

As a developer I want a running stack.

Acceptance: Pinned dependencies; health endpoint; strict TypeScript; routing.

### SD-007 — Add PostgreSQL Prisma migrations and seed
Sprint 1 | P0 | Foundation

As a professor I want reproducible demo data.

Acceptance: Migrations and fictional data; no credentials required.

### SD-008 — Docker Compose local environment
Sprint 1 | P0 | Foundation

As a professor I want one command.

Acceptance: docker compose up --build; frontend 4200; API 5000; health checks; MinIO and Mailpit.

### SD-009 — Set up Swagger and API conventions
Sprint 1 | P0 | Foundation

As an API consumer I want documentation.

Acceptance: All initial endpoints have DTOs, params, codes; /swagger works.

### SD-010 — Create FR/EN shell and design tokens
Sprint 1 | P0 | Foundation

As a visitor I want language choice.

Acceptance: Language persists; responsive shell; keyboard accessible.

### SD-011 — Build landing and about pages
Sprint 2 | P0 | Marketing

As a visitor I want to understand lab expertise.

Acceptance: Approved logo, emerald hero, factual bilingual copy, mobile and desktop.

### SD-012 — Implement services CRUD
Sprint 2 | P0 | Marketing

As staff I want to maintain service catalog.

Acceptance: Full API CRUD, validation, forms, reusable service card, @Input/@Output.

### SD-013 — Technology showcase and CRUD
Sprint 2 | P0 | Marketing

As staff I want equipment content.

Acceptance: White-stage assets, unknown models labeled, editable content.

### SD-014 — Contact form and acknowledgment
Sprint 2 | P0 | Marketing

As a dentist I want to contact lab.

Acceptance: Reactive form, server validation, rate limit, Mailpit confirmation.

### SD-015 — Google identity and local demo login
Sprint 3 | P0 | Auth

As a user I want secure login.

Acceptance: Server verifies token; demo only local; auth tests.

### SD-016 — Roles and client verification
Sprint 3 | P0 | Auth

As staff I want to approve dentists.

Acceptance: USER default, CLIENT approval, ADMIN-only staff grant; API denies escalation.

### SD-017 — Guards and interceptors
Sprint 3 | P0 | Auth

As a user I want protected routes.

Acceptance: Guard redirects; auth/error interceptor; API enforcement.

### SD-018 — Clinic and profile management
Sprint 3 | P0 | Auth

As a client I want correct clinic information.

Acceptance: Authorized update, ownership checked; bilingual form.

### SD-019 — Portfolio CRUD and publish controls
Sprint 4 | P0 | Portfolio

As staff I want to publish approved work.

Acceptance: Full CRUD second entity; only published items public; media metadata.

### SD-020 — Implement reusable STL viewer
Sprint 4 | P0 | Portfolio

As a dentist I want to inspect work.

Acceptance: Rotate, zoom, reset, lazy load, error fallback; synthetic sample only.

### SD-021 — Implement object storage adapters
Sprint 4 | P0 | Portfolio

As staff I want safe files.

Acceptance: MinIO local; signed upload/download; size and type checks; private/public separation.

### SD-022 — Manage available appointment slots
Sprint 5 | P0 | Booking

As staff I want to configure calendar.

Acceptance: Create/edit/remove unoccupied slots; no overlap; timezone display.

### SD-023 — Request appointment and reserve slot
Sprint 5 | P0 | Booking

As a user I want to book a meeting.

Acceptance: Reactive form/custom validator; concurrent requests cannot double book.

### SD-024 — Approve reject cancel or reschedule
Sprint 5 | P0 | Booking

As staff I want to manage requests.

Acceptance: Atomic slot release/confirm; history; notifications with date/time.

### SD-025 — Transactional email adapter
Sprint 5 | P0 | Booking

As a dentist I want confirmation.

Acceptance: Mailpit demo; FR/EN; idempotency; failure logged; no sensitive data.

### SD-026 — Create dental case from physical or digital inputs
Sprint 6 | P0 | Production

As a client I want to submit work.

Acceptance: Unique code, deadline, required fields, own clinic only, attachments private.

### SD-027 — Case status transitions and history
Sprint 6 | P0 | Production

As staff I want to track production.

Acceptance: Server validates transitions; rework; history actor/time; no unauthorized changes.

### SD-028 — Dentist portal with case list and detail
Sprint 6 | P0 | Production

As a client I want to track orders.

Acceptance: Route :id, filters with Signals, no cross-client access.

### SD-029 — Staff dashboard and deadline pipe
Sprint 6 | P0 | Production

As staff I want to identify late work.

Acceptance: Actual counts, custom remaining-time pipe, status filters, loading/error states.

### SD-030 — Schedule collection and delivery
Sprint 7 | P0 | Logistics

As staff I want organized transport.

Acceptance: Physical vs digital handling; clinic address; scheduled times; statuses.

### SD-031 — Confirm pickup and delivery
Sprint 7 | P0 | Logistics

As staff I want traceable handover.

Acceptance: Timestamps, history, reschedule, no false delivery.

### SD-032 — Newsletter opt-in and unsubscribe
Sprint 7 | P1 | Communication

As a user I want control of marketing.

Acceptance: Consent timestamps; unsubscribe; transactional separate.

### SD-033 — Newsletter draft preview and send
Sprint 7 | P1 | Communication

As staff I want announcements.

Acceptance: Demo sends only; authorized recipients; duplicate prevention; approval before real send.

### SD-034 — Production summary
Sprint 7 | P1 | Analytics

As staff I want workload visibility.

Acceptance: Real aggregate counts, period filters, no fabricated metrics.

### SD-035 — Unit tests for component and service
Sprint 8 | P0 | Quality

As a professor I want Angular tests.

Acceptance: Actual executed test output; meaningful cases.

### SD-036 — API authorization and booking concurrency tests
Sprint 8 | P0 | Quality

As a client I want privacy.

Acceptance: IDOR denial, invalid transition, duplicate slot, error codes.

### SD-037 — Playwright visual and functional audit
Sprint 8 | P0 | Quality

As a user I want accessible UX.

Acceptance: 375/768/1440 screenshots, keyboard, FR/EN, loading/errors, anti-slop.

### SD-038 — Fresh Docker acceptance test
Sprint 8 | P0 | Quality

As a professor I want a clean launch.

Acceptance: Clean compose build, demo flows, no external account, Swagger screenshot.

### SD-039 — Configure development Neon and Vercel preview
Sprint 8 | P1 | Deploy

As a developer I want a preview.

Acceptance: Approved cloud resources only; synthetic data; storage and email adapters.

### SD-040 — Complete README and requirement traceability
Sprint 9 | P0 | Docs

As a professor I want reproducibility.

Acceptance: Commands, URLs, source attribution, Swagger screenshot, actual evidence.

### SD-041 — Write French report and presentation
Sprint 9 | P0 | Docs

As a student I want clear defense materials.

Acceptance: Explain architecture, diagrams, tradeoffs, tests, results and limitations.

### SD-042 — Practice individual defense
Sprint 9 | P0 | Docs

As a student I want to explain my code.

Acceptance: Demo script, Q&A, identify actual file paths, backup demo.

### SD-043 — Professional launch readiness
Sprint 9 | P1 | Launch

As lab owner I want controlled rollout.

Acceptance: Privacy/legal approval, authorized images, commercial plan, backups, training, explicit go-live approval.

### SD-044 — QR tracking and printable case sheet
Sprint 10 | P2 | Future

As staff I want easier tracking.

Acceptance: Optional after MVP; no personal data in QR.
