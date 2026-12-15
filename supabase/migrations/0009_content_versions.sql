-- 0009: keep the last 5 saved versions of a video script (apps/dashboard, tab Nội dung).
--  * versions: newest first: [{"at": "2026-12-06T10:00:00Z", "script": "..."}], at most 5.
-- Idempotent: safe to re-run.

alter table dash_content add column if not exists versions jsonb not null default '[]'::jsonb check (jsonb_typeof(versions) = 'array' and jsonb_array_length(versions) <= 5);
