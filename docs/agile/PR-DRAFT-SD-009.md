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
- `docker compose config -q`: passed. `docker compose up --build`: blocked because Docker Desktop engine was unavailable.

## Review before merge

Deploy to an approved isolated Preview and check `/swagger`, `/swagger/swagger-ui-bundle.js` and browser rendering. Run clean Compose and synthetic CRUD/auth/case regression with the engine available. Keep the PR in review until those checks pass. Do not infer that production Swagger is repaired from local tests alone.
