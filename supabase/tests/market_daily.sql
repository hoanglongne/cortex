-- Chợ Đêm shared daily night (issue #220, P2): the first result of a day counts, and the board shows only me and
-- my study buddies. Everyone is a buddy, a stranger, or not signed in.

do $$
declare
  res text;
  board jsonb;
begin
  perform tests.person('mia');
  perform tests.person('max');
  perform tests.person('zed');
  insert into buddy_pairs (user_a_id, user_b_id) values (least(tests.id('mia'), tests.id('max')), greatest(tests.id('mia'), tests.id('max'))) on conflict do nothing;

  res := tests.run_as('mia', $q$select market_daily_board(current_date)::text$q$);
  perform tests.check('market: the board is empty before I play', res = 'ok: []', res);

  res := tests.run_as('mia', $q$select market_daily_submit(current_date, 640, 4)::text$q$);
  perform tests.check('market: a result is kept', res like 'ok: %"counted": true%', res);
  res := tests.run_as('mia', $q$select market_daily_submit(current_date, 9000, 4)::text$q$);
  perform tests.check('market: only the first result of a day counts', res like 'ok: %"counted": false%' and (select score from lexica_market_daily where user_id = tests.id('mia') and day = current_date) = 640, res);
  perform tests.run_as('max', $q$select market_daily_submit(current_date, 700, 3)::text$q$);
  perform tests.run_as('zed', $q$select market_daily_submit(current_date, 999, 4)::text$q$);

  board := tests.value_as('mia', $q$select market_daily_board(current_date)$q$);
  perform tests.check('market: the board has me and my buddy, not a stranger', jsonb_array_length(board) = 2, board::text);
  perform tests.check('market: best first', (board -> 0 ->> 'score')::int = 700 and (board -> 1 ->> 'me')::boolean, board::text);
  perform tests.check('market: my own row has no id', board -> 1 -> 'id' = 'null'::jsonb, board::text);

  res := tests.run_as('mia', $q$select market_daily_submit(current_date - 5, 100, 1)::text$q$);
  perform tests.check('market: an old day is refused', res like 'error:%bad day%', res);
  res := tests.run_as('mia', $q$select market_daily_submit(current_date, -1, 1)::text$q$);
  perform tests.check('market: a negative score is refused', res like 'error:%bad score%', res);
  res := tests.run_as('mia', $q$select market_daily_submit(current_date, 10, 9)::text$q$);
  perform tests.check('market: sessions are 0 to 4', res like 'error:%bad score%', res);
  res := tests.run_as(null, $q$select market_daily_submit(current_date, 10, 1)::text$q$);
  perform tests.check('market: signed out cannot send', res like 'error: %', res);
  res := tests.run_as(null, $q$select market_daily_board(current_date)::text$q$);
  perform tests.check('market: signed out cannot read', res like 'error: %', res);
  res := tests.run_as('zed', 'select count(*)::text from lexica_market_daily');
  perform tests.check('market: the table is not readable directly', res like 'error: %' or res = 'ok: 0', res);
end $$;
