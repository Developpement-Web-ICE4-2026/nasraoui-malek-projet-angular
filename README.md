# SelmiDental

SelmiDental is a bilingual platform for a Tunisian dental prosthetics laboratory and an individual Angular coursework project. The academic demo runs locally with Docker Compose. The separate online environment hosts the full Angular application and a protected NestJS API with synthetic data only. [Development status](DEVELOPMENT-STATUS.md) tracks implemented features and outstanding work.

The public site explains services and laboratory technology. Dentists can request appointments and track dental cases; staff can manage the service catalog, availability, verification and case progress. The frontend is standalone Angular 22.2.2 with TypeScript 6.0.3. NestJS 12 exposes versioned REST endpoints documented by Swagger; Prisma 7 uses PostgreSQL 17. The browser calls the API through HttpClient, while route guards and API authorization protect private workflows. French is the default language and English can be selected in the header. See [architecture](docs/architecture/ARCHITECTURE.md) and [coursework mapping](docs/academic-compliance.md).

## Academic demo: one-command Docker launch

Install Docker Desktop with Compose and start its engine. Allow the first image and locked npm package downloads; later local operation does not require cloud credentials. Ports 4200, 5000, 8025 and 9000 must be free. No `.env` is needed for the public demo. For optional staff accounts, copy `.env.example` to an ignored root `.env` and set only local demo email/password pairs. Then run this from the repository root:

```sh
docker compose up --build
```

The first run needs network access for images and locked npm packages; it needs no cloud account or credentials. Compose generates local database and storage credentials, waits for PostgreSQL and MinIO, applies Prisma migrations, seeds the demo catalog, and starts Angular/Nginx, NestJS and Mailpit. Keep this terminal open. If ports 4200 or 5000 are already occupied, stop the other process first. Optional staff/admin demo credentials can be placed in a root `.env` copied from `.env.example`; empty values disable those accounts. Demo accounts work only with `APP_MODE=local`. If parallel image builds overload the npm connection, set `COMPOSE_PARALLEL_LIMIT=1` and rerun the same command.

Open the [frontend](http://127.0.0.1:4200/), [API health](http://127.0.0.1:5000/api/v1/health), [Swagger](http://127.0.0.1:5000/swagger), [database readiness](http://127.0.0.1:5000/api/v1/health/ready), and [Mailpit](http://127.0.0.1:8025/). MinIO is on loopback port 9000. Run the existing smoke check from a second terminal:

```sh
docker compose exec -T api node test/docker-smoke.mjs
```

This checks readiness, Swagger, Nginx routes, MinIO, the seed and synthetic email delivery to Mailpit. Stop with `Ctrl+C` followed by `docker compose down`; keep volumes to preserve the local demo database. A second isolated fresh-volume `up --build -d`, smoke, four database suites and 22 Chrome browser cases passed on 17 December 2026. The first two parallel build attempts had npm `ECONNRESET`; sequential image builds succeeded without dependency changes.

## Professional online environment

The [public full application](https://selmidental-preview.vercel.app/) serves Angular and routes `/api/v1` to a separate, directly SSO-protected NestJS deployment. Password registration/login, persistent sessions and the synthetic service catalog work online. The Sprint 6.6 redesign is deployed as a **Preview** in the same Vercel frontend project, backed by a separate directly SSO-protected API Preview and the Neon development branch. Open its deployment in Vercel and use **Share → Copy Link** to obtain the current public review link; anyone with that link can view the marketing site, while private app routes still require SelmiDental login. The development branch expires 21 December 2026 at 20:20 Tunis time. Production has **not** been promoted to the Sprint 6.6 design. Real hosted Google sign-in remains unverified. Hosted private R2 uploads and external email remain unavailable. See the [deployment record](docs/deployment/PROFESSIONAL-PLAN.md) for boundaries. The academic Compose stack does not use Neon, Vercel or R2. Use synthetic records only; do not upload patient data.

### Native development without Compose

Use Node 22.23.1, npm and a local PostgreSQL database. Configure only local values in ignored `backend/.env.local` (see `.env.example`). From `backend`, run `npm ci`, `npm run build`, `npm run db:migrate`, `npm run db:seed`, then `npm start`. From a separate terminal in `frontend`, run `npm ci` and `npm start`. This route needs a running local PostgreSQL instance; the Compose path above supplies all demo dependencies.

![French laboratory overview at 1440 pixels](docs/screenshots/foundation/fr-1440.png)

[Mobile capture](docs/screenshots/foundation/fr-375.png) · [Tablet capture](docs/screenshots/foundation/fr-768.png)

## API documentation

Open [Swagger UI](http://127.0.0.1:5000/swagger) and expand the health operation. Choose **Try it out** and **Execute** to inspect the response. The machine-readable contract is at [swagger-json](http://127.0.0.1:5000/swagger-json).

![Swagger UI rendered locally in Chrome on 17 December 2026](docs/screenshots/foundation/swagger-ui-current.png)

The local Chrome check runs with `npm run test:swagger-ui` from `frontend` after the backend build. It verifies rendered operations and browser errors. The API test also fetches the Swagger JavaScript assets. The hosted Swagger asset fix still needs a new Preview deployment and browser verification; no production setting was changed.

## Assets
`brand/logos/` contains the approved SelmiDental identity; `brand/equipment/SOURCES.md` records the owner-approved equipment product photos and their local optimized WebP copies. The Creality model name is withheld pending confirmation. No authentic laboratory interior or technician photographs have been supplied yet. The public cast model is attributed next to its viewer and is separate from private case files. [Before](docs/screenshots/marketing/pre-sprint-6-6-desktop.png) and [after desktop](docs/screenshots/marketing/sprint-6-6-desktop-local.png), [tablet](docs/screenshots/marketing/sprint-6-6-tablet-local.png), [mobile](docs/screenshots/marketing/sprint-6-6-mobile-local.png) and [admin](docs/screenshots/marketing/sprint-6-6-admin-local.png) captures show the local Sprint 6.6 build.

## Local and production infrastructure

Prisma uses `DATABASE_URL` for PostgreSQL. On the development PC, PostgreSQL 17.12 runs on loopback port 5433 and the API uses an ignored `backend/.env.local`. The initial migration creates the bilingual service catalog. Run `npm run db:migrate` and `npm run db:seed` inside `backend` after the build. The demo seed accepts only a local database and `APP_MODE=local`. [Database readiness](http://127.0.0.1:5000/api/v1/health/ready)

Sign-in and registration are at `/connexion`, the dentist account (profile, clinic, verification request) at `/compte`, and the staff workspace at `/admin/services` and `/admin/utilisateurs`. New local accounts always start as `USER`. For staff and admin sign-in, set `DEMO_STAFF_EMAIL`/`DEMO_STAFF_PASSWORD` and optionally `DEMO_ADMIN_EMAIL`/`DEMO_ADMIN_PASSWORD` (unique, 12–128 characters) in the ignored `backend/.env.local`. Compose reads the same names from the root `.env`; start from `.env.example` if needed. Empty credentials disable local staff bootstrap. Sessions are hashed and revocable in PostgreSQL. Local demo accounts are disabled outside `APP_MODE=local`; the hosted environment uses separate email or Google authentication.

For local Google sign-in, set `GOOGLE_CLIENT_ID` in the ignored `backend/.env.local`; the client ID is public and no Google client secret belongs in this app. To give one verified Google account the `ADMIN` role, also set `GOOGLE_ADMIN_EMAIL` to that account's exact email. Other Google accounts are created as `USER`. Register `http://localhost:4200` as an authorized JavaScript origin in Google Cloud, restart the API after changing its environment, and visit `http://localhost:4200/connexion` (use `localhost`, not `127.0.0.1`). The button appears when `/api/v1/auth/config` reports the client ID. Google test-user and consent-screen settings still apply.

The [Compose definition](docker-compose.yml) is the academic environment. It uses local Mailpit only; no external mail provider is enabled. The online marketing environment is built separately and does not connect to this local database.

### Tests and project structure

Run `npm test` and `npm run build` in `frontend`; run `npm test`, `npm run test:db` and `npm run build` in `backend`. Database integration tests require an isolated local PostgreSQL database and `APP_MODE=local`; do not point them at hosted data. Browser regression tests run from `frontend` with `PW_CHANNEL=chrome npm run e2e` after configuring a local test database. `npm run test:swagger-ui` checks the actual documentation page with Chrome. `frontend/src/app/` contains views, reusable components, services and pipes; `backend/src/` contains controllers, auth and business services; `backend/prisma/` contains the schema and migrations; `docs/` contains architecture, backlog and screenshots.

Known limitations: hosted Swagger UI requires a new approved Preview verification, and the professor's GitHub organization/access and repository naming remain unverified. Some portfolio, logistics and newsletter work remains on the backlog. Use fictional case references and files only.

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
