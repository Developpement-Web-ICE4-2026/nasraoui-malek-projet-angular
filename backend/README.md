# NestJS API

From this directory use `npm ci`, `npm run build` and `npm start`. The development server binds to loopback on port 5000. `API_HOST` and `API_PORT` override the binding when packaging the app.

`GET /api/v1/health` returns HTTP 200 and a JSON liveness value. It takes no input and reads no database or account information. Run `npm test` to build TypeScript and exercise the live application on an ephemeral loopback port.
