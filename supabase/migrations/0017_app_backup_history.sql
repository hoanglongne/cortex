-- 0017: The last backups of each app, kept on the server (issue #298). app_backups holds one row per user + app and
-- each save replaces it; when two devices overwrote each other there was nothing to go back to. Now every save keeps
-- the backup it replaced in app_backup_history (the latest 10 per user + app), so progress lost to a sync bug can
-- be restored by hand. Not readable by the apps: a support tool, read with the service role.
-- Idempotent: safe to re-run.

create table if not exists app_backup_history (
  id bigserial primary key,
  user_id uuid not null,
  app_source text not null,
  raw_data jsonb not null,
  saved_at timestamptz,
  replaced_at timestamptz not null default now()
);
create index if not exists app_backup_history_user on app_backup_history (user_id, app_source, replaced_at desc);
alter table app_backup_history enable row level security;
revoke all on app_backup_history from anon, authenticated;

create or replace function public.app_backups_keep_history()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.raw_data is distinct from new.raw_data then
    insert into app_backup_history (user_id, app_source, raw_data, saved_at) values (old.user_id, old.app_source, old.raw_data, old.updated_at);
    delete from app_backup_history h
    where h.user_id = old.user_id and h.app_source = old.app_source
      and h.id not in (
        select id from app_backup_history
        where user_id = old.user_id and app_source = old.app_source
        order by replaced_at desc, id desc limit 10
      );
  end if;
  return new;
end;
$$;
revoke all on function public.app_backups_keep_history() from public, anon, authenticated;

drop trigger if exists app_backups_keep_history on app_backups;
create trigger app_backups_keep_history before update on app_backups
  for each row execute function public.app_backups_keep_history();
