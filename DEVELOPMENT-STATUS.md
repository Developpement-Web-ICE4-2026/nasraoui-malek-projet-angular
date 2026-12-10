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

The Angular production build succeeded. The backend compiled and all three HTTP/contract tests passed. Playwright rendered the production bundle at 375, 768 and 1440 pixels, verified the viewport widths and captured [screenshots](docs/screenshots/foundation). The conservative minimum contrast of ivory on the darkened hero artwork was 5.02:1. The dedicated Angular and browser suites are being verified.

## Current and upcoming work

SD-007 adds PostgreSQL, migrations and synthetic catalog data. SD-008 packages the stack for the professor. Docker Desktop and WSL are unavailable on this host. Neon development-branch authentication, Vercel verification and R2 preparation are in progress. The owner has created the Neon project and Vercel and Cloudflare accounts. Course GitHub access, Resend, Google OAuth and domain purchase are pending. There are no published issues, remote PRs, deployments or external emails.

Before production, confirm the proposed booking hold and equipment rights with the lab. The 24-hour pending hold and 30-minute slot are documented demo assumptions. The equipment photos remain development references.
