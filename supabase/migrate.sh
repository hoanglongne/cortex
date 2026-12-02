#!/usr/bin/env bash
# Versioned SQL for Supabase (issue #177): every change after the baseline is a file in
# supabase/migrations/NNNN_name.sql that runs ONCE, in order, and is recorded in
# public.cortex_migrations (version, name, checksum, applied_at).
#
#   migrate.sh status            what is applied, what is pending, anything changed
#   migrate.sh baseline          an existing project (built from restore_all.sql or teach_all.sql):
#                                record 0000 as applied without running it
#   migrate.sh up                backup, then run the pending files (each in one transaction)
#   migrate.sh up --fresh        an EMPTY project: restore_all.sql, then every file
#   migrate.sh up --no-backup    skip the pg_dump (a throwaway database)
#   migrate.sh up --dry          show what would run, change nothing
#   migrate.sh baseline-sum      (tests) checksum of the three bundles
#
# Connection: DATABASE_URL (Supabase: Project Settings > Database > Connection string, the
# "Session pooler" or direct one), or the usual PGHOST/PGUSER/PGPASSWORD/PGDATABASE.
# Use the TEST project first (docs: supabase/README.md). Nothing here ever drops data.
set -euo pipefail
cd "$(dirname "$0")/.."

cmd=${1:-status}
shift || true
fresh=0 backup=1 dry=0
for a in "$@"; do
  case "$a" in
    --fresh) fresh=1 ;;
    --no-backup) backup=0 ;;
    --dry) dry=1 ;;
    *) echo "unknown option: $a" >&2; exit 2 ;;
  esac
done

if [ -n "${DATABASE_URL:-}" ]; then CONN=("$DATABASE_URL"); else CONN=(); fi
psqlc() { psql -X -q -v ON_ERROR_STOP=1 "${CONN[@]}" "$@" 2> >(grep -v -E 'NOTICE|wal_level|HINT:  Set wal_level' >&2); }
val() { psqlc -At -c "$1"; }

sum() { sha256sum "$1" | cut -d' ' -f1; }
files() { ls supabase/migrations/[0-9][0-9][0-9][0-9]_*.sql 2>/dev/null | sort; }
version_of() { basename "$1" | cut -d_ -f1; }
name_of() { basename "$1" .sql | cut -d_ -f2-; }

has_table() { [ "$(val "select to_regclass('public.cortex_migrations') is not null")" = "t" ]; }
ensure_table() {
  psqlc -c "create table if not exists public.cortex_migrations (version text primary key, name text not null, checksum text not null, applied_at timestamptz not null default now());
            alter table public.cortex_migrations enable row level security;
            revoke all on public.cortex_migrations from anon, authenticated;"
}

# The baseline is version 0000: the three generated bundles as they were when migrations began.
# They are frozen (supabase/tests/run.sh fails if they change); a change is a new migration file.
BASELINE_FILE=supabase/migrations/BASELINE_SHA256
baseline_sum() { cat supabase/restore_all.sql supabase/teach_all.sql supabase/oratio_2026_10.sql | sha256sum | cut -d' ' -f1; }

check_changed() {
  # A file already applied must not have changed: a change goes in a new file.
  local bad=0 f v c
  while read -r v c; do
    [ -z "$v" ] && continue
    f=$(ls supabase/migrations/"$v"_*.sql 2>/dev/null | head -1 || true)
    if [ -z "$f" ]; then echo "applied but its file is gone: $v" >&2; bad=1
    elif [ "$(sum "$f")" != "$c" ]; then echo "CHANGED after it was applied: $f (write a new migration instead)" >&2; bad=1; fi
  done < <(val "select version, checksum from public.cortex_migrations where version <> '0000' order by version" | tr '|' ' ')
  return $bad
}

pending() {
  local applied f
  applied=$(val "select version from public.cortex_migrations" || true)
  for f in $(files); do
    grep -qx "$(version_of "$f")" <<<"$applied" || echo "$f"
  done
}

case "$cmd" in
  status)
    if ! has_table; then echo "No cortex_migrations table: this project has no record yet. Existing project: migrate.sh baseline. Empty project: migrate.sh up --fresh."; exit 0; fi
    echo "Applied:"; val "select '  ' || version || '  ' || name || '  ' || to_char(applied_at, 'YYYY-MM-DD HH24:MI') from public.cortex_migrations order by version"
    echo "Pending:"; p=$(pending); if [ -z "$p" ]; then echo "  (none)"; else sed 's/^/  /' <<<"$p"; fi
    check_changed && echo "No applied file has changed."
    ;;

  baseline)
    if has_table && [ "$(val "select count(*) from public.cortex_migrations")" != "0" ]; then echo "Already has a record. Nothing to do."; exit 0; fi
    ensure_table
    psqlc -c "insert into public.cortex_migrations values ('0000', 'baseline', '$(cat $BASELINE_FILE)') on conflict do nothing"
    echo "Recorded 0000 (baseline) as applied. Next: migrate.sh status, then migrate.sh up."
    ;;

  up)
    if ! has_table; then
      if [ "$fresh" = 1 ]; then
        [ "$dry" = 1 ] && { echo "Would run supabase/restore_all.sql, then:"; files | sed 's/^/  /'; exit 0; }
        echo "Empty project: running supabase/restore_all.sql…"
        psqlc -f supabase/restore_all.sql
        ensure_table
        psqlc -c "insert into public.cortex_migrations values ('0000', 'baseline', '$(cat $BASELINE_FILE)')"
      else
        echo "This project has no migration record. Existing project: migrate.sh baseline first. Empty project: migrate.sh up --fresh." >&2
        exit 1
      fi
    fi
    check_changed || exit 1
    p=$(pending)
    if [ -z "$p" ]; then echo "Up to date."; exit 0; fi
    echo "Pending:"; sed 's/^/  /' <<<"$p"
    [ "$dry" = 1 ] && exit 0
    if [ "$backup" = 1 ]; then
      mkdir -p supabase/backups
      out="supabase/backups/$(date -u +%Y%m%dT%H%M%SZ).dump"
      echo "Backup (schema public, with data) → $out"
      pg_dump "${CONN[@]}" -n public -Fc -f "$out"
    fi
    for f in $p; do
      v=$(version_of "$f"); n=$(name_of "$f"); c=$(sum "$f")
      echo "Applying $v $n…"
      psqlc -1 -f "$f" -c "insert into public.cortex_migrations (version, name, checksum) values ('$v', '$n', '$c')"
    done
    echo "Done."
    ;;

  baseline-sum) baseline_sum ;;

  *) echo "usage: migrate.sh status | baseline | up [--fresh] [--no-backup] [--dry]" >&2; exit 2 ;;
esac
