-- Lexica Buddy features (issues #278-#284): quiz on due words, race, anonymous study pairs, explanations,
-- mnemonics, if-then plans, rated sentences. Everyone is a buddy, a stranger, or not signed in.

do $$
declare
  res text;
  i int;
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

  -- #279 race
  perform tests.set_fx('qs', (select jsonb_agg(jsonb_build_object('card_id', 'c' || g, 'kind', 'meaning', 'prompt', 'Word ' || g, 'options', jsonb_build_array('a' || g, 'b' || g, 'c' || g, 'd' || g), 'answer', 1))::text from generate_series(1, 6) g));
  perform tests.set_fx('tl', '[[1000,1],[2500,1],[4000,0],[5200,1],[6500,1],[8000,0]]');
  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: a buddy can send', res like 'ok: %', res);
  perform tests.set_fx('race', (select id::text from lexica_races where sender = tests.id('ann') limit 1));
  perform tests.check('race: the sender score is counted on the server', (select sender_correct = 4 and sender_ms = 8000 from lexica_races where id = tests.fx('race')::uuid), 'wrong sender score');

  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.id('cat'))));
  perform tests.check('race: a stranger cannot be sent one', res like 'error:%not buddies%', res);
  res := tests.run_as(null, tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: signed out cannot send', res like 'error: %', res);
  res := tests.run_as('ann', format($q$select race_send(%L, '[]'::jsonb, '[]'::jsonb)::text$q$, tests.id('ben')));
  perform tests.check('race: needs 5 to 10 questions', res like 'error:%bad questions%', res);
  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '[[1,1]]'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: the timeline must match the questions', res like 'error:%bad timeline%', res);
  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '[[5000,1],[1000,1],[1500,0],[2000,1],[2500,1],[3000,0]]'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: times cannot go back', res like 'error:%bad timeline%', res);
  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '[[1,1],[2,1],[3,0],[4,1],[5,1],[6,7]]'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: a result is 0 or 1', res like 'error:%bad timeline%', res);

  res := tests.run_as('ben', tests.fill($q$select race_take('{race}')::text$q$));
  perform tests.check('race: the receiver opens it', res like 'ok: %', res);
  perform tests.check('race: the questions come without answers', res not like '%"answer"%', res);
  perform tests.check('race: the sender timeline comes along', res like '%[1000, 1]%', res);
  res := tests.run_as('ann', tests.fill($q$select race_take('{race}')::text$q$));
  perform tests.check('race: the sender cannot open their own', res like 'error:%not the receiver%', res);
  res := tests.run_as('cat', tests.fill($q$select race_take('{race}')::text$q$));
  perform tests.check('race: a stranger cannot open it', res like 'error:%no such race%', res);
  res := tests.run_as('ann', tests.fill($q$select race_result('{race}')::text$q$));
  perform tests.check('race: no result before the receiver finishes', res like 'error:%not finished%', res);

  -- all right but the last one is skipped
  res := tests.run_as('ben', tests.fill($q$select race_finish('{race}', '[[1,2000],[1,1500],[1,1500],[1,1500],[1,1500]]'::jsonb)::text$q$));
  perform tests.check('race: the receiver finishes', res like 'ok: %', res);
  perform tests.check('race: scored on the server (5 of 6)', (select receiver_correct = 5 from lexica_races where id = tests.fx('race')::uuid), 'wrong score');
  perform tests.check('race: the more correct side wins', res like '%"winner": "receiver"%', res);
  res := tests.run_as('ann', tests.fill($q$select race_result('{race}')::text$q$));
  perform tests.check('race: the sender sees the result and the answers', res like 'ok: %' and res like '%"answer": 1%', res);
  res := tests.run_as('ben', tests.fill($q$select race_finish('{race}', '[]'::jsonb)::text$q$));
  perform tests.check('race: it cannot be played twice', res like 'error:%already finished%', res);
  res := tests.run_as('ann', 'select jsonb_array_length(race_inbox())::text');
  perform tests.check('race: the sender sees it in the inbox', res = 'ok: 1', res);
  res := tests.run_as('cat', 'select jsonb_array_length(race_inbox())::text');
  perform tests.check('race: a stranger sees nothing', res = 'ok: 0', res);

  -- limits and expiry
  update lexica_races set expires_at = now() - interval '1 hour', finished_at = null, receiver_correct = null where id = tests.fx('race')::uuid;
  res := tests.run_as('ben', tests.fill($q$select race_take('{race}')::text$q$));
  perform tests.check('race: an expired race cannot be opened', res like 'error:%race expired%', res);
  delete from lexica_races;
  for i in 1..5 loop
    perform tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.id('ben'))));
  end loop;
  res := tests.run_as('ann', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.id('ben'))));
  perform tests.check('race: at most 3 open to one buddy', (select count(*) from lexica_races) = 3 and res like 'error:%too many open races%', res);
  res := tests.run_as('ann', 'select count(*)::text from lexica_races');
  perform tests.check('race: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
end $$;
