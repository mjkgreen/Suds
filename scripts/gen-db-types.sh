#!/bin/bash
# Regenerates src/types/database.generated.ts from the migrations: applies
# them to a scratch local Postgres (via supabase/tests/run.sh, which also runs
# the SQL tests), then runs `supabase gen types` against it. No Docker needed.
#
# Needs a local Postgres with PostGIS and a superuser, e.g.:
#   PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres npm run db:types
# DB_URL overrides the connection `supabase gen types` uses (a scratch local
# database, so no SSL: CI's Postgres container doesn't offer it).
#
# CI runs this and fails if the result differs from the committed file, so
# run it whenever you add a migration.
set -euo pipefail
cd "$(dirname "$0")/.."

# Pinned so every machine produces byte-identical output.
SUPABASE_CLI=supabase@2.122.1
OXFMT=oxfmt@0.81.0

DB=${TEST_DB:-suds_test}
DB_URL=${DB_URL:-"postgresql://${PGUSER:-postgres}:${PGPASSWORD:-postgres}@${PGHOST:-localhost}:${PGPORT:-5432}/$DB?sslmode=disable"}
OUT=src/types/database.generated.ts

bash supabase/tests/run.sh

tmp=$(mktemp --suffix=.ts)
npx -y "$SUPABASE_CLI" gen types typescript --db-url "$DB_URL" --schema public > "$tmp"
npx -y "$OXFMT" "$tmp" >/dev/null
{
  echo "// GENERATED FILE: do not edit by hand. Regenerate with \`npm run db:types\`"
  echo "// (applies supabase/migrations to a local Postgres and runs"
  echo "// \`supabase gen types\`). App-specific refinements live in ./database.ts."
  echo
  cat "$tmp"
} > "$OUT"
rm -f "$tmp"
echo "Wrote $OUT"
