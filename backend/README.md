# NestJS API

From this directory use `npm ci`, `npm run build` and `npm start`. The development server binds to loopback on port 5000. `API_HOST` and `API_PORT` override the binding when packaging the app.

`GET /api/v1/health` returns HTTP 200 and a JSON liveness value. It takes no input and reads no database or account information. Run `npm test` to build TypeScript and exercise the live application on an ephemeral loopback port.

`GET /api/v1/health/ready` checks the database using Prisma and returns 503 if unavailable. The runtime accepts a process-level `DATABASE_URL`, with an optional local default from `.env.local`. To use Neon, set that variable privately to the verified development branch URL in the API process. Restart the process after changing it. Migration commands use the same selection. Keep the Docker demo on its own PostgreSQL volume. The fixture script rejects nonlocal hosts. [Swagger UI](http://127.0.0.1:5000/swagger)
