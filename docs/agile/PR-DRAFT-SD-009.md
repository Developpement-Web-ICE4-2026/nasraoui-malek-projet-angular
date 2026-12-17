# Draft PR — SD-009 Swagger documentation and UI assets

**Base:** confirm course repository default branch before publication. **Head:** `fix/academic-swagger-assets`. No remote PR exists.

## Change

- Describe every path/query parameter in the generated OpenAPI contract and supply response descriptions where decorators omitted them.
- Explicitly include Swagger UI distribution assets in the hosted NestJS function to address the previously reported missing `SwaggerUIBundle` script.
- Check the actual bundle and initialized page with HTTP and Chrome; add a local Swagger screenshot to the README.
- Record academic evidence and publication blockers without changing cloud settings.

## Acceptance evidence

- `npm.cmd --prefix backend test`: 5/5 passed, including OpenAPI parameter, request/response schema, descriptions and JavaScript asset checks.
- `npm.cmd --prefix frontend run test:swagger-ui`: passed in Chrome; Swagger page displayed the health operation and had no page errors.
- `npm.cmd --prefix frontend test`: 28/28 passed; `npm.cmd --prefix frontend run build`: passed.
- `COMPOSE_PARALLEL_LIMIT=1 docker compose -p selmidental_academic_clean_20261217 up --build -d`: passed with newly created volumes; smoke passed, four database suites passed and Swagger HTTP/UI asset routes returned 200. Two earlier parallel image builds failed at npm `ECONNRESET`; no dependency versions changed.
- `E2E_COMPOSE=1 PW_CHANNEL=chrome npm.cmd --prefix frontend run e2e`: 22/22 passed on the clean isolated project with local demo accounts. Test fixtures were updated for asynchronous session issuance, current navigation/content and lazy images.

## Review before merge

Deploy to an approved isolated Preview and check `/swagger`, `/swagger/swagger-ui-bundle.js` and browser rendering. Local Compose, CRUD/auth/booking/case and browser acceptance now pass; keep the hosted fix in review until that separate Preview check passes. Do not infer that production Swagger is repaired from local tests alone.
