-- Marketing dashboard (migration 0003, apps/dashboard): only admins in dash_admins may read or
-- change anything. dash_people holds real names and contacts, so this must stay closed.

do $$
declare
  t text;
  who text;
  res text;
begin
  perform tests.person('dash_admin');
  perform tests.person('dash_other');
  insert into dash_admins (user_id) values (tests.id('dash_admin')) on conflict do nothing;
  insert into dash_people (name, contact) values ('Người thử', 'zalo 0900');

  res := tests.run_as('dash_admin', 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is true for an admin', res = 'ok: true', res);
  res := tests.run_as('dash_other', 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is false for another account', res = 'ok: false', res);
  res := tests.run_as(null, 'select is_dash_admin()::text');
  perform tests.check('is_dash_admin is not callable signed out', res like 'error: %', res);

  foreach t in array array['dash_weekly', 'dash_tasks', 'dash_people', 'dash_posts', 'dash_decisions'] loop
    res := tests.run_as('dash_admin', format('select count(*)::text from %I', t));
    perform tests.check(t || ': admin can read', res like 'ok: %', res);

    res := tests.run_as('dash_other', format('select count(*)::text from %I', t));
    perform tests.check(t || ': another account sees nothing', res = 'ok: 0', res);

    res := tests.run_as(null, format('select count(*)::text from %I', t));
    perform tests.check(t || ': signed out cannot read', res like 'error: %', res);
  end loop;

  -- Writes
  res := tests.attempt('dash_other', $q$insert into dash_people (name) values ('x') returning id::text$q$);
  perform tests.check('dash_people: another account cannot insert', res like 'error: %', res);
  res := tests.attempt('dash_other', $q$update dash_people set name = 'hacked' returning id::text$q$);
  perform tests.check('dash_people: another account cannot update', res = 'ok: null', res);
  res := tests.attempt('dash_other', $q$delete from dash_people returning id::text$q$);
  perform tests.check('dash_people: another account cannot delete', res = 'ok: null', res);
  res := tests.attempt('dash_admin', $q$insert into dash_tasks (week_start, title) values ('2026-11-30', 'x') returning title$q$);
  perform tests.check('dash_tasks: admin can insert', res = 'ok: x', res);
  res := tests.attempt('dash_admin', $q$insert into dash_tasks (week_start, title) values ('2026-12-02', 'x') returning title$q$);
  perform tests.check('dash_tasks: week_start must be a Monday', res like 'error: %', res);

  -- Nobody can make themselves an admin
  res := tests.attempt('dash_other', format($q$insert into dash_admins (user_id) values (%L) returning user_id::text$q$, tests.id('dash_other')));
  perform tests.check('dash_admins: cannot add yourself', res like 'error: %', res);
  res := tests.run_as('dash_other', 'select count(*)::text from dash_admins');
  perform tests.check('dash_admins: another account sees no admins', res = 'ok: 0', res);
end $$;

-- Migration 0004: the decision log and the phase-1 calendar are seeded once, and groups are checked
do $$
declare
  res text;
begin
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_decisions where status = 'da_chot' and grp <> 'khac' and source is not null$q$);
  perform tests.check('dash_decisions: decided items are seeded with group and source', res = 'ok: 17', res);
  res := tests.run_as('dash_admin', $q$select count(*)::text from dash_decisions where title = 'Nền tảng nội dung' and status = 'da_chot'$q$);
  perform tests.check('dash_decisions: the content platform is marked decided', res = 'ok: 1', res);
  res := tests.run_as('dash_admin', $q$select count(distinct week_start)::text from dash_tasks where week_start between '2026-12-07' and '2027-01-11'$q$);
  perform tests.check('dash_tasks: phase-1 calendar has six more weeks', res = 'ok: 6', res);
  res := tests.attempt('dash_admin', $q$insert into dash_decisions (title, grp) values ('x', 'linh_tinh') returning id::text$q$);
  perform tests.check('dash_decisions: unknown group is refused', res like 'error: %', res);
end $$;
