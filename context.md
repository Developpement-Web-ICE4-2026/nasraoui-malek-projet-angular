# SelmiDental — shared project context

Updated 17 December 2026. This is the current handoff; historical milestone detail remains in `DEVELOPMENT-STATUS.md`. The academic compliance evidence is in `docs/academic-compliance.md`, and the course publication sequence is in `docs/agile/GITHUB-PUBLICATION-PLAN.md`.

## Current checkpoint

- Active branch: `fix/academic-swagger-assets`. Local commits are genuine; no Git remote, hosted PR or course Project exists. The preexisting untracked `.playwright-mcp/` directory is excluded from publication.
- Academic 26-row technical checkpoint: **23/26 PASS (88.5%)**. The remaining rows are hosted Swagger Preview verification (BLOCKED), course GitHub repository and PRs (BLOCKED), and remote five-status Project/issues with real deadlines (PARTIAL). Report and presentation are excluded by owner instruction.
- On 17 December, `selmidental_academic_clean_20261217` ran `docker compose up --build -d` with fresh generated credential, PostgreSQL and MinIO volumes on the standard ports. All services became healthy; smoke, four database suites, Swagger routes and 22/22 Chrome browser cases passed with no skips. The first test project `selmidental_academic_20261217` is stopped, with its containers and volumes retained. The second project remains running. Neither project's volumes were deleted.
- Two earlier parallel Docker builds failed at npm `ECONNRESET`. `COMPOSE_PARALLEL_LIMIT=1` built both locked npm images successfully; no dependency or Dockerfile changes were needed. Initial browser attempts exposed sandbox EPERM, missing Compose demo credentials and stale test expectations. The case fixture now awaits session issuance; browser tests match current navigation and load lazy images before inspecting them. The final clean-project runs passed.
- The academic Swagger UI, JSON contract, JavaScript bundle and API readiness returned HTTP 200 inside Docker. The hosted Swagger asset repair is only local source until an approved Preview deployment and browser check. No hosted service or production database was changed in this checkpoint.
- GitHub authentication and `Angluar-ICE4` organization permission could not be verified: `gh` is absent, the GitHub connector is not installed, browser access was unavailable and no remote is configured. The organization spelling, repository convention, real deadlines and publication scope still need course confirmation. Do not push or create remote resources without owner approval.

## Durable product and architecture decisions

- This is an individual Angular coursework project for an existing Tunisian dental prosthetics laboratory. The academic Compose demo is independent of the professional hosted environment. Use fictional data only; never load patient records.
- Frontend: standalone Angular 22.2.2 and TypeScript 6.0.3, pinned lockfile, French default and English option, approved SelmiDental identity. NestJS 12 REST, Prisma 7 and PostgreSQL 17 power the API. Do not change versions without verification.
- Public site, dentist portal and staff workspace are implemented through Sprint 6.6. Service and availability CRUD, local authentication, roles, client verification, appointments, case submission, private attachments, case transitions and dashboards have local evidence. Service DELETE is logical unpublication; only free availability slots can be hard deleted. Professor acceptance of archive semantics remains open.
- Roles are USER, CLIENT, STAFF and ADMIN. New local accounts are USER; staff verifies dentists. Server authorization, clinic ownership and audit are required even when Angular guards hide routes. Local demo identities are enabled only by `APP_MODE=local`; hosted authentication uses separate email/Google flows. Never bootstrap a public admin.
- Booking uses staff-managed slots, atomic reservation, 24-hour hold and Africa/Tunis display. Cases are clinic scoped, use fictional references and have audited staff transitions. Private case files never become public media. Physical pickup and final delivery are future logistics work, not Sprint 6 claims.
- No invoicing, prices or payments. Do not start Sprint 7, report, presentation or unrelated portfolio/logistics/newsletter work during the academic compliance sprint.
- Approved logos and four illustrative product photos are in use; exact equipment models and authentic laboratory photography still need confirmation. The public cast model is separately attributed. Brand guidance overrides generic design advice.
- The professional frontend Production remains separate from the Sprint 6.6 Preview. Hosted Google login, private R2 uploads and external mail remain unverified/unavailable. Do not mutate hosted environments without approval.

## Local evidence and next milestone

- Prior checkpoint: frontend unit tests 28/28, backend HTTP/OpenAPI tests 5/5, Angular/API builds and local Chrome Swagger UI passed. Current checkpoint: isolated clean Compose startup, smoke, four database suites and Chrome 22/22 passed. See exact commands and failure history in `docs/academic-compliance.md`.
- `docs/agile/backlog.json` has 44 issue drafts and the five required statuses: 16 Backlog, 7 En cours, 21 En revue, 0 Terminé. The generated CSV/Markdown views passed `render_backlog.py --check`. None of the review items is represented as formally accepted. Deadlines marked `TBD` are not invented.
- Next issue remains the approved course publication work under SD-003/SD-009, after organization access, naming, deadlines and the reviewed issue batch are known. Hosted Swagger needs a separately approved isolated Preview deployment and browser check. Stop at this milestone for owner/course review; do not start Sprint 7.
