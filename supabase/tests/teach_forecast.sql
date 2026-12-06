-- The forecast log (migration 0007): only the class's teacher writes, only for its students; the
-- numbers for tuning are for system admins. Runs after teach_students.sql, on the same fixture.

do $$
declare
  who text;
  res text;
  item text;
  n int;
begin
  item := format('[{"user_id": "%s", "kind": "dropout", "urgency": "urgent", "detail": {"title": "9 ngày chưa học", "why": ["9 ngày"]}}]', tests.id('student'));

  foreach who in array array['student', 'outsider', 'teacher_b', 'guest'] loop
    res := tests.attempt(who, tests.fill(format($c$select classroom_forecast_log('{class}', %L::jsonb)::text$c$, item)));
    perform tests.check('classroom_forecast_log refuses ' || who, res like 'error: %', res);
    res := tests.attempt(who, tests.fill($c$select classroom_forecast_resolve('{class}', '{student}', 'dropout', 'wrong')::text$c$));
    perform tests.check('classroom_forecast_resolve refuses ' || who, res like 'error: %', res);
  end loop;
  res := tests.attempt(null, tests.fill(format($c$select classroom_forecast_log('{class}', %L::jsonb)::text$c$, item)));
  perform tests.check('classroom_forecast_log refuses someone not signed in', res like 'error: %', res);
  res := tests.attempt(null, tests.fill($c$select classroom_forecast_resolve('{class}', '{student}', 'dropout', 'wrong')::text$c$));
  perform tests.check('classroom_forecast_resolve refuses someone not signed in', res like 'error: %', res);

  -- The teacher: logs, a repeat the same day is one row, a stranger's id is left out
  res := tests.run_as('teacher', tests.fill(format($c$select classroom_forecast_log('{class}', %L::jsonb)::text$c$, item)));
  perform tests.check('teacher logs a forecast', res = 'ok: {"logged": 1}', res);
  res := tests.run_as('teacher', tests.fill(format($c$select classroom_forecast_log('{class}', %L::jsonb)::text$c$, item)));
  perform tests.check('the same forecast the same day is not logged twice', res = 'ok: {"logged": 0}', res);
  res := tests.run_as('teacher', tests.fill(format($c$select classroom_forecast_log('{class}', '[{"user_id": "%s", "kind": "dropout", "urgency": "urgent"}]'::jsonb)::text$c$, tests.id('outsider'))));
  perform tests.check('a person who is not in the class is left out', res = 'ok: {"logged": 0}', res);
  res := tests.attempt('teacher', tests.fill($c$select classroom_forecast_log('{class}', '[{"user_id": "x"}, 5]'::jsonb)::text$c$));
  perform tests.check('a malformed list is refused', res like 'error: bad forecasts', res);
  res := tests.attempt('teacher', tests.fill($c$select classroom_forecast_log('{class}', '[{"user_id": "' || tests.id('student') || '", "kind": "x", "urgency": "loud"}]'::jsonb)::text$c$));
  perform tests.check('an unknown urgency is refused', res like 'error: %', res);

  res := tests.run_as('teacher', tests.fill($c$select classroom_forecast_resolve('{class}', '{student}', 'dropout', 'wrong')::text$c$));
  perform tests.check('teacher marks a forecast wrong', res like 'ok: %', res);
  select count(*) into n from cortex_forecast_log where user_id = tests.id('student') and resolution = 'wrong';
  perform tests.check('the mark is kept', n = 1, n::text);
  res := tests.attempt('teacher', tests.fill($c$select classroom_forecast_resolve('{class}', '{student}', 'dropout', 'maybe')::text$c$));
  perform tests.check('an unknown resolution is refused', res like 'error: bad forecasts', res);

  -- The numbers for tuning: system admins only
  foreach who in array array['teacher', 'student', 'outsider', 'teacher_b', 'guest'] loop
    res := tests.attempt(who, $c$select classroom_forecast_stats()::text$c$);
    perform tests.check('classroom_forecast_stats refuses ' || who, res like 'error: %', res);
  end loop;
  res := tests.attempt(null, $c$select classroom_forecast_stats()::text$c$);
  perform tests.check('classroom_forecast_stats refuses someone not signed in', res like 'error: %', res);
  insert into cortex_staff (user_id, role) values (tests.id('outsider'), 'admin') on conflict do nothing;
  res := tests.attempt('outsider', $c$select classroom_forecast_stats()::text$c$);
  perform tests.check('a system admin reads the stats', res like 'ok: [{%"kind": "dropout"%"wrong": 1%', res);
  delete from cortex_staff where user_id = tests.id('outsider');

  -- The class's rows go with the class; an account's with the account
  delete from auth.users where id = tests.id('student');
  select count(*) into n from cortex_forecast_log where user_id = tests.id('student');
  perform tests.check('deleting an account removes its forecast log', n = 0, n::text);
end $$;
