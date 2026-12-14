-- Lexica Plus (docs/LEXICA_PLUS_PLAN.md): only the service role gives Plus or marks an order paid; a paid order
-- gives its days once; days add up; a learner reads only their own status.

-- The checks below run partly as the service role (the API)
grant usage on schema tests to service_role;
grant select on tests.people to service_role;
grant insert on tests.results to service_role;
grant usage on sequence tests.results_id_seq to service_role;

do $$
declare
  res text;
  st jsonb;
  code bigint;
  until1 timestamptz;
  until2 timestamptz;
begin
  perform tests.person('ana');
  perform tests.person('ben');
  perform tests.person('cam');
  perform tests.person('teacher');
  perform tests.person('guest');

  st := tests.value_as('ana', 'select lexica_plus_status()');
  perform tests.check('plus: a new learner has no Plus', st ->> 'plus' = 'false' and st -> 'until' = 'null'::jsonb, st::text);

  res := tests.run_as('ana', format('select lexica_grant_plus(%L, 30)::text', tests.id('ana')));
  perform tests.check('plus: a learner cannot give themselves Plus', res like 'error: %', res);
  res := tests.run_as(null, format('select lexica_grant_plus(%L, 30)::text', tests.id('ana')));
  perform tests.check('plus: signed out cannot give Plus', res like 'error: %', res);
  res := tests.run_as('ana', 'select lexica_order_paid(1, 1, null)::text');
  perform tests.check('plus: a learner cannot mark an order paid', res like 'error: %', res);
  res := tests.run_as('ana', 'select count(*)::text from lexica_orders');
  perform tests.check('plus: orders are not readable by the apps', res like 'error: %' or res = 'ok: 0', res);
  res := tests.run_as('ana', 'select count(*)::text from lexica_plus');
  perform tests.check('plus: the Plus table is not readable by the apps', res like 'error: %' or res = 'ok: 0', res);
  res := tests.run_as(null, 'select lexica_plus_status()::text');
  perform tests.check('plus: signed out has no status', res like 'error: %', res);

  -- The API, as the service role
  set local role service_role;
  insert into lexica_orders (user_id, plan, amount, days) values (tests.id('ana'), 'm1', 79000, 31) returning order_code into code;
  perform tests.check('plus: order codes start high', code >= 100001, code::text);
  st := lexica_order_paid(code, 1000, 'ref');
  perform tests.check('plus: a wrong amount gives nothing', st ->> 'ok' = 'false' and st ->> 'reason' = 'amount', st::text);
  st := lexica_order_paid(code, 79000, 'ref-1');
  perform tests.check('plus: a paid order gives its days', st ->> 'ok' = 'true' and st ->> 'already' = 'false', st::text);
  until1 := lexica_plus_until(tests.id('ana'));
  perform tests.check('plus: about a month', until1 between now() + interval '30 days' and now() + interval '32 days', until1::text);
  st := lexica_order_paid(code, 79000, 'ref-1');
  perform tests.check('plus: a second notice for the same order does nothing', st ->> 'already' = 'true'
    and lexica_plus_until(tests.id('ana')) = until1, st::text);
  st := lexica_order_paid(999999999, 79000, 'x');
  perform tests.check('plus: an unknown order is refused', st ->> 'reason' = 'no order', st::text);

  insert into lexica_orders (user_id, plan, amount, days) values (tests.id('ana'), 'founder', 499000, 365) returning order_code into code;
  perform lexica_order_paid(code, 499000, 'ref-2');
  until2 := lexica_plus_until(tests.id('ana'));
  perform tests.check('plus: a second order adds to the end of the first', until2 between until1 + interval '364 days' and until1 + interval '366 days', until2::text);
  perform tests.check('plus: a founder order marks a founder', (select founder from lexica_plus where user_id = tests.id('ana')), null);
  perform tests.check('plus: founders are counted', lexica_founders_sold() = 1, lexica_founders_sold()::text);
  perform tests.check('plus: no Plus for someone who never paid', lexica_plus_until(tests.id('ben')) is null, null);

  -- An ended Plus starts again from today, not from the old end
  perform lexica_grant_plus(tests.id('ben'), 5);
  update lexica_plus set plus_until = now() - interval '10 days' where user_id = tests.id('ben');
  perform tests.check('plus: an ended Plus does not count', lexica_plus_until(tests.id('ben')) is null, null);
  until1 := lexica_grant_plus(tests.id('ben'), 31);
  perform tests.check('plus: buying again after it ended starts from today', until1 > now() + interval '30 days', until1::text);
  reset role;

  st := tests.value_as('ana', 'select lexica_plus_status()');
  perform tests.check('plus: the learner sees their own Plus', st ->> 'plus' = 'true' and st ->> 'founder' = 'true', st::text);
  st := tests.value_as('ben', 'select lexica_plus_status()');
  perform tests.check('plus: and only their own', st ->> 'founder' = 'false', st::text);

  -- A learner in a class that uses Lexica has Plus while they are in it
  reset role;
  insert into cortex_classes (id, teacher_id, name, code, apps)
    values ('00000000-0000-0000-0000-0000000000c1', tests.id('teacher'), 'Lop Plus', 'PLUSCLS1', array['lexica']);
  insert into cortex_class_members (class_id, user_id, display_name)
    values ('00000000-0000-0000-0000-0000000000c1', tests.id('cam'), 'Cam');
  perform tests.check('plus: in a Lexica class means Plus', lexica_plus_until(tests.id('cam')) > now(), null);
  st := tests.value_as('cam', 'select lexica_plus_status()');
  perform tests.check('plus: the app is told it comes from the class',
    st ->> 'plus' = 'true' and st ->> 'via_class' = 'true' and st ->> 'until' is null, st::text);
  update cortex_classes set archived = true where id = '00000000-0000-0000-0000-0000000000c1';
  perform tests.check('plus: an archived class gives none', lexica_plus_until(tests.id('cam')) is null, null);
  update cortex_classes set archived = false, apps = array['oratio'] where id = '00000000-0000-0000-0000-0000000000c1';
  perform tests.check('plus: a class that does not use Lexica gives none', lexica_plus_until(tests.id('cam')) is null, null);
  update cortex_classes set apps = array['lexica'] where id = '00000000-0000-0000-0000-0000000000c1';
  delete from cortex_class_members where user_id = tests.id('cam');
  perform tests.check('plus: leaving the class ends it', lexica_plus_until(tests.id('cam')) is null, null);

  -- A guest (anonymous account) in the same class gets nothing: guests are free to make in bulk
  update auth.users set is_anonymous = true where id = tests.id('guest');
  insert into cortex_class_members (class_id, user_id, display_name)
    values ('00000000-0000-0000-0000-0000000000c1', tests.id('guest'), 'Khach');
  insert into cortex_class_members (class_id, user_id, display_name)
    values ('00000000-0000-0000-0000-0000000000c1', tests.id('cam'), 'Cam');
  perform tests.check('plus: a real account in the class has Plus', lexica_plus_until(tests.id('cam')) > now(), null);
  perform tests.check('plus: a guest in the class does not', lexica_plus_until(tests.id('guest')) is null, null);
end $$;
