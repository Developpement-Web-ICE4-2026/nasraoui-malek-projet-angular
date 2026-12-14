# Professional online environment: deployment plan

Prepared 14 December 2026 for owner review. This is a plan, not an online release. The academic `docker compose up --build` stack remains independent and unchanged. Use synthetic records only until the privacy, hosting and lab workflow reviews in `SECURITY.md` are complete.

## Current state and access diagnosis

- The existing Vercel project is `selmidental-preview`, with no Git connection. Its READY deployment `selmidental-preview-dxiqrytat-selmi-dental.vercel.app` targets **Preview**. An unauthenticated request to `/` returns HTTP 302 to Vercel SSO; the project protects deployment URLs and exempts production domains. The expected default production domain `selmidental-preview.vercel.app` currently returns `DEPLOYMENT_NOT_FOUND` (404), and `vercel alias ls` shows no alias. There is no verified public URL.
- `frontend/vercel.json` runs `npm run build:preview`; `environment.preview.ts` removes private routes and `catalog.ts` substitutes one static sample service. Publishing that build would only publish a marketing demonstration. The owner asked for the **working application**, so a frontend-only Production promotion would be misleading.
- The owner confirmed permission to publish the four supplied equipment photos on 14 December. They remain illustrative because exact lab equipment models are unconfirmed. The cast model has CC BY 3.0 attribution in `hero-model.ts`.
- An authenticated `vercel curl` check returned HTTP 200 for `/`, `/laboratoire`, `/services/zirconia`, all four equipment WebPs and the cast STL. This verifies hosted files and route rewrites only. It bypasses Preview protection and does not verify public access, rendered translations, responsive layout or rotation.

## Required work before a functional online release

| Boundary | Current implementation | Required online work and acceptance evidence |
|---|---|---|
| Frontend and API routing | Angular uses relative `/api/v1` calls; Docker Nginx proxies them. Vercel serves only the public preview build. | Build the full Angular configuration for the professional site only when its API is ready. Route `/api/v1` and `/swagger` to a separately deployed NestJS API through a verified same-origin Vercel rewrite; verify deep links, auth and no calls to localhost. Keep the protected Preview for review. |
| NestJS runtime | `backend/src/main.ts` listens on a local port and has no Vercel function entry point. | Add a serverless-compatible request handler, pinned build configuration and bounded database connections. Verify health and Swagger on the hosted API before exposing the full frontend. |
| PostgreSQL | Compose owns local PostgreSQL. `DatabaseService` reads `DATABASE_URL`; the development Neon branch previously answered `SELECT 1` but was reported to expire on 17 December. | Reverify a separate hosted development database, connection limits and expiration. Apply checked-in migrations explicitly using a direct migration connection; never run migrations on each function cold start. Use a separate production database only after release approval. Do not copy local data. |
| Sessions and authorization | `SessionService` stores bearer tokens in a process-local `Map`; this cannot survive serverless instances. Local demo login is correctly disabled outside `APP_MODE=local`. | Persist short-lived, revocable sessions in the database (store only token hashes), keep role re-read on each request, and test logout/expiry and 401/403/ownership across independent requests. Do not enable local demo accounts online. |
| Google authentication | Server validates ID tokens; the frontend has a sign-in control. | Configure the exact approved public origin and hosted client ID, a restricted CORS/same-origin policy, and a real hosted round trip. Confirm owner/admin assignment without public escalation. |
| Private attachments | `StorageService` deliberately rejects nonlocal mode and nonlocal endpoints. Compose MinIO is local. | Add an explicit R2 adapter with a dedicated private bucket and scoped credentials; sign direct browser uploads only after case authorization, validate final bytes and enforce allowed origins. Test cross-clinic denial and signed URL expiry with synthetic files. No actual patient files. |
| Transactional mail | Mail transport is local Mailpit only; hosted outbox rows would remain pending. | Before real email is approved, show the outbox as unsent and label email as unavailable in the hosted demo. If real sending is later approved, add a provider adapter and authenticated retry worker with idempotency; verify consent and no health details in messages. |
| Public content | Preview catalog is one hard-coded zirconia record; local catalog is database backed. Supplied photos have owner-confirmed publication permission. | Decide which synthetic catalog records to publish in the online database; verify FR/EN, photos, model attribution and reduced-motion behavior. Clearly mark sample content and unfinished services. |

## Release sequence for review

1. Implement and test the hosted API, persistent sessions, database connection/migration path, private R2 adapter and same-origin routing on an isolated development environment. Keep Compose behavior and credentials separate.
2. Use only synthetic test accounts and records. Verify authorization, booking concurrency, case ownership, upload isolation, Swagger and Google sign-in. Keep external email disabled until separately approved.
3. Deploy the full frontend and API to protected online test URLs. Inspect desktop/tablet/mobile navigation, FR/EN copy, images, reduced-motion and the rotating cast; capture actual screenshots and verify no private data reaches public assets or logs.
4. Present the tested deployment, database/storage boundaries, costs and privacy limits for owner approval. Only then assign a public Production domain or relax access protection. Do not treat the existing protected Preview URL as a public link.

No Vercel settings, aliases, deployments, Neon resources, R2 buckets or external mail were changed while preparing this plan.
