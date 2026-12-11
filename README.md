# SelmiDental

SelmiDental is a bilingual platform for a Tunisian dental prosthetics laboratory and an individual Angular coursework project. The first slice includes a French-first laboratory overview, a persistent English switch and a versioned NestJS API. [Development status](DEVELOPMENT-STATUS.md) tracks implemented features and outstanding work.

## Run locally

Use Node 22.23.1 and npm. Start each application in a separate terminal from the repository root. The first installation downloads the locked packages.

```powershell
cd frontend
npm ci
npm start
```

```powershell
cd backend
npm ci
npm run build
npm start
```

Open the [laboratory overview](http://127.0.0.1:4200/) and the [API health response](http://127.0.0.1:5000/api/v1/health). The first route renders the approved wordmark and emerald background. The second returns `{"status":"ok"}`.

![French laboratory overview at 1440 pixels](docs/screenshots/foundation/fr-1440.png)

[Mobile capture](docs/screenshots/foundation/fr-375.png) · [Tablet capture](docs/screenshots/foundation/fr-768.png)

## API documentation

Open [Swagger UI](http://127.0.0.1:5000/swagger) and expand the health operation. Choose **Try it out** and **Execute** to inspect the response. The machine-readable contract is at [swagger-json](http://127.0.0.1:5000/swagger-json).

![Swagger UI executing the live health endpoint](docs/screenshots/foundation/swagger-health.png)

## Assets
`brand/logos/` approved original, transparent PNGs and traced SVGs; `brand/icons/`; `brand/backgrounds/` original emerald/ivory WebP; `brand/guidelines/` brand rules, previews and reference-only images; `brand/equipment/` supplied real photos, optimized white-stage versions and source catalog. Only use publication-approved assets on live site. Manufacturer alternate sources documented; downloads not included. No real STL scans included. Create a synthetic demo model in development, not a clinical artifact.

## Local and production infrastructure

Prisma uses `DATABASE_URL` for PostgreSQL. On the development PC, PostgreSQL 17.12 runs on loopback port 5433 and the API uses an ignored `backend/.env.local`. The initial migration creates the bilingual service catalog. Run `npm run db:migrate` and `npm run db:seed` inside `backend` after the build. The demo seed accepts only a local database and `APP_MODE=local`. [Database readiness](http://127.0.0.1:5000/api/v1/health/ready)

Sign-in and registration are at `/connexion`, the dentist account (profile, clinic, verification request) at `/compte`, and the staff workspace at `/admin/services` and `/admin/utilisateurs`. New local accounts always start as `USER`. For staff and admin sign-in, set `DEMO_STAFF_EMAIL`/`DEMO_STAFF_PASSWORD` and optionally `DEMO_ADMIN_EMAIL`/`DEMO_ADMIN_PASSWORD` (unique, 12–128 characters) in the ignored `backend/.env.local`. Compose reads the same names from the root `.env`; start from `.env.example` if needed. Empty credentials disable local sign-in. These credentials and the one-hour in-memory bearer session are for loopback demonstrations only, not production authentication.

For local Google sign-in, set `GOOGLE_CLIENT_ID` in the ignored `backend/.env.local`; the client ID is public and no Google client secret belongs in this app. To give one verified Google account the `ADMIN` role, also set `GOOGLE_ADMIN_EMAIL` to that account's exact email. Other Google accounts are created as `USER`. Register `http://localhost:4200` as an authorized JavaScript origin in Google Cloud, restart the API after changing its environment, and visit `http://localhost:4200/connexion` (use `localhost`, not `127.0.0.1`). The button appears when `/api/v1/auth/config` reports the client ID. Google test-user and consent-screen settings still apply.

The Docker entry point is `docker compose up --build`. Compose generates local database credentials, applies migrations, seeds the catalog, serves Angular through Nginx and starts MinIO and Mailpit. Set the optional demo staff credentials in the root `.env` to enable `/admin/services`; without them, staff sign-in remains disabled. Stop other processes using ports 4200 and 5000 before starting Compose. A fresh-volume build and startup passed on 11 December 2026, without cloud credentials. Open the app on 4200, API/Swagger on 5000, Mailpit on 8025 and local MinIO on 9000. [Compose definition](docker-compose.yml)

Run `docker compose exec -T api node test/docker-smoke.mjs` to check readiness, Swagger, Nginx proxy/SPA, MinIO, seeded catalog and actual localized Mailpit delivery with outbox idempotency. Only synthetic mail is sent to the local catcher; no external provider is enabled. API details: [Mailpit documentation](https://mailpit.axllent.org/docs/api-v1/).

Run the API integration tests with `npm run test:db` from `backend` (or `test:catalog` / `test:auth` separately); it requires the local database settings in `backend/.env.local` and checks that the database host is loopback before writing temporary test records. `npm run e2e` from `frontend` starts the API on port 5100 and the Angular app on 4210 for the browser checks (override with `E2E_API_PORT`/`E2E_WEB_PORT`; use `PW_CHANNEL=chrome` to use installed Chrome). Set `DEMO_STAFF_EMAIL`/`DEMO_STAFF_PASSWORD` and `DEMO_ADMIN_EMAIL`/`DEMO_ADMIN_PASSWORD` in the environment or local backend file to run the staff and admin flows.

## Documentation

- [Environment, MCP sign-in and prerequisites](docs/setup/ENVIRONMENT-STATUS.md)
- [Architecture](docs/architecture/ARCHITECTURE.md) and [domain diagrams](docs/architecture/diagrams.md)
- [Local board and 44 work items](docs/agile/BACKLOG.md)
- [Academic traceability](docs/academic/REQUIREMENTS.md) and [defense walkthrough](docs/academic/ANGULAR-CONCEPTS.md)
- [Asset provenance](brand/equipment/SOURCES.md), [tool revisions](docs/tools-log.md) and [security boundaries](SECURITY.md)

Codex assisted with the tooling audit, scaffold, tests and documentation. The student should reproduce the checks, explain the code and follow the professor's AI disclosure requirements. Report and presentation materials are scheduled for Sprint 9.

## Sprint 6: case tracking (SD-026–029 in review)

After rebuilding/restarting the API and running `npm run db:migrate` in `backend`, a verified CLIENT can submit a fictional physical or digital work request from `/compte`. The API checks clinic membership, assigns a unique code and records creation atomically. Staff may create/read through Swagger. Requested dates mean end of day in Tunis, subject to lab confirmation.

Verified clients can attach synthetic private PNG, JPEG, PDF or STL files after submission and track their own cases at `/dossiers` and `/dossiers/:id`. Staff use `/admin/dossiers` for live workload counts, status filters and authorized transitions. Digital work may enter RECEIVED only after a finalized STL is attached. The transition timeline records actor and time; rejection, cancellation and rework require a reason. These demo workflows remain in owner/course review. Focused checks: `docker compose exec -T api node --test test/cases.test.mjs` and, from `frontend`, `E2E_COMPOSE=1 PW_CHANNEL=chrome npm run e2e -- e2e/cases.spec.ts` (set environment variables using your shell). [Portal screenshot](docs/screenshots/cases/portal-en-1440.png) · [Dashboard screenshot](docs/screenshots/cases/dashboard-fr-1440.png)
