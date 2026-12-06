-- 0017: Buddy 6/7 (issue #283). "Kế hoạch nếu… thì…": I name when I will study ("sau bữa tối, 20:30") and may
-- name one buddy as my watcher. If I skip two full days in a row, the watcher is told and can send me one
-- friendly nudge a day. I can mute nudges any time. Real buddies only (never an anonymous one: activity days are
-- private to people who chose each other). Idempotent: safe to re-run.

create table if not exists lexica_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  cue text not null check (cue in ('wake', 'lunch', 'commute', 'dinner', 'bed')),
  at_time text not null check (at_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  watcher uuid references auth.users(id) on delete set null,
  nudges_muted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists lexica_plans_watcher_idx on lexica_plans (watcher) where watcher is not null;

create table if not exists lexica_nudges (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  returned_at timestamptz,
  unique (from_user, to_user, day),
  check (from_user <> to_user)
);
create index if not exists lexica_nudges_to_idx on lexica_nudges (to_user, day desc);
alter table lexica_plans enable row level security;
alter table lexica_nudges enable row level security;
revoke all on lexica_plans, lexica_nudges from anon, authenticated;

-- Full days skipped before today (Vietnam time): today minus the last active day minus one; null if never active.
create or replace function public.lexica_missed_days(p_user uuid)
returns int language sql stable security definer set search_path = public as $$
  select case when max(date) is null then null
    else greatest(0, (now() at time zone 'Asia/Ho_Chi_Minh')::date - max(date) - 1) end
  from daily_activity where user_id = p_user and (goal_met or words_swiped > 0);
$$;
revoke all on function public.lexica_missed_days(uuid) from public, anon, authenticated;

create or replace function public.plan_set(p_cue text, p_time text, p_watcher uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_watcher is not null and not lexica_duel_is_buddy(me, p_watcher) then raise exception 'not buddies'; end if;
  if p_cue not in ('wake', 'lunch', 'commute', 'dinner', 'bed') or p_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'bad plan'; end if;
  insert into lexica_plans (user_id, cue, at_time, watcher) values (me, p_cue, p_time, p_watcher)
  on conflict (user_id) do update set cue = excluded.cue, at_time = excluded.at_time, watcher = excluded.watcher, updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.plan_clear()
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from lexica_plans where user_id = auth.uid();
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.plan_mute(p_muted boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update lexica_plans set nudges_muted = coalesce(p_muted, false) where user_id = auth.uid();
  if not found then raise exception 'no plan'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- My plan, and the nudge I got today (if I did not mute). Also notes when a nudge was followed by activity.
create or replace function public.plan_get()
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  p lexica_plans;
  returned int;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into p from lexica_plans where user_id = me;
  with r as (
    update lexica_nudges n set returned_at = now()
    where n.to_user = me and n.returned_at is null and n.day >= today - 1
      and exists (select 1 from daily_activity a where a.user_id = me and a.date >= n.day and (a.goal_met or a.words_swiped > 0))
    returning 1
  ) select count(*) into returned from r;
  return jsonb_build_object(
    'plan', case when p.user_id is null then null else jsonb_build_object('cue', p.cue, 'at_time', p.at_time, 'watcher', p.watcher, 'watcher_name', case when p.watcher is null then null else lexica_name(p.watcher) end, 'muted', p.nudges_muted) end,
    'nudge', case when p.nudges_muted then null else (
      select jsonb_build_object('from_name', lexica_name(n.from_user), 'day', n.day)
      from lexica_nudges n where n.to_user = me and n.day >= today - 1 order by n.day desc limit 1) end,
    'returned', returned
  );
end;
$$;

-- People who named me their watcher: their plan, and whether they have skipped 2+ days (so I may nudge).
create or replace function public.plan_watch()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id', p.user_id,
    'name', lexica_name(p.user_id),
    'cue', p.cue,
    'at_time', p.at_time,
    'missed', lexica_missed_days(p.user_id),
    'muted', p.nudges_muted,
    'nudged_today', exists (select 1 from lexica_nudges n where n.from_user = auth.uid() and n.to_user = p.user_id and n.day = (now() at time zone 'Asia/Ho_Chi_Minh')::date)
  ) order by p.created_at), '[]'::jsonb)
  from lexica_plans p
  where p.watcher = auth.uid() and lexica_duel_is_buddy(auth.uid(), p.user_id)
    and p.created_at < now() - interval '2 days'
    and coalesce(lexica_missed_days(p.user_id), 0) >= 2;
$$;

create or replace function public.plan_nudge(p_user uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if me is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from lexica_plans p where p.user_id = p_user and p.watcher = me) or not lexica_duel_is_buddy(me, p_user) then raise exception 'not watching'; end if;
  if coalesce(lexica_missed_days(p_user), 0) < 2 then raise exception 'not missed'; end if;
  if exists (select 1 from lexica_plans p where p.user_id = p_user and p.nudges_muted) then raise exception 'nudges muted'; end if;
  insert into lexica_nudges (from_user, to_user, day) values (me, p_user, today);
  return jsonb_build_object('ok', true);
exception when unique_violation then
  raise exception 'nudged today';
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['plan_set(text, text, uuid)', 'plan_clear()', 'plan_mute(boolean)', 'plan_get()', 'plan_watch()', 'plan_nudge(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
