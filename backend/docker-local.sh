#!/bin/sh
set -eu
test "${APP_MODE:-}" = local
DATABASE_URL="postgresql://selmi:$(cat /run/app-db/password)@db:5432/selmi"
export DATABASE_URL
npm run db:migrate
npm run db:seed
exec node dist/main.js
