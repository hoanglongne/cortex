-- Backup history (issue #298): every save keeps the backup it replaced, the latest 10 per user + app, and the apps
-- cannot read it.

do $$
declare
  res text;
  i int;
begin
  perform tests.person('kim');
  res := tests.run_as('kim', format($q$insert into app_backups (user_id, app_source, raw_data) values (%L, 'lexica', '{"savedAt":"s0"}') returning 'ok'$q$, tests.id('kim')));
  perform tests.check('history: the owner can save a backup', res like 'ok: %', res);
  for i in 1..12 loop
    res := tests.run_as('kim', format($q$update app_backups set raw_data = jsonb_build_object('savedAt', 's%s') where user_id = %L and app_source = 'lexica' returning 'ok'$q$, i, tests.id('kim')));
  end loop;
  perform tests.check('history: the owner can replace it', res like 'ok: %', res);
  perform tests.check('history: the latest 10 replaced backups are kept',
    (select count(*) from app_backup_history where user_id = tests.id('kim') and app_source = 'lexica') = 10, null);
  perform tests.check('history: the newest kept is the one just replaced',
    (select raw_data->>'savedAt' from app_backup_history where user_id = tests.id('kim') order by replaced_at desc, id desc limit 1) = 's11', null);
  perform tests.check('history: the oldest ones were dropped',
    not exists (select 1 from app_backup_history where user_id = tests.id('kim') and raw_data->>'savedAt' in ('s0', 's1')), null);
  update app_backups set updated_at = now() where user_id = tests.id('kim');
  perform tests.check('history: a save that does not change the data adds nothing',
    (select count(*) from app_backup_history where user_id = tests.id('kim')) = 10, null);
  res := tests.run_as('kim', 'select count(*)::text from app_backup_history');
  perform tests.check('history: the apps cannot read it', res like 'error: %' or res = 'ok: 0', res);
  res := tests.run_as(null, 'select count(*)::text from app_backup_history');
  perform tests.check('history: signed out cannot read it', res like 'error: %' or res = 'ok: 0', res);
end $$;
