#!/bin/sh
set -eu
export SELMI_APP_PASSWORD="$(cat /run/app-db/password)"
psql --set ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_password SELMI_APP_PASSWORD
CREATE ROLE selmi LOGIN PASSWORD :'app_password';
ALTER DATABASE selmi OWNER TO selmi;
SQL
