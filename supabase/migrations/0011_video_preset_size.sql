-- 0011: a build-options preset may carry a logo as a data URL (up to ~200 KB of file), so limit the whole
-- jsonb to 400 000 bytes to stop a big file being saved by mistake. Idempotent: safe to re-run.

alter table dash_video_presets drop constraint if exists dash_video_presets_options_size;
alter table dash_video_presets add constraint dash_video_presets_options_size check (pg_column_size(options) < 400000);
