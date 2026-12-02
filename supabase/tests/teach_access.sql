-- Teach access tests (issue #177): every Teach function refuses the people it is
-- not for. Six callers: the class's teacher (center A's admin), its student,
-- someone signed in who belongs nowhere, the teacher of another center, an
-- anonymous guest, and nobody signed in. Run by supabase/tests/run.sh.
--
-- For each call: who may make it; how the others are refused ('error', or
-- 'empty': an empty answer, for lists filtered to the caller's own); and
-- whether the allowed call must succeed (it shows the arguments are right, so
-- a refusal is about who calls, not about bad input). Each call is undone
-- right after, so every one starts from the same fixture.

\i supabase/tests/teach_fixture.sql

create temp table calls (name text, sql text, allowed text[], refused text, control boolean);
insert into calls values
  ('arena_finish', $c$select arena_finish('{room}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_history', $c$select arena_history('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_host_state', $c$select arena_host_state('{room}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_kick', $c$select arena_kick('{room}','{student}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_lock', $c$select arena_lock('{room}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_next', $c$select arena_next('{room}')::text$c$, array['teacher']::text[], 'error', true),
  ('arena_open', $c$select arena_open('{class}',20,'[{"prompt":"a","options":["x","y"],"answer":0},{"prompt":"b","options":["x","y"],"answer":0},{"prompt":"c","options":["x","y"],"answer":0}]',false,'classic',0,true)::text$c$, array['teacher']::text[], 'error', true),
  ('arena_teams_set', $c$select arena_teams_set('{room}','[]')::text$c$, array['teacher']::text[], 'error', false),
  ('classroom_assign', $c$select classroom_assign('{class}','lexica','words','x','{"card_ids":["v001"]}',null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_assign_to', $c$select classroom_assign_to('{class}','{student}','lexica','words','x','{"card_ids":["v001"]}',null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_assignment_update', $c$select classroom_assignment_update('{assignment}','y',null,false,null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_attendance', $c$select classroom_attendance(array['{class}']::uuid[], current_date-7, current_date)::text$c$, array['teacher']::text[], 'empty', true),
  ('classroom_attendance_mark', $c$select classroom_attendance_mark('{class}', current_date, '{}', null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_class_board', $c$select classroom_class_board('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_class_create', $c$select classroom_class_create('Lớp mới', array['lexica'], '{}', '{org}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_class_new_code', $c$select classroom_class_new_code('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_class_update', $c$select classroom_class_update('{class}','Hack',null,null,null,null,null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_invites_open', $c$select classroom_invites_open('{org}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_invite_create', $c$select classroom_invite_create('org_teacher','{org}',null,7)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_invite_revoke', $c$select classroom_invite_revoke('{invite}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_member_update', $c$select classroom_member_update('{class}','{student}','note',false)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_org_overview', $c$select classroom_org_overview('{org}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_org_remove_member', $c$select classroom_org_remove_member('{org}','{teacher}')::text$c$, array['teacher']::text[], 'error', false),
  ('classroom_org_update', $c$select classroom_org_update('{org}','Trung tâm A mới',null)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_parent_link_new', $c$select classroom_parent_link_new('{class}','{student}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_parent_link_revoke', $c$select classroom_parent_link_revoke('{class}','{student}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_parent_pin_set', $c$select classroom_parent_pin_set('{class}', true)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_parents', $c$select classroom_parents('{class}', current_date)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_report_approve', $c$select classroom_report_approve('{class}','{student}', date_trunc('week', current_date)::date, '{"summary":"Con học đều."}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_schedule_set', $c$select classroom_schedule_set('{class}','[]')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_session_set', $c$select classroom_session_set('{class}', current_date, 't', false)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_trial_close', $c$select classroom_trial_close('{trial}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_trial_create', $c$select classroom_trial_create('{org}','xx',null,7)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_trial_guest_update', $c$select classroom_trial_guest_update('{trial_guest}','invited',false)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_trials_list', $c$select classroom_trials_list('{org}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_unassign', $c$select classroom_unassign('{assignment}')::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_week_metrics', $c$select classroom_week_metrics('{class}', date_trunc('week', current_date)::date)::text$c$, array['teacher']::text[], 'error', true),
  ('classroom_indie_revoke', $c$select classroom_indie_revoke('{teacher}')::text$c$, array[]::text[], 'error', false),
  ('classroom_admin_overview', $c$select classroom_admin_overview()::text$c$, array[]::text[], 'error', false),
  ('classroom_class_leaderboard', $c$select classroom_class_leaderboard('{class}')::text$c$, array['teacher','student']::text[], 'error', true),
  ('lexica_class_score_history', $c$select lexica_class_score_history('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('lexica_class_scores', $c$select lexica_class_scores('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('oratio_class_answers', $c$select oratio_class_answers('{class}', null)::text$c$, array['teacher']::text[], 'error', true),
  ('oratio_class_calibration', $c$select oratio_class_calibration('{class}')::text$c$, array['teacher']::text[], 'error', true),
  ('test_close', $c$select test_close('{test}', true)::text$c$, array['teacher']::text[], 'error', true),
  ('test_create', $c$select test_create('{class}','x',null,'[{"prompt":"a","options":["x","y"],"answer":0},{"prompt":"b","options":["x","y"],"answer":0},{"prompt":"c","options":["x","y"],"answer":0}]')::text$c$, array['teacher']::text[], 'error', true),
  ('test_delete', $c$select test_delete('{test}')::text$c$, array['teacher']::text[], 'error', true),
  ('test_results', $c$select test_results('{test}')::text$c$, array['teacher']::text[], 'error', true),
  ('test_take', $c$select test_take('{test}')::text$c$, array['student']::text[], 'error', true),
  ('writing_class_list', $c$select writing_class_list('{class}', null)::text$c$, array['teacher']::text[], 'error', true),
  ('writing_teacher_rate', $c$select writing_teacher_rate('{writing}','{}','ok')::text$c$, array['teacher']::text[], 'error', true),
  ('writing_mine', $c$select writing_mine('{class}')::text$c$, array['student']::text[], 'empty', true),
  ('writing_peer_next', $c$select writing_peer_next('{class}')::text$c$, array['student']::text[], 'error', false);

do $$
declare
  c record;
  who text;
  r text;
begin
  for c in select * from calls order by name loop
    foreach who in array array['teacher', 'student', 'outsider', 'teacher_b', 'guest'] loop
      r := tests.attempt(who, tests.fill(c.sql));
      if who = any (c.allowed) then
        if c.control then perform tests.check(c.name || ' works for ' || who, r like 'ok: %', r); end if;
      elsif c.refused = 'empty' then
        perform tests.check(c.name || ' gives ' || who || ' nothing', r in ('ok: {}', 'ok: []', 'ok: null') or r like 'error: %', r);
      else
        perform tests.check(c.name || ' refuses ' || who, r like 'error: %', r);
      end if;
    end loop;
    r := tests.attempt(null, tests.fill(c.sql));
    perform tests.check(c.name || ' refuses someone not signed in', r like 'error: %', r);
  end loop;
end $$;

-- Deleting a piece of writing only ever deletes one's own.
do $$
declare n int;
begin
  perform tests.run_as('outsider', tests.fill($c$select 'done' from (select writing_delete('{writing}')) x$c$));
  perform tests.run_as('teacher', tests.fill($c$select 'done' from (select writing_delete('{writing}')) x$c$));
  select count(*) into n from cortex_writing_submissions where id = tests.fx('writing')::uuid;
  perform tests.check('writing_delete leaves other people''s writing', n = 1, n::text);
end $$;

-- No table of the classroom can be read directly: everything goes through the
-- functions above. (A table that should be readable needs its own test here.)
do $$
declare
  t text;
  who text;
  r text;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'cortex%' order by 1 loop
    foreach who in array array['teacher', 'student', 'outsider', 'teacher_b', 'guest'] loop
      r := tests.attempt(who, format('select count(*)::text from public.%I', t));
      perform tests.check(t || ' hides its rows from ' || who, r in ('ok: 0') or r like 'error: %', r);
    end loop;
    r := tests.attempt(null, format('select count(*)::text from public.%I', t));
    perform tests.check(t || ' hides its rows from someone not signed in', r in ('ok: 0') or r like 'error: %', r);
  end loop;
end $$;

-- Seats are the system admin's (until payment exists): a center admin cannot add them.
do $$
begin
  perform tests.check('classroom_org_update refuses seats from a center admin',
    tests.attempt('teacher', tests.fill($c$select classroom_org_update('{org}', null, 1000)::text$c$)) like 'error: %');
end $$;

-- The few doors that are open without an account answer only to the right code.
do $$
begin
  perform tests.check('parent_view opens with its code', tests.attempt(null, tests.fill($c$select parent_view('{parent_code}', null)::text$c$)) like 'ok: {"%');
  perform tests.check('parent_view refuses a wrong code', tests.attempt(null, $c$select parent_view('wrongcode123', null)::text$c$) !~ 'Minh');
  perform tests.check('classroom_trial_info opens with its code', tests.attempt(null, tests.fill($c$select classroom_trial_info('{trial_code}')::text$c$)) like '%"valid": true%');
  perform tests.check('classroom_trial_info refuses a wrong code', tests.attempt(null, $c$select classroom_trial_info('ZZZZZZ')::text$c$) not like '%"valid": true%');
  perform tests.check('classroom_invite_info opens with its token', tests.attempt(null, tests.fill($c$select classroom_invite_info('{invite}')::text$c$)) like '%"valid": true%');
  perform tests.check('classroom_invite_info refuses a wrong token', tests.attempt(null, $c$select classroom_invite_info('nope')::text$c$) not like '%"valid": true%');
end $$;
