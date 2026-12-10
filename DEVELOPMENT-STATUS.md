# SelmiDental development status

## Sprint 1 · local application foundation

The French-first Angular homepage and NestJS health API run locally. Swagger UI executes the current endpoint. The approved artwork is copied unchanged into the frontend. System sans-serif is the fallback for the proposed Manrope family.

| Work | Evidence |
|---|---|
| SD-003 local board | 44 items validated by `python docs/agile/render_backlog.py --check`. GitHub course access is pending. |
| SD-004 environment | All six skills discovered in Codex. Playwright and Context7 completed MCP handshakes. See [environment status](docs/setup/ENVIRONMENT-STATUS.md). |
| SD-005 conception | Use cases, domain classes, deployment, booking sequence, lifecycle and ERD in [architecture diagrams](docs/architecture/diagrams.md). Lab review pending. |
| SD-006/009/010 foundation | Strict standalone Angular, language service, localized route, versioned REST controller, OpenAPI, pinned dependency manifests and lockfiles. |

## Demonstration

Open the [homepage](http://127.0.0.1:4200/) and switch to English. Open [Swagger UI](http://127.0.0.1:5000/swagger) and execute the health operation. Commands for restarting both applications are in [README](README.md).

The Angular production build succeeded. `npm test` passed eight frontend tests across six files; the backend `npm test` passed four HTTP/contract tests. The database-backed `npm run test:catalog` passed, and `npm run e2e` passed all 10 Playwright tests in Chrome at 375, 768 and 1440 pixels. Browser coverage includes public catalog/about routes, bilingual staff CRUD, failure/empty states, and retry. Final [laboratory screenshots](docs/screenshots/foundation/laboratory-1440.png) and [staff screenshots](docs/screenshots/foundation/staff-1440.png) are available alongside 375px and 768px captures. The conservative minimum contrast of ivory on the darkened hero artwork was 5.02:1. The browser test account was ephemeral and not saved.

## Current and upcoming work

SD-007 runs PostgreSQL 17.12 on 127.0.0.1:5433 with a dedicated application login. A migration and seed each ran twice. The second migration found nothing pending and the service count stayed at one. Swagger executed `GET /api/v1/health/ready` against the local database with HTTP 200. Local connection settings reside outside Git. For a Windows restart, the native cluster is under `%LOCALAPPDATA%/SelmiDentalDemo/pg17` and its `pg_ctl.exe` is in the project-local `.tools/postgres-distribution/package/native/bin`.

**Seven of 44 backlog items (15.9%) have met their local technical acceptance checks**: SD-006, SD-007, SD-009, SD-010, SD-011, SD-012 and SD-035. They are in `En revue` pending course/user review. This count weights each issue equally. SD-011 now includes the bilingual laboratory overview and standalone about page. SD-012 adds a published-only public catalog and guarded local staff create/update/archive workflow with bilingual forms.

Sprint 2 is not fully complete. SD-013 (technology showcase and CRUD) and SD-014 (contact form and acknowledgment) remain in `Backlog`. The demo staff identity is strictly local-only; it is not production authentication. A clean `docker compose up --build` verification is also pending because Docker is not installed/available on this host.

SD-008 includes the frontend and backend Dockerfiles, PostgreSQL, MinIO and Mailpit. A static check parsed the six-service Compose definition and verified its build contexts, service dependencies and loopback port bindings. Docker Desktop and WSL are unavailable on this host, so the clean launch is pending. The non-container local demo remains available. Cloudflare R2 integration settings and private access boundaries are recorded in the architecture document. The owner has created Neon, Vercel and Cloudflare accounts. Course GitHub access, Resend, Google OAuth and domain purchase are pending.

Before production, confirm the proposed booking hold and equipment rights with the lab. The 24-hour pending hold and 30-minute slot are documented demo assumptions. The equipment photos remain development references.

The Vercel CLI authenticated and read one team. A Neon SQL smoke check returned 1 on development branch `selmidental-dev`, which expires 17 December 2026 at 20:20 Tunis time. The local API continues to use the local database. The separate hosted MCP sessions still require OAuth sign-in. [Environment details](docs/setup/ENVIRONMENT-STATUS.md)
