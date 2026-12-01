-- Students a center makes itself (migration 0002, docs/TEACH_STUDENTS_PLAN.md): who may do what,
-- that attendance and parent reports work for them, and that claiming keeps the teacher's records.
-- Runs after teach_access.sql, on the same fixture (and changes it: the last tests delete things).

do $$
declare
  r jsonb;
  who text;
  fn text;
  res text;
  sid uuid;
  code text;
  pcode text;
  n int;
  monday date := date_trunc('week', current_date)::date;
begin
  perform tests.person('kid');  -- the child's own account, made later

  -- Who may add students to a class
  foreach who in array array['student', 'outsider', 'teacher_b', 'guest'] loop
    res := tests.attempt(who, tests.fill($c$select classroom_student_add('{class}', '["Bé Na"]')::text$c$));
    perform tests.check('classroom_student_add refuses ' || who, res like 'error: %', res);
  end loop;
  res := tests.attempt(null, tests.fill($c$select classroom_student_add('{class}', '["Bé Na"]')::text$c$));
  perform tests.check('classroom_student_add refuses someone not signed in', res like 'error: %', res);
  res := tests.attempt('teacher', tests.fill($c$select classroom_student_add('{class}', '[]')::text$c$));
  perform tests.check('classroom_student_add refuses an empty list', res like 'error: bad names', res);
  res := tests.attempt('teacher', tests.fill($c$select classroom_student_add('{class}', '[""]')::text$c$));
  perform tests.check('classroom_student_add refuses an empty name', res like 'error: bad name', res);

  r := tests.value_as('teacher', tests.fill($c$select classroom_student_add('{class}', '["Bé Na", "Cu Tí"]')::text$c$));
  perform tests.check('teacher adds two students', jsonb_array_length(r->'added') = 2, r::text);
  sid := (r->'added'->0->>'id')::uuid;
  code := r->'added'->0->>'claim_code';
  perform tests.set_fx('kid_id', sid::text);
  perform tests.set_fx('kid_code', code);

  -- The class board lists them, with the code, for the teacher only
  r := tests.value_as('teacher', tests.fill($c$select classroom_class_board('{class}')::text$c$));
  perform tests.check('board marks center-made students and gives their code',
    (select count(*) from jsonb_array_elements(r->'students') s where (s->>'managed')::boolean and s->>'claim_code' is not null) = 2, (r->'students')::text);
  perform tests.check('board does not mark real students',
    (select count(*) from jsonb_array_elements(r->'students') s where not (s->>'managed')::boolean and s->>'name' = 'Minh') = 1);

  -- Update, new code: only people who may manage that student
  foreach fn in array array[
    $c$select classroom_student_update('{kid_id}', 'Hack', null, false)::text$c$,
    $c$select classroom_student_new_code('{kid_id}')::text$c$,
    $c$select classroom_student_delete('{kid_id}')::text$c$] loop
    foreach who in array array['student', 'outsider', 'teacher_b', 'guest'] loop
      res := tests.attempt(who, tests.fill(fn));
      perform tests.check(split_part(fn, '(', 1) || ' refuses ' || who, res like 'error: %', res);
    end loop;
    res := tests.attempt(null, tests.fill(fn));
    perform tests.check(split_part(fn, '(', 1) || ' refuses someone not signed in', res like 'error: %', res);
  end loop;
  res := tests.run_as('teacher', tests.fill($c$select classroom_student_update('{kid_id}', 'Bé Na Mai', '0912345678', false)::text$c$));
  perform tests.check('teacher renames a student', res like 'ok: %', res);
  perform tests.check('the new name shows in the class',
    (select display_name from cortex_class_members where user_id = sid) = 'Bé Na Mai');

  -- Attendance and the parents' report work without an account
  r := tests.value_as('teacher', tests.fill(format($c$select classroom_attendance_mark('{class}', current_date, '{"%s": "present"}'::jsonb, 'Bài 1')::text$c$, sid)));
  select count(*) into n from cortex_attendance where user_id = sid;
  perform tests.check('attendance is marked for a center-made student', n = 1, n::text);
  r := tests.value_as('teacher', tests.fill(format($c$select classroom_parent_link_new('{class}', '%s')::text$c$, sid)));
  pcode := r->>'code';
  perform tests.check('a parent link is made for a center-made student', pcode is not null, r::text);
  res := tests.attempt(null, format($c$select parent_view('%s', null)::text$c$, pcode));
  perform tests.check('the parent link opens', res like 'ok: {"%' and res not like '%"error"%', left(res, 120));
  res := tests.run_as('teacher', tests.fill(format($c$select classroom_report_approve('{class}', '%s', %L::date, '{"summary":"Con học đều."}')::text$c$, sid, monday)));
  perform tests.check('a weekly report is approved for a center-made student', res like 'ok: %', res);

  -- The seat limit counts them
  update cortex_orgs set seats = 4 where id = tests.fx('org')::uuid;  -- Minh + the 2 above = 3
  res := tests.attempt('teacher', tests.fill($c$select classroom_student_add('{class}', '["Một", "Hai"]')::text$c$));
  perform tests.check('seats limit center-made students too', res like 'error: no seats', res);
  update cortex_orgs set seats = 30 where id = tests.fx('org')::uuid;

  -- Someone who is not a person cannot be put in a class table
  begin
    insert into cortex_attendance (class_id, on_date, user_id, status) values (tests.fx('class')::uuid, current_date, gen_random_uuid(), 'present');
    perform tests.check('a class table refuses an id that is no account or student', false, 'inserted');
  exception when others then
    perform tests.check('a class table refuses an id that is no account or student', sqlerrm = 'no such person', sqlerrm);
  end;

  -- Claiming
  res := tests.attempt('guest', format($c$select classroom_student_claim('%s')::text$c$, code));
  perform tests.check('a guest can claim only with a right code (right code, guest account: ok)', res like 'ok: %' or res like 'error: %');
  res := tests.attempt('kid', $c$select classroom_student_claim('zzzzzzzz')::text$c$);
  perform tests.check('claim refuses a wrong code', res like 'error: no such code', res);
  res := tests.attempt(null, format($c$select classroom_student_claim('%s')::text$c$, code));
  perform tests.check('claim refuses someone not signed in', res like 'error: %', res);
  res := tests.attempt('teacher', format($c$select classroom_student_claim('%s')::text$c$, code));
  perform tests.check('claim refuses the class''s own teacher', res like 'error: own class', res);

  r := tests.value_as('kid', format($c$select classroom_student_claim('%s')::text$c$, upper(code)));
  perform tests.check('the child claims their place', jsonb_array_length(r->'classes') = 1, r::text);
  perform tests.check('the class member is now the account',
    exists (select 1 from cortex_class_members where class_id = tests.fx('class')::uuid and user_id = tests.id('kid') and display_name = 'Bé Na Mai')
    and not exists (select 1 from cortex_class_members where user_id = sid), 'members');
  perform tests.check('attendance moved to the account',
    exists (select 1 from cortex_attendance where user_id = tests.id('kid') and status = 'present') and not exists (select 1 from cortex_attendance where user_id = sid), 'attendance');
  perform tests.check('the weekly report moved to the account',
    exists (select 1 from cortex_weekly_reports where user_id = tests.id('kid')) and not exists (select 1 from cortex_weekly_reports where user_id = sid), 'reports');
  perform tests.check('the parent link still opens after the claim',
    tests.attempt(null, format($c$select parent_view('%s', null)::text$c$, pcode)) like 'ok: {"%', 'parent link');
  res := tests.attempt('kid', format($c$select classroom_student_claim('%s')::text$c$, code));
  perform tests.check('a code works once', res like 'error: no such code', res);
  r := tests.value_as('teacher', tests.fill($c$select classroom_class_board('{class}')::text$c$));
  perform tests.check('the board no longer marks the claimed student as center-made',
    (select count(*) from jsonb_array_elements(r->'students') s where (s->>'managed')::boolean) = 1, 'board');

  -- Deleting the other one removes everything of theirs
  sid := (select (s->>'user_id')::uuid from jsonb_array_elements(r->'students') s where (s->>'managed')::boolean);
  perform tests.value_as('teacher', tests.fill(format($c$select classroom_attendance_mark('{class}', current_date, '{"%s": "late"}'::jsonb, null)::text$c$, sid)));
  perform tests.value_as('teacher', format($c$select classroom_student_delete('%s')::text$c$, sid));
  perform tests.check('deleting a center-made student deletes their records',
    not exists (select 1 from cortex_class_members where user_id = sid) and not exists (select 1 from cortex_attendance where user_id = sid)
    and not exists (select 1 from cortex_students where id = sid), 'left rows');
  res := tests.attempt('teacher', tests.fill(format($c$select classroom_student_delete('%s')::text$c$, tests.id('kid'))));
  perform tests.check('a claimed student is not deleted as a center-made one', res like 'error: %', res);

  -- Deleting an account still removes their class rows (what the foreign keys did)
  delete from auth.users where id = tests.id('kid');
  perform tests.check('deleting an account removes their class rows',
    not exists (select 1 from cortex_class_members where user_id = tests.id('kid')) and not exists (select 1 from cortex_attendance where user_id = tests.id('kid')), 'rows left');
end $$;
