-- Marketing dashboard (migration 0003, apps/dashboard): only admins in dash_admins may read or
-- change anything. dash_people holds real names and contacts, so this must stay closed.

do $$
declare
  t text;
  who text;
  res text;
begin
  perform tests.person('dash_admin');
  perform tests.person('dash_other');
  insert into dash_admins (user_id) values (tests.id('dash_admin')) on conflict do nothing;
  insert into dash_people (name, contact) values ('Người thử', 'zalo 0900');

  res := tests.run_as('dash_admin', 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is true for an admin', res = 'ok: true', res);
  res := tests.run_as('dash_other', 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is false for another account', res = 'ok: false', res);
  res := tests.run_as(null, 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is not callable signed out', res like 'error: %', res);

  foreach t in array array['dash_weekly', 'dash_tasks', 'dash_people', 'dash_posts', 'dash_decisions', 'dash_channels', 'dash_content', 'dash_quotes', 'dash_video_jobs'] loop
    res := tests.run_as('dash_admin', format('select count(*)::text from %I', t));
    perform tests.check(t || ': admin can read', res like 'ok: %', res);

    res := tests.run_as('dash_other', format('select count(*)::text from %I', t));
    perform tests.check(t || ': another account sees nothing', res = 'ok: 0', res);

    res := tests.run_as(null, format('select count(*)::text from %I', t));
    perform tests.check(t || ': signed out cannot read', res like 'error: %', res);
  end loop;

  -- Writes
  res := tests.attempt('dash_other', $q$insert into dash_people (name) values ('x') returning id::text$q$);
  perform tests.check('dash_people: another account cannot insert', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$update dash_people set name = 'hacked' returning id::text$q$);
  perform tests.check('dash_people: another account cannot update', res = 'ok: null', res);
  res := tests.attempt('dash_other', $q$delete from dash_people returning id::text$q$);
  perform tests.check('dash_people: another account cannot delete', res = 'ok: null', res);
  res := tests.attempt('dash_admin', $q$insert into dash_tasks (week_start, title) values ('2026-11-30', 'x') returning title$q$);
  perform tests.check('dash_tasks: admin can insert', res = 'ok: x', res);
  res := tests.attempt('dash_admin', $q$insert into dash_tasks (week_start, title) values ('2026-12-02', 'x') returning title$q$);
  perform tests.check('dash_tasks: week_start must be a Monday', res like 'error: %', res);

  -- Nobody can make themselves an admin
  res := tests.attempt('dash_other', format($q$insert into dash_admins (user_id) values (%L) returning user_id::text$q$, tests.id('dash_other')));
  perform tests.check('dash_admins: cannot add yourself', res like 'error: %', res);
  res := tests.run_as('dash_other', 'select count(*)::text from dash_admins');
  perform tests.check('dash_admins: another account sees no admins', res = 'ok: 0', res);
end $$;

-- Migration 0004: the decision log and the phase-1 calendar are seeded once, and groups are checked
do $$
declare
  res text;
begin
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_decisions where status = 'da_chot' and grp <> 'khac' and source is not null$q$);
  perform tests.check('dash_decisions: decided items are seeded with group and source', res = 'ok: 17', res);
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_decisions where title = 'Nền tảng nội dung' and status = 'da_chot'$q$);
  perform tests.check('dash_decisions: the content platform is marked decided', res = 'ok: 1', res);
  res := tests.run_as('dash_admin', $q$select count(distinct week_start)::text from dash_tasks where week_start between '2026-12-07' and '2027-01-11'$q$);
  perform tests.check('dash_tasks: phase-1 calendar has six more weeks', res = 'ok: 6', res);
  res := tests.attempt('dash_admin', $q$insert into dash_decisions (title, grp) values ('x', 'linh_tinh') returning id::text$q$);
  perform tests.check('dash_decisions: unknown group is refused', res like 'error: %', res);
end $$;

-- Migration 0005: content management
do $$
declare
  res text;
  c uuid;
begin
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_content where status = 'cho_duyet' and format = 'bai_viet'$q$);
  perform tests.check('dash_content: the 16 drafts (6 from 0005, 10 text posts from 0013-0014) are seeded for review', res = 'ok: 16', res);
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_content v join dash_content p on p.id = v.parent_id where v.format = 'video_ngan' and v.script like '[0-%' $q$);
  perform tests.check('dash_content: 12 video scripts are seeded (6 from 0005, 6 from 0015), each linked to its post', res = 'ok: 12', res);
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, format, checklist) values ('Clip check in', 'video_ngan', '[{"label":"Quay","done":false}]') returning format$q$);
  perform tests.check('dash_content: admin can add a short video', res = 'ok: video_ngan', res);
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, format) values ('x', 'podcast') returning id::text$q$);
  perform tests.check('dash_content: unknown format is refused', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$insert into dash_channels (platform, name, allows_link) values ('youtube', 'Kênh Lexica', true) returning platform$q$);
  perform tests.check('dash_channels: admin can add a YouTube channel', res = 'ok: youtube', res);
  res := tests.attempt('dash_admin', $q$insert into dash_posts (platform, title, status, watch_pct, content_id, channel_id) select 'youtube', 'x', 'len_lich', 42.5, (select id from dash_content limit 1), (select id from dash_channels limit 1) returning status$q$);
  perform tests.check('dash_posts: a scheduled video publication with % watched', res = 'ok: len_lich', res);
  res := tests.attempt('dash_admin', $q$insert into dash_posts (platform, title, status) values ('facebook', 'x', 'nhap') returning id::text$q$);
  perform tests.check('dash_posts: unknown status is refused', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$update dash_people set source = 'yt' returning source$q$);
  perform tests.check('dash_people: YouTube is a valid source', res like 'ok: %', res);
  res := tests.attempt('dash_admin', $q$insert into dash_quotes (text, kind) values ('Mình hay bị đúng cái này', 'comment') returning kind$q$);
  perform tests.check('dash_quotes: admin can save a quote', res = 'ok: comment', res);
  res := tests.attempt('dash_other', $q$insert into dash_quotes (text) values ('x') returning id::text$q$);
  perform tests.check('dash_quotes: another account cannot insert', res like 'error: %', res);
  -- Ask an AI to write the script (0008)
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, format, brief, revisions) values ('Brief check', 'video_ngan', 'Video về câu nhắn khi kẹt xe', '[{"id":"a","text":"Nhanh hơn","done":false}]') returning jsonb_array_length(revisions)::text$q$);
  perform tests.check('dash_content: admin can save the brief and change requests', res = 'ok: 1', res);
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, format, revisions) values ('x', 'video_ngan', '{"a":1}') returning id::text$q$);
  perform tests.check('dash_content: change requests must be a list', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$insert into dash_content (title, brief) values ('x', 'y') returning id::text$q$);
  perform tests.check('dash_content: another account cannot add a brief', res like 'error: %', res);
  -- Script versions (0009)
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, format, versions) values ('Versions check', 'video_ngan', '[{"at":"2026-12-06T10:00:00Z","script":"a"}]') returning jsonb_array_length(versions)::text$q$);
  perform tests.check('dash_content: admin can keep script versions', res = 'ok: 1', res);
  res := tests.attempt('dash_admin', $q$insert into dash_content (title, versions) values ('x', '[1,2,3,4,5,6]') returning id::text$q$);
  perform tests.check('dash_content: at most 5 script versions', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$insert into dash_content (title, versions) values ('x', '[]') returning id::text$q$);
  perform tests.check('dash_content: another account cannot add versions', res like 'error: %', res);
  -- Build presets (0010)
  res := tests.attempt('dash_admin', $q$insert into dash_video_presets (name, options) values ('Chậm rãi', '{"speed":0.8}') returning options->>'speed'$q$);
  perform tests.check('dash_video_presets: admin can save a preset', res = 'ok: 0.8', res);
  res := tests.attempt('dash_admin', $q$insert into dash_video_presets (name) values ('Chậm rãi'), ('Chậm rãi') returning id::text$q$);
  perform tests.check('dash_video_presets: a name is used once per product', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$insert into dash_video_presets (name, options) values ('x', '[1]') returning id::text$q$);
  perform tests.check('dash_video_presets: options must be an object', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$insert into dash_video_presets (name, options) values ('Có logo', jsonb_build_object('watermarkImage', 'data:image/png;base64,' || repeat('A', 100000))) returning name$q$);
  perform tests.check('dash_video_presets: a preset with a logo of ordinary size is saved', res = 'ok: Có logo', res);
  res := tests.attempt('dash_admin', $q$insert into dash_video_presets (name, options) values ('Quá lớn', jsonb_build_object('x', (select string_agg(md5(i::text), '') from generate_series(1, 20000) i))) returning name$q$);
  perform tests.check('dash_video_presets: an oversize options object is refused', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$insert into dash_video_presets (name) values ('y') returning id::text$q$);
  perform tests.check('dash_video_presets: another account cannot add one', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$with p as (insert into dash_video_presets (name) values ('Tạm') returning id), c as (insert into dash_content (title, preset_id) select 'Dùng mẫu', id from p returning id, preset_id), d as (delete from dash_video_presets where id = (select id from p) returning id) select (select count(*) from c)::text$q$);
  perform tests.check('dash_content: can point at a preset', res = 'ok: 1', res);
  -- Video builds (0006): admin adds a job and its files; nobody else sees or adds them
  res := tests.attempt('dash_admin', $q$insert into dash_video_jobs (title, size, recording) values ('Running late', '9:16', 'giong.m4a') returning status$q$);
  perform tests.check('dash_video_jobs: a new build waits', res = 'ok: cho', res);
  res := tests.attempt('dash_admin', $q$insert into dash_video_jobs (title, mode) values ('x', 'cam') returning id::text$q$);
  perform tests.check('dash_video_jobs: only faceless for now', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$insert into dash_video_jobs (title) values ('x') returning id::text$q$);
  perform tests.check('dash_video_jobs: another account cannot add a build', res like 'error: %', res);
  res := tests.attempt('dash_admin', $q$insert into storage.objects (bucket_id, name) values ('dash-video', 'j1/giong.m4a') returning name$q$);
  perform tests.check('dash-video: admin can upload', res = 'ok: j1/giong.m4a', res);
  res := tests.run_as('dash_other', $q$select count(*)::text from storage.objects where bucket_id = 'dash-video'$q$);
  perform tests.check('dash-video: another account sees no files', res = 'ok: 0', res);
  res := tests.attempt('dash_other', $q$insert into storage.objects (bucket_id, name) values ('dash-video', 'j2/x.m4a') returning name$q$);
  perform tests.check('dash-video: another account cannot upload', res like 'error: %', res);
  res := tests.run_as(null, $q$select count(*)::text from storage.objects where bucket_id = 'dash-video'$q$);
  perform tests.check('dash-video: signed out sees no files', res = 'ok: 0' or res like 'error: %', res);
  res := tests.run_as('dash_admin', $q$select public::text from storage.buckets where id = 'dash-video'$q$);
  perform tests.check('dash-video: the bucket is private', res = 'ok: false' or res like 'error: %', res);
end $$;
