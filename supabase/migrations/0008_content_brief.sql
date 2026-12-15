-- 0008: ask an AI to write the video script (apps/dashboard, tab Nội dung → "Nhờ AI viết").
--  * brief: what the person originally asked for, in their words.
--  * revisions: change requests after watching the preview: [{"id": "...", "text": "...", "done": false}].
-- Idempotent: safe to re-run.

alter table dash_content add column if not exists brief text check (brief is null or length(brief) <= 4000);
alter table dash_content add column if not exists revisions jsonb not null default '[]'::jsonb check (jsonb_typeof(revisions) = 'array');
