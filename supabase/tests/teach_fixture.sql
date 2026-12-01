-- The world the Teach access tests run in: center A with its admin teacher and a
-- class with one student; center B with another teacher; someone signed in who
-- belongs nowhere; an anonymous guest. Built with the app's own functions.
do $$
declare
  q jsonb := '[{"prompt":"one","options":["a","b"],"answer":0,"card_id":"v001","kind":"meaning"},
               {"prompt":"two","options":["a","b"],"answer":1,"card_id":"v002","kind":"meaning"},
               {"prompt":"three","options":["a","b"],"answer":0,"card_id":"v003","kind":"meaning"}]';
  r jsonb;
begin
  perform tests.person('teacher');
  perform tests.person('student');
  perform tests.person('outsider');
  perform tests.person('teacher_b');
  perform tests.person('guest', true);

  r := tests.value_as('teacher', $q$select classroom_self_signup('Trung tâm A')::text$q$);
  perform tests.set_fx('org', r->>'org_id');
  r := tests.value_as('teacher_b', $q$select classroom_self_signup('Trung tâm B')::text$q$);
  perform tests.set_fx('org_b', r->>'org_id');

  r := tests.value_as('teacher', format($q$select classroom_class_create('Lớp 1', array['lexica'], '{}'::jsonb, %L::uuid)::text$q$, tests.fx('org')));
  perform tests.set_fx('class', coalesce(r->>'id', r->>'class_id'));
  perform tests.set_fx('code', r->>'code');

  perform tests.value_as('student', format($q$select classroom_class_join(%L, 'Minh')::text$q$, tests.fx('code')));

  r := tests.value_as('teacher', format($q$select classroom_assign(%L::uuid, 'lexica', 'words', 'Bài 1', '{"card_ids":["v001","v002"]}'::jsonb, null)::text$q$, tests.fx('class')));
  perform tests.set_fx('assignment', coalesce(r->>'id', r->>'assignment_id'));
  perform tests.set_fx('assign_json', r::text);

  r := tests.value_as('teacher', format($q$select test_create(%L::uuid, 'Kiểm tra 1', null, %L::jsonb)::text$q$, tests.fx('class'), q));
  perform tests.set_fx('test', coalesce(r->>'id', r->>'test_id'));
  perform tests.set_fx('test_json', r::text);

  r := tests.value_as('teacher', format($q$select classroom_trial_create(%L::uuid, 'Học thử tháng 12', null, 7)::text$q$, tests.fx('org')));
  perform tests.set_fx('trial', r->>'id');
  perform tests.set_fx('trial_code', r->>'code');
  r := tests.value_as('guest', format($q$select classroom_trial_register(%L, 'Lan', '0901234567', true)::text$q$, tests.fx('trial_code')));
  perform tests.set_fx('trial_guest', r->>'guest');

  r := tests.value_as('teacher', format($q$select classroom_parent_link_new(%L::uuid, %L::uuid)::text$q$, tests.fx('class'), tests.id('student')));
  perform tests.set_fx('parent_json', r::text);
  perform tests.set_fx('parent_code', r->>'code');

  r := tests.value_as('teacher', format($q$select classroom_invite_create('org_teacher', %L::uuid, 'cô Hoa', 7)::text$q$, tests.fx('org')));
  perform tests.set_fx('invite_json', r::text);
  perform tests.set_fx('invite', coalesce(r->>'token', r->>'code'));

  r := tests.value_as('teacher', format($q$select arena_open(%L::uuid, 20, %L::jsonb, false, 'classic', 0, true)::text$q$, tests.fx('class'), q));
  perform tests.set_fx('room', coalesce(r->>'id', r->>'room_id'));
  perform tests.set_fx('room_json', r::text);

  r := tests.value_as('student', format($q$select to_jsonb(writing_submit(%L::uuid, 'sentence', null, 'I make a decision every morning.', null, false))::text$q$, tests.fx('class')));
  perform tests.set_fx('writing', r #>> '{}');
end $$;
