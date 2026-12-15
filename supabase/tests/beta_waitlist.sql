-- Beta waiting list (migration 0018, apps/landing /beta): anyone may sign up through beta_waitlist_join();
-- only dashboard admins may read the list.

do $$
declare
  res text;
  n int;
begin
  perform tests.person('wl_admin');
  perform tests.person('wl_other');
  insert into dash_admins (user_id) values (tests.id('wl_admin')) on conflict do nothing;

  res := tests.run_as(null, $q$select beta_waitlist_join('Lan', 'zalo 0900 111 222', 'đi làm', 'co-ban', 'iPhone', 'fb', true)$q$);
  perform tests.check('waitlist: signed out can join', res = 'ok: ok', res);
  res := tests.run_as(null, $q$select beta_waitlist_join('Lan', ' ZALO 0900 111 222 ', null, null, null, null, true)$q$);
  perform tests.check('waitlist: the same contact again answers ok too', res = 'ok: ok', res);
  select count(*) into n from beta_waitlist;
  perform tests.check('waitlist: the same contact is kept once', n = 1, n::text);
  perform tests.check('waitlist: the source is kept', (select src from beta_waitlist) = 'fb', null);

  res := tests.run_as(null, $q$select beta_waitlist_join('Minh', 'minh@test.local', null, null, null, 'DROP TABLE x', true)$q$);
  perform tests.check('waitlist: a strange source is dropped, not refused', res = 'ok: ok', res);
  perform tests.check('waitlist: a strange source is not stored', (select src from beta_waitlist where name = 'Minh') is null, null);

  res := tests.run_as(null, $q$select beta_waitlist_join('Ba', 'ba@test.local', null, null, null, null, false)$q$);
  perform tests.check('waitlist: no consent is refused', res like 'error: %', res);
  res := tests.run_as(null, $q$select beta_waitlist_join('', 'x@test.local', null, null, null, null, true)$q$);
  perform tests.check('waitlist: an empty name is refused', res like 'error: %', res);
  res := tests.run_as(null, $q$select beta_waitlist_join('Bốn', 'ab', null, null, null, null, true)$q$);
  perform tests.check('waitlist: a too short contact is refused', res like 'error: %', res);
  res := tests.run_as(null, $q$select beta_waitlist_join('Năm', 'nam@test.local', null, 'giỏi nhất', null, null, true)$q$);
  perform tests.check('waitlist: an unknown level is refused', res like 'error: %', res);

  res := tests.run_as(null, 'select count(*)::text from beta_waitlist');
  perform tests.check('waitlist: signed out cannot read the list', res like 'error: %', res);
  res := tests.run_as(null, 'insert into beta_waitlist (name, contact, consent) values (''X'', ''xxx'', true)');
  perform tests.check('waitlist: signed out cannot write the table directly', res like 'error: %', res);
  res := tests.run_as('wl_other', 'select count(*)::text from beta_waitlist');
  perform tests.check('waitlist: another account sees nothing', res = 'ok: 0', res);
  res := tests.run_as('wl_admin', 'select count(*)::text from beta_waitlist');
  perform tests.check('waitlist: an admin reads the list', res = 'ok: 2', res);
  res := tests.run_as('wl_admin', $q$update beta_waitlist set status = 'da_moi' where name = 'Lan' returning 'ok'$q$);
  perform tests.check('waitlist: an admin can mark someone invited', res like 'ok: %', res);

  -- 200 an hour from everyone
  insert into beta_waitlist (name, contact, consent) select 'Bot', 'bot' || g || '@test.local', true from generate_series(1, 200) g;
  res := tests.run_as(null, $q$select beta_waitlist_join('Muộn', 'late@test.local', null, null, null, null, true)$q$);
  perform tests.check('waitlist: past the hourly cap it refuses', res like 'error: %', res);
end $$;
