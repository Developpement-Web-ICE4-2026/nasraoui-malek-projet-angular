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

SD-007 introduces Prisma/PostgreSQL. SD-008 packages the frontend with Nginx and adds the API, PostgreSQL, MinIO and Mailpit to Docker Compose. The target demo command is `docker compose up --build` with the application on 4200, API on 5000 and Mailpit on 8025. Cloud services and the planned domain `selmidental.space` are pending owner configuration.

## Documentation

- [Environment, MCP sign-in and prerequisites](docs/setup/ENVIRONMENT-STATUS.md)
- [Architecture](docs/architecture/ARCHITECTURE.md) and [domain diagrams](docs/architecture/diagrams.md)
- [Local board and 44 work items](docs/agile/BACKLOG.md)
- [Academic traceability](docs/academic/REQUIREMENTS.md) and [defense walkthrough](docs/academic/ANGULAR-CONCEPTS.md)
- [Asset provenance](brand/equipment/SOURCES.md), [tool revisions](docs/tools-log.md) and [security boundaries](SECURITY.md)

Codex assisted with the tooling audit, scaffold, tests and documentation. The student should reproduce the checks, explain the code and follow the professor's AI disclosure requirements. Report and presentation materials are scheduled for Sprint 9.
