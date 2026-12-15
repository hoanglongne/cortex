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

  -- #280 anonymous study buddy
  perform tests.person('dan');
  perform tests.person('eve');
  perform tests.person('fay');
  perform tests.person('gus');
  update profiles set nickname = 'DanThat' where id = tests.id('dan');
  update profiles set nickname = 'EveThat' where id = tests.id('eve');
  update profiles set nickname = 'GusThat' where id = tests.id('gus');

  res := tests.run_as(null, 'select anon_status()::text');
  perform tests.check('anon: signed out cannot ask', res like 'error: %', res);
  res := tests.run_as(null, 'select anon_join(3)::text');
  perform tests.check('anon: signed out cannot join', res like 'error: %', res);
  res := tests.run_as('dan', 'select anon_status()->>''state''');
  perform tests.check('anon: off until opted in', res = 'ok: off', res);
  res := tests.run_as('dan', 'select anon_join(3)->>''state''');
  perform tests.check('anon: joining with nobody else waits', res = 'ok: waiting', res);
  res := tests.run_as('fay', 'select anon_join(6)->>''state''');
  perform tests.check('anon: levels more than one apart are not paired', res = 'ok: waiting', res);
  res := tests.run_as('eve', 'select anon_join(4)->>''state''');
  perform tests.check('anon: a similar level is paired at once', res = 'ok: paired', res);
  res := tests.run_as('dan', 'select anon_status()->>''state''');
  perform tests.check('anon: the one who waited is paired too', res = 'ok: paired', res);
  res := tests.run_as('dan', 'select anon_join(3)::text');
  perform tests.check('anon: cannot join while paired', res like 'error:%already paired%', res);

  perform tests.set_fx('dan_view', tests.value_as('dan', 'select anon_status()::text')::text);
  perform tests.set_fx('eve_view', tests.value_as('eve', 'select anon_status()::text')::text);
  perform tests.set_fx('eve_handle', (tests.fx('dan_view')::jsonb)->'pair'->>'partner');   -- how dan addresses eve
  perform tests.set_fx('dan_handle', (tests.fx('eve_view')::jsonb)->'pair'->>'partner');
  perform tests.check('anon: the handle is not the real id', tests.fx('eve_handle') <> tests.id('eve')::text and tests.fx('dan_handle') <> tests.id('dan')::text, 'handle equals the real id');
  perform tests.check('anon: the handle is not a user at all', not exists (select 1 from auth.users where id::text in (tests.fx('eve_handle'), tests.fx('dan_handle'))), 'handle is a user id');
  perform tests.check('anon: each sees the other alias only', (tests.fx('dan_view')::jsonb)->'pair'->>'alias' <> (tests.fx('eve_view')::jsonb)->'pair'->>'alias'
    and (tests.fx('dan_view')::jsonb)->'pair'->>'alias' = (tests.fx('eve_view')::jsonb)->'pair'->>'my_alias', 'aliases do not line up');
  perform tests.check('anon: neither view holds a real id, name or email',
    tests.fx('dan_view') not like '%' || tests.id('eve')::text || '%' and tests.fx('eve_view') not like '%' || tests.id('dan')::text || '%'
    and tests.fx('dan_view') not like '%EveThat%' and tests.fx('eve_view') not like '%DanThat%' and tests.fx('dan_view') not like '%@%', tests.fx('dan_view') || tests.fx('eve_view'));

  -- what the pair can do: quiz, race, due words, by handle
  res := tests.run_as('dan', tests.fill(format($q$select duel_create(%L, '{qs}'::jsonb)::text$q$, tests.fx('eve_handle'))));
  perform tests.check('anon: quiz the buddy by handle', res like 'ok: %', res);
  res := tests.run_as('eve', 'select duel_inbox()::text');
  perform tests.check('anon: the quiz shows the alias, not the name', res like '%' || ((tests.fx('eve_view')::jsonb)->'pair'->>'alias') || '%' and res not like '%DanThat%' and res not like '%' || tests.id('dan')::text || '%', res);
  res := tests.run_as('dan', tests.fill(format($q$select race_send(%L, '{qs}'::jsonb, '{tl}'::jsonb)::text$q$, tests.fx('eve_handle'))));
  perform tests.check('anon: race the buddy by handle', res like 'ok: %', res);
  res := tests.run_as('eve', 'select race_inbox()::text');
  perform tests.check('anon: the race shows the alias, not the name or id', res like '%' || ((tests.fx('eve_view')::jsonb)->'pair'->>'alias') || '%' and res not like '%DanThat%' and res not like '%' || tests.id('dan')::text || '%', res);
  perform tests.run_as('eve', $q$select buddy_due_set('["w1"]'::jsonb)::text$q$);
  res := tests.run_as('dan', format($q$select buddy_due_get(%L)::text$q$, tests.fx('eve_handle')));
  perform tests.check('anon: the buddy due words are readable by handle', res = 'ok: ["w1"]', res);

  perform tests.check('anon: quizzing and racing keep the pair alive', (select last_action_at > now() - interval '1 minute' from lexica_anon_pairs where ended_at is null and tests.id('dan') in (a, b)), 'last_action_at was not touched');

  -- what the pair cannot do
  res := tests.run_as('dan', format($q$select gift_send(%L, 'c1', '')::text$q$, tests.fx('eve_handle')));
  perform tests.check('anon: no gifts', res like 'error: %', res);
  res := tests.run_as('dan', format($q$select ask_send(%L, 'c1')::text$q$, tests.fx('eve_handle')));
  perform tests.check('anon: no sentence requests', res like 'error: %', res);
  res := tests.run_as('cat', tests.fill(format($q$select duel_create(%L, '{qs}'::jsonb)::text$q$, tests.fx('eve_handle'))));
  perform tests.check('anon: a stranger cannot use someone else handle', res like 'error:%not buddies%', res);
  res := tests.run_as('cat', 'select count(*)::text from lexica_anon_pairs');
  perform tests.check('anon: the pairs table is not readable directly', res like 'error: %' or res = 'ok: 0', res);

  -- leaving: the other goes back to waiting; the alias stays on what they did together
  res := tests.run_as('dan', 'select anon_leave()->>''state''');
  perform tests.check('anon: leaving turns it off for the leaver', res = 'ok: off', res);
  res := tests.run_as('eve', 'select anon_status()->>''state''');
  perform tests.check('anon: the other goes back to waiting', res = 'ok: waiting', res);
  res := tests.run_as('dan', 'select race_inbox()::text');
  perform tests.check('anon: after it ended the race still shows the alias', res like '%' || ((tests.fx('dan_view')::jsonb)->'pair'->>'alias') || '%' and res not like '%EveThat%', res);
  res := tests.run_as('dan', tests.fill(format($q$select duel_create(%L, '{qs}'::jsonb)::text$q$, tests.fx('eve_handle'))));
  perform tests.check('anon: no quiz after the pair ended', res like 'error:%not buddies%', res);
  res := tests.run_as('dan', 'select anon_join(3)->>''state''');
  perform tests.check('anon: the same two are not paired again within 30 days', res = 'ok: waiting', res);

  -- a report ends it and blocks both ways
  update lexica_anon_pairs set created_at = now() - interval '40 days';   -- the earlier pair is old enough now
  delete from lexica_anon_queue;
  perform tests.run_as('eve', 'select anon_join(4)');
  res := tests.run_as('gus', 'select anon_join(4)->>''state''');
  perform tests.check('anon: after 30 days they can be paired again', res = 'ok: paired', res);
  res := tests.run_as('eve', 'select anon_report(''rude'')->>''state''');
  perform tests.check('anon: a report ends the pair', res = 'ok: off', res);
  res := tests.run_as('gus', 'select anon_status()->>''state''');
  perform tests.check('anon: the reported one is not put back to waiting', res = 'ok: off', res);
  perform tests.check('anon: the report is kept', (select count(*) from lexica_anon_reports where reporter = tests.id('eve') and reported = tests.id('gus') and reason = 'rude') = 1, 'no report row');
  update lexica_anon_pairs set created_at = now() - interval '40 days';
  perform tests.run_as('eve', 'select anon_join(4)');
  res := tests.run_as('gus', 'select anon_join(4)->>''state''');
  perform tests.check('anon: a block holds, even after 30 days', res = 'ok: waiting', res);
  res := tests.run_as('cat', 'select anon_report(''x'')::text');
  perform tests.check('anon: nothing to report without a pair', res like 'error:%no pair%', res);

  -- idle pairs dissolve and both wait again
  delete from lexica_anon_queue;
  update lexica_anon_pairs set ended_at = coalesce(ended_at, now());
  perform tests.person('hal');
  perform tests.person('ivy');
  perform tests.run_as('hal', 'select anon_join(2)');
  perform tests.run_as('ivy', 'select anon_join(2)');
  perform tests.check('anon: hal and ivy are paired', (select count(*) from lexica_anon_pairs where ended_at is null and tests.id('hal') in (a, b)) = 1, 'not paired');
  update lexica_anon_pairs set last_action_at = now() - interval '8 days', created_at = now() - interval '9 days' where ended_at is null and tests.id('hal') in (a, b);
  res := tests.run_as('hal', 'select anon_status()->>''state''');
  perform tests.check('anon: an idle pair dissolves and the caller waits', res = 'ok: waiting', res);
  perform tests.check('anon: the idle pair is ended', (select count(*) from lexica_anon_pairs where end_reason = 'idle') = 1, 'not ended');
  res := tests.run_as('ivy', 'select anon_status()->>''state''');
  perform tests.check('anon: the other side waits again too', res = 'ok: waiting', res);

  -- #281 explain to a buddy
  res := tests.run_as(null, $q$select lexica_text_problem('hello')$q$);
  perform tests.check('explain: the text filter is not callable', res like 'error: %', res);
  perform tests.check('text filter: a clean sentence passes', lexica_text_problem('It means more than you need, like too much food.') is null, 'rejected');
  perform tests.check('text filter: links', lexica_text_problem('see https://x.io for it') = 'no links' and lexica_text_problem('mail me a@b.c') = 'no links' and lexica_text_problem('call 090 123 4567 now') = 'no links', 'links passed');
  perform tests.check('text filter: bad words', lexica_text_problem('this is shit') = 'bad words' and lexica_text_problem('đm từ này') = 'bad words', 'bad words passed');
  perform tests.check('text filter: not fooled by ordinary words', lexica_text_problem('a cuckoo is a bird and a dictionary lists words') is null, 'false positive');
  perform tests.check('text filter: repetition', lexica_text_problem('aaaaaaaa') = 'too repetitive' and lexica_text_problem('go go go go go') = 'too repetitive', 'repetition passed');

  perform tests.run_as('ben', $q$select buddy_hard_set('["abundant","cognitive"]'::jsonb)::text$q$);
  res := tests.run_as('ann', format($q$select buddy_hard_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('explain: a buddy reads the hard list', res = 'ok: ["abundant", "cognitive"]', res);
  res := tests.run_as('cat', format($q$select buddy_hard_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('explain: a stranger cannot read it', res like 'error:%not buddies%', res);
  res := tests.run_as('ben', $q$select buddy_hard_set(to_jsonb(array(select 'w' || g from generate_series(1, 21) g)))::text$q$);
  perform tests.check('explain: at most 20 hard ids', res like 'error:%bad words%', res);
  perform tests.run_as('ben', $q$select buddy_due_set('["w1"]'::jsonb)::text$q$);
  res := tests.run_as('ann', format($q$select buddy_due_get(%L)::text$q$, tests.id('ben')));
  perform tests.check('explain: publishing hard words keeps the due list', res = 'ok: ["w1"]', res);

  res := tests.run_as('ann', format($q$select explain_send(%L, 'abundant', 'Abundant means a lot of something, like abundant rain.')::text$q$, tests.id('ben')));
  perform tests.check('explain: a buddy can explain a word they keep missing', res like 'ok: %', res);
  perform tests.set_fx('explain', (select id::text from lexica_explains limit 1));
  res := tests.run_as('ann', format($q$select explain_send(%L, 'abundant', 'Another way to say it: plenty of it, more than enough.')::text$q$, tests.id('ben')));
  perform tests.check('explain: one per word per week', res like 'error:%explained already%', res);
  res := tests.run_as('ann', format($q$select explain_send(%L, 'tiny', 'Tiny means very small, smaller than small.')::text$q$, tests.id('ben')));
  perform tests.check('explain: only for words they keep missing', res like 'error:%not hard for them%', res);
  res := tests.run_as('ann', format($q$select explain_send(%L, 'cognitive', 'short')::text$q$, tests.id('ben')));
  perform tests.check('explain: too short', res like 'error:%explain length%', res);
  res := tests.run_as('ann', format($q$select explain_send(%L, 'cognitive', %L)::text$q$, tests.id('ben'), repeat('long ', 40)));
  perform tests.check('explain: too long', res like 'error:%explain length%', res);
  res := tests.run_as('ann', format($q$select explain_send(%L, 'cognitive', 'Cognitive is about thinking, see www.example.com')::text$q$, tests.id('ben')));
  perform tests.check('explain: no links', res like 'error:%no links%', res);
  res := tests.run_as('ann', format($q$select explain_send(%L, 'cognitive', 'Cognitive is about thinking, you shit')::text$q$, tests.id('ben')));
  perform tests.check('explain: no bad words', res like 'error:%bad words%', res);
  res := tests.run_as('cat', format($q$select explain_send(%L, 'cognitive', 'Cognitive is about the mind and thinking.')::text$q$, tests.id('ben')));
  perform tests.check('explain: a stranger cannot', res like 'error:%not buddies%', res);
  res := tests.run_as(null, format($q$select explain_send(%L, 'cognitive', 'Cognitive is about the mind and thinking.')::text$q$, tests.id('ben')));
  perform tests.check('explain: signed out cannot', res like 'error: %', res);

  res := tests.run_as('ben', 'select explain_inbox()::text');
  perform tests.check('explain: the receiver sees it with the sender name', res like '%Abundant means a lot%' and res like '%"received"%', res);
  res := tests.run_as('ann', 'select explain_inbox()::text');
  perform tests.check('explain: the sender sees it as sent, without the text', res like '%"sent": [{%' and res not like '%"body"%', res);
  res := tests.run_as('cat', 'select explain_inbox()::text');
  perform tests.check('explain: a stranger sees nothing', res like '%"received": []%' and res like '%"sent": []%', res);
  res := tests.run_as('ann', tests.fill($q$select explain_rate('{explain}', true)::text$q$));
  perform tests.check('explain: only the receiver can rate', res like 'error:%no such explain%', res);
  res := tests.run_as('ben', tests.fill($q$select explain_rate('{explain}', true)::text$q$));
  perform tests.check('explain: the receiver says it helped', res like 'ok: %', res);
  res := tests.run_as('ann', 'select explain_inbox()::text');
  perform tests.check('explain: the sender learns it helped', res like '%"helpful": true%', res);
  res := tests.run_as('ann', tests.fill($q$select explain_report('{explain}')::text$q$));
  perform tests.check('explain: only the receiver can report', res like 'error:%no such explain%', res);
  res := tests.run_as('ben', tests.fill($q$select explain_report('{explain}')::text$q$));
  perform tests.check('explain: the receiver reports it', res like 'ok: %', res);
  res := tests.run_as('ben', 'select explain_inbox()::text');
  perform tests.check('explain: a reported one is hidden from the receiver', res like '%"received": []%', res);

  -- three reports pause the sender
  perform tests.run_as('ben', $q$select buddy_hard_set('["w1","w2","w3","w4"]'::jsonb)::text$q$);
  for i in 1..3 loop
    insert into lexica_explains (from_user, to_user, card_id, body, reported_at) values (tests.id('ann'), tests.id('ben'), 'old' || i, 'something reported', now());
  end loop;
  res := tests.run_as('ann', format($q$select explain_send(%L, 'w1', 'This word means something quite different.')::text$q$, tests.id('ben')));
  perform tests.check('explain: three reports pause the sender', res like 'error:%explain paused%', res);
  delete from lexica_explains;
  for i in 1..5 loop
    insert into lexica_explains (from_user, to_user, card_id, body) values (tests.id('ann'), tests.id('ben'), 'x' || i, 'fine explanation');
  end loop;
  res := tests.run_as('ann', format($q$select explain_send(%L, 'w2', 'This word means something quite different.')::text$q$, tests.id('ben')));
  perform tests.check('explain: at most 5 a day', res like 'error:%too many explains%', res);
  res := tests.run_as('ann', 'select count(*)::text from lexica_explains');
  perform tests.check('explain: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
  -- #282 mnemonics
  res := tests.run_as(null, $q$select mnemonic_top('abundant')::text$q$);
  perform tests.check('mnemonic: signed out is refused', res like 'error: %', res);
  res := tests.run_as('ann', $q$select mnemonic_add('abundant', 'a bun dance: lots of buns dancing')::text$q$);
  perform tests.check('mnemonic: ann adds one', res like 'ok: %', res);
  res := tests.run_as('ann', $q$select mnemonic_add('abundant', 'visit www.spam.com now')::text$q$);
  perform tests.check('mnemonic: links are refused', res like 'error:%no links%', res);
  res := tests.run_as('ann', $q$select mnemonic_add('abundant', 'hi')::text$q$);
  perform tests.check('mnemonic: too short', res like 'error:%mnemonic length%', res);
  res := tests.run_as('cat', $q$select mnemonic_top('abundant')::text$q$);
  perform tests.check('mnemonic: a stranger sees it, no author', res like '%a bun dance%' and res not like '%user%' and res like '%"mine": false%', res);
  res := tests.run_as('ann', $q$select mnemonic_top('abundant')::text$q$);
  perform tests.check('mnemonic: the author sees it as theirs', res like '%"mine": true%', res);
  perform tests.set_fx('mn', (select id::text from lexica_mnemonics where card_id = 'abundant'));
  res := tests.run_as('ann', tests.fill($q$select mnemonic_vote('{mn}', true)::text$q$));
  perform tests.check('mnemonic: cannot vote for my own', res like 'error:%no such mnemonic%', res);
  res := tests.run_as('cat', tests.fill($q$select mnemonic_vote('{mn}', true)::text$q$));
  perform tests.check('mnemonic: a vote counts', res like 'ok: %', res);
  perform tests.run_as('cat', tests.fill($q$select mnemonic_vote('{mn}', true)::text$q$));
  res := tests.run_as('cat', $q$select mnemonic_top('abundant')::text$q$);
  perform tests.check('mnemonic: voting twice counts once', res like '%"helpful": 1%' and res like '%"voted": true%', res);
  res := tests.run_as('ben', $q$select mnemonic_add('abundant', 'abundant = a bunch of ants')::text$q$);
  perform tests.check('mnemonic: ben adds another', res like 'ok: %', res);
  res := tests.run_as('cat', $q$select (mnemonic_top('abundant')->0->>'body')$q$);
  perform tests.check('mnemonic: the most helpful comes first', res = 'ok: a bun dance: lots of buns dancing', res);
  res := tests.run_as('ben', $q$select mnemonic_add('abundant', 'abundant = a bunch of ants, many')::text$q$);
  res := tests.run_as('cat', $q$select jsonb_array_length(mnemonic_top('abundant'))::text$q$);
  perform tests.check('mnemonic: one per person per word (a rewrite replaces)', res = 'ok: 2', res);
  res := tests.run_as('cat', tests.fill($q$select mnemonic_report('{mn}')::text$q$));
  perform tests.check('mnemonic: one report does not hide it', res like 'ok: %' and (select not hidden from lexica_mnemonics where id = tests.fx('mn')::uuid), res);
  perform tests.run_as('ben', tests.fill($q$select mnemonic_report('{mn}')::text$q$));
  perform tests.person('dan');
  perform tests.run_as('dan', tests.fill($q$select mnemonic_report('{mn}')::text$q$));
  perform tests.check('mnemonic: three reporters hide it', (select hidden from lexica_mnemonics where id = tests.fx('mn')::uuid), 'not hidden');
  res := tests.run_as('cat', $q$select mnemonic_top('abundant')::text$q$);
  perform tests.check('mnemonic: a hidden one is not shown', res not like '%a bun dance%', res);
  res := tests.run_as('dan', $q$select mnemonic_add('cognitive', 'cog-nitive: cogs in the head')::text$q$);
  perform tests.set_fx('mn_dan', (select id::text from lexica_mnemonics where card_id = 'cognitive'));
  perform tests.set_fx('mn_ben', (select id::text from lexica_mnemonics where user_id = tests.id('ben') limit 1));
  res := tests.run_as('dan', tests.fill($q$select mnemonic_delete('{mn_dan}')::text$q$));
  perform tests.check('mnemonic: an author deletes their own', res like 'ok: %', res);
  res := tests.run_as('ann', tests.fill($q$select mnemonic_delete('{mn_ben}')::text$q$));
  perform tests.check('mnemonic: cannot delete someone else''s', res like 'error:%no such mnemonic%', res);
  res := tests.run_as('ann', 'select count(*)::text from lexica_mnemonics');
  perform tests.check('mnemonic: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
  delete from lexica_mnemonics;
  for i in 1..10 loop
    insert into lexica_mnemonics (user_id, card_id, body) values (tests.id('ann'), 'z' || i, 'something fine here');
  end loop;
  res := tests.run_as('ann', $q$select mnemonic_add('z99', 'something fine and new')::text$q$);
  perform tests.check('mnemonic: at most 10 a day', res like 'error:%too many mnemonics%', res);
  -- #283 if-then plan with a watcher
  res := tests.run_as('ben', format($q$select plan_set('dinner', '20:30', %L)::text$q$, tests.id('cat')));
  perform tests.check('plan: the watcher must be a buddy', res like 'error:%not buddies%', res);
  res := tests.run_as('ben', $q$select plan_set('midnight', '20:30', null)::text$q$);
  perform tests.check('plan: only known cues', res like 'error:%bad plan%', res);
  res := tests.run_as('ben', $q$select plan_set('dinner', '25:30', null)::text$q$);
  perform tests.check('plan: only real times', res like 'error:%bad plan%', res);
  res := tests.run_as('ben', format($q$select plan_set('dinner', '20:30', %L)::text$q$, tests.id('ann')));
  perform tests.check('plan: ben sets a plan with ann watching', res like 'ok: %', res);
  res := tests.run_as('ben', $q$select (plan_get()->'plan'->>'cue')$q$);
  perform tests.check('plan: ben reads it back', res = 'ok: dinner', res);
  update lexica_plans set created_at = now() - interval '3 days';
  res := tests.run_as('ann', 'select plan_watch()::text');
  perform tests.check('plan: ann hears nothing while ben was never active', res = 'ok: []', res);
  insert into daily_activity (user_id, date, words_swiped, goal_met) values (tests.id('ben'), (now() at time zone 'Asia/Ho_Chi_Minh')::date - 2, 5, false);
  res := tests.run_as('ann', 'select plan_watch()::text');
  perform tests.check('plan: one skipped day is not enough', res = 'ok: []', res);
  update daily_activity set date = (now() at time zone 'Asia/Ho_Chi_Minh')::date - 3 where user_id = tests.id('ben');
  res := tests.run_as('ann', $q$select (plan_watch()->0->>'missed')$q$);
  perform tests.check('plan: two skipped days tell the watcher', res = 'ok: 2', res);
  res := tests.run_as('cat', 'select plan_watch()::text');
  perform tests.check('plan: a stranger is told nothing', res = 'ok: []', res);
  res := tests.run_as('cat', format($q$select plan_nudge(%L)::text$q$, tests.id('ben')));
  perform tests.check('plan: a stranger cannot nudge', res like 'error:%not watching%', res);
  res := tests.run_as('ann', format($q$select plan_nudge(%L)::text$q$, tests.id('ben')));
  perform tests.check('plan: the watcher nudges', res like 'ok: %', res);
  res := tests.run_as('ann', format($q$select plan_nudge(%L)::text$q$, tests.id('ben')));
  perform tests.check('plan: only one nudge a day', res like 'error:%nudged today%', res);
  res := tests.run_as('ben', $q$select (plan_get()->'nudge'->>'day')$q$);
  perform tests.check('plan: ben sees the nudge', res like 'ok: 20%', res);
  perform tests.run_as('ben', 'select plan_mute(true)::text');
  res := tests.run_as('ben', $q$select (plan_get()->'nudge')::text$q$);
  perform tests.check('plan: muted, ben sees no nudge', res in ('ok: null', 'ok: '), res);
  delete from lexica_nudges;
  res := tests.run_as('ann', format($q$select plan_nudge(%L)::text$q$, tests.id('ben')));
  perform tests.check('plan: cannot nudge someone who muted', res like 'error:%nudges muted%', res);
  perform tests.run_as('ben', 'select plan_mute(false)::text');
  perform tests.run_as('ann', format($q$select plan_nudge(%L)::text$q$, tests.id('ben')));
  insert into daily_activity (user_id, date, words_swiped, goal_met) values (tests.id('ben'), (now() at time zone 'Asia/Ho_Chi_Minh')::date, 4, false);
  res := tests.run_as('ben', $q$select (plan_get()->>'returned')$q$);
  perform tests.check('plan: coming back after a nudge is noted once', res = 'ok: 1', res);
  res := tests.run_as('ben', $q$select (plan_get()->>'returned')$q$);
  perform tests.check('plan: and not noted twice', res = 'ok: 0', res);
  res := tests.run_as('ann', 'select plan_watch()::text');
  perform tests.check('plan: back in the game, the watcher hears nothing', res = 'ok: []', res);
  res := tests.run_as('ann', 'select count(*)::text from lexica_plans');
  perform tests.check('plan: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
  res := tests.run_as('ann', format($q$select lexica_missed_days(%L)::text$q$, tests.id('ben')));
  perform tests.check('plan: the missed-days helper is not callable', res like 'error: %', res);
  res := tests.run_as('ben', 'select plan_clear()::text');
  perform tests.check('plan: ben clears it', res like 'ok: %' and not exists (select 1 from lexica_plans), res);
  -- #284 rated sentences
  delete from lexica_asks;
  res := tests.run_as('ann', format($q$select ask_send(%L, 'abundant')::text$q$, tests.id('ben')));
  perform tests.check('ask: ann asks ben', res like 'ok: %', res);
  perform tests.set_fx('ask', (select id::text from lexica_asks limit 1));
  res := tests.run_as('ann', tests.fill($q$select ask_rate('{ask}', array['meaning'])::text$q$));
  perform tests.check('ask: cannot rate before an answer', res like 'error:%no such ask%', res);
  perform tests.run_as('ben', tests.fill($q$select ask_answer('{ask}', 'There is an abundant supply of rice.')::text$q$));
  res := tests.run_as('ben', tests.fill($q$select ask_rate('{ask}', array['meaning'])::text$q$));
  perform tests.check('ask: the writer cannot rate their own answer', res like 'error:%no such ask%', res);
  res := tests.run_as('cat', tests.fill($q$select ask_rate('{ask}', array['meaning'])::text$q$));
  perform tests.check('ask: a stranger cannot rate', res like 'error:%no such ask%', res);
  res := tests.run_as('ann', tests.fill($q$select ask_rate('{ask}', array['meaning', 'bogus'])::text$q$));
  perform tests.check('ask: only the three criteria', res like 'error:%bad rating%', res);
  res := tests.run_as(null, tests.fill($q$select ask_rate('{ask}', array['meaning'])::text$q$));
  perform tests.check('ask: signed out is refused', res like 'error: %', res);
  res := tests.run_as('ann', tests.fill($q$select ask_rate('{ask}', array['natural', 'meaning', 'natural'])::text$q$));
  perform tests.check('ask: ann rates it (duplicates collapse)', res like 'ok: %', res);
  res := tests.run_as('ann', $q$select (ask_inbox()->'answers'->0->>'rating')$q$);
  perform tests.check('ask: the asker sees their rating', res like '%meaning%' and res like '%natural%', res);
  res := tests.run_as('ben', $q$select (ask_inbox()->'rated'->0->>'rating')$q$);
  perform tests.check('ask: the writer sees the verdict', res like '%meaning%' and res like '%natural%', res);
  res := tests.run_as('ann', tests.fill($q$select ask_rate('{ask}', array['grammar'])::text$q$));
  perform tests.check('ask: the rating can change', res like 'ok: %', res);
  res := tests.run_as('ann', tests.fill($q$select ask_rate('{ask}', '{}'::text[])::text$q$));
  perform tests.check('ask: and be cleared with no tap', res like 'ok: %', res);
  res := tests.run_as('cat', $q$select (ask_inbox()->'rated')::text$q$);
  perform tests.check('ask: a stranger sees no verdicts', res = 'ok: []', res);
  perform tests.run_as('ann', tests.fill($q$select ask_report('{ask}')::text$q$));
  res := tests.run_as('ben', $q$select (ask_inbox()->'rated')::text$q$);
  perform tests.check('ask: a reported answer shows no verdict', res = 'ok: []', res);
end $$;
