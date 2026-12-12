#!/usr/bin/env bash
# SQL tests (issue #177): loads every app's SQL into an empty Postgres with a
# stand-in for what Supabase provides (supabase_shim.sql), loads it twice (all
# our SQL must be safe to re-run), then runs the access tests.
#
# Needs a Postgres the current user can create databases on, e.g.
#   PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres bash supabase/tests/run.sh
# Never point it at a real Supabase project: it creates and drops its own database.
set -euo pipefail
cd "$(dirname "$0")/../.."

DB=${TEST_DB:-cortex_sql_tests}
PSQL=(psql -X -q -v ON_ERROR_STOP=1 --set=SHOW_CONTEXT=errors)

# The baseline bundles are frozen since migrations began: a change goes in supabase/migrations/NNNN_name.sql
if [ "$(bash supabase/migrate.sh baseline-sum)" != "$(cat supabase/migrations/BASELINE_SHA256)" ]; then
  echo "restore_all.sql / teach_all.sql / oratio_2026_10.sql changed after the baseline was frozen." >&2
  echo "Put the change in a new supabase/migrations/NNNN_name.sql instead (and revert the source edit)." >&2
  exit 1
fi

# The bundles must match their sources (they are what people run on Supabase)
tmp=$(mktemp -d)
cp supabase/restore_all.sql supabase/teach_all.sql "$tmp/"
bash supabase/build-restore.sh >/dev/null
for f in restore_all.sql teach_all.sql; do
  if ! cmp -s "$tmp/$f" "supabase/$f"; then
    echo "supabase/$f was out of date with its sources: run bash supabase/build-restore.sh and commit it." >&2
    exit 1
  fi
done

"${PSQL[@]}" -d postgres -c "drop database if exists $DB" -c "create database $DB"
run() { "${PSQL[@]}" -d "$DB" "$@" 2> >(grep -v -E 'NOTICE|wal_level|HINT:  Set wal_level' >&2); }

echo "Loading the schema…"
run -f supabase/tests/supabase_shim.sql
run -f supabase/restore_all.sql
echo "Loading it again (every file must be safe to re-run)…"
run -f supabase/restore_all.sql
run -f supabase/teach_all.sql

echo "Migrations on a project built from the bundles (baseline, then up)…"
export PGDATABASE=$DB
bash supabase/migrate.sh baseline
bash supabase/migrate.sh up --no-backup
[ "$(bash supabase/migrate.sh up --no-backup)" = "Up to date." ] || { echo "second 'up' did something" >&2; exit 1; }
cp supabase/migrations/0001_*.sql "$tmp/0001.bak"
echo "-- tampered" >> supabase/migrations/0001_anonymous_profile_and_signup_cap.sql
if bash supabase/migrate.sh up --no-backup 2>/dev/null; then echo "a changed migration was not refused" >&2; cp "$tmp/0001.bak" supabase/migrations/0001_anonymous_profile_and_signup_cap.sql; exit 1; fi
cp "$tmp/0001.bak" supabase/migrations/0001_anonymous_profile_and_signup_cap.sql
unset PGDATABASE

echo "Migrations on an empty project (up --fresh)…"
"${PSQL[@]}" -d postgres -c "drop database if exists ${DB}_fresh" -c "create database ${DB}_fresh"
"${PSQL[@]}" -d "${DB}_fresh" -f supabase/tests/supabase_shim.sql 2> >(grep -v -E 'NOTICE|wal_level|HINT:  Set wal_level' >&2)
PGDATABASE=${DB}_fresh bash supabase/migrate.sh up --fresh --no-backup
[ "$(PGDATABASE=${DB}_fresh bash supabase/migrate.sh status | grep -c '^  00')" = "20" ] || { echo "fresh project: expected 0000 to 0019 applied" >&2; exit 1; }
"${PSQL[@]}" -d postgres -c "drop database ${DB}_fresh"

echo "Running the tests…"
run -f supabase/tests/helpers.sql
run -c "truncate tests.results" -f supabase/tests/coverage.sql
run -c "begin" -f supabase/tests/teach_access.sql -c "commit"
run -c "begin" -f supabase/tests/teach_students.sql -c "commit"
run -c "begin" -f supabase/tests/teach_forecast.sql -c "commit"
run -c "begin" -f supabase/tests/dashboard_access.sql -c "commit"
run -c "begin" -f supabase/tests/buddy_features.sql -c "commit"
run -c "begin" -f supabase/tests/market_daily.sql -c "commit"
run -c "begin" -f supabase/tests/backup_history.sql -c "commit"
run -c "begin" -f supabase/tests/plus.sql -c "commit"
run -c "begin" -f supabase/tests/beta_waitlist.sql -c "commit"

"${PSQL[@]}" -d "$DB" -At -c "select count(*) filter (where ok) || ' passed, ' || count(*) filter (where not ok) || ' failed' from tests.results"
failed=$("${PSQL[@]}" -d "$DB" -At -c "select count(*) from tests.results where not ok")
if [ "$failed" != "0" ]; then
  "${PSQL[@]}" -d "$DB" -At -c "select 'FAIL ' || name || coalesce(': ' || detail, '') from tests.results where not ok order by id"
  exit 1
fi
