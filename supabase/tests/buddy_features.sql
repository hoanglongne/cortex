-- Lexica Buddy features (issues #278-#284): quiz on due words, race, anonymous study pairs, explanations,
-- mnemonics, if-then plans, rated sentences. Everyone is a buddy, a stranger, or not signed in.

do $$
declare
  res text;
begin
  perform tests.person('ann');
  perform tests.person('ben');
  perform tests.person('cat');
  insert into buddy_pairs (user_a_id, user_b_id) values (least(tests.id('ann'), tests.id('ben')), greatest(tests.id('ann'), tests.id('ben'))) on conflict do nothing;

  -- #278 due words
  res := tests.run_as('ben', $q$select buddy_due_set('["w1","w2","w3"]'::jsonb)::text$q$);
  perform tests.check('due: ben can publish', res like 'ok: %', res);
  res := tests.run_as('ann', format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('due: a buddy reads them', res = 'ok: ["w1", "w2", "w3"]', res);
  res := tests.run_as('cat', format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('due: a stranger is refused', res like 'error:%not buddies%', res);
  res := tests.run_as(null, format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('due: signed out is refused', res like 'error: %', res);
  res := tests.run_as(null, $q$select buddy_due_set('[]'::jsonb)::text$q$);
  perform tests.check('due: signed out cannot publish', res like 'error: %', res);
  res := tests.run_as('ben', $q$select buddy_due_set(to_jsonb(array(select 'w' || g from generate_series(1, 31) g)))::text$q$);
  perform tests.check('due: more than 30 ids is refused', res like 'error:%bad words%', res);
  res := tests.run_as('ben', $q$select buddy_due_set('[1]'::jsonb)::text$q$);
  perform tests.check('due: only text ids', res like 'error:%bad words%', res);
  perform tests.run_as('ben', $q$select buddy_prefs_set(true)::text$q$);
  res := tests.run_as('ann', format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('due: hidden when the learner chose so', res = 'ok: []', res);
  perform tests.run_as('ben', $q$select buddy_prefs_set(false)::text$q$);
  update lexica_buddy_due set updated_at = now() - interval '4 days' where user_id = tests.id('ben');
  res := tests.run_as('ann', format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('due: a list older than 3 days is not shown', res = 'ok: []', res);
  res := tests.run_as('ann', 'select count(*)::text from lexica_buddy_due');
  perform tests.check('due: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
end $$;
