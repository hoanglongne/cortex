-- 0016: Chợ Đêm shared daily night (issue #220, P2). Everyone plays the same night each day (the same events,
-- customers' dice and offers; the words are their own). The first result of the day is kept, and a learner sees
-- theirs beside their study buddies' (buddies and a current anonymous buddy, named as elsewhere: lexica_name).
-- Only a score and how many sessions were reached; no words. Idempotent: safe to re-run.

create table if not exists lexica_market_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  score int not null check (score between 0 and 100000),
  sessions int not null check (sessions between 0 and 4),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists lexica_market_daily_day on lexica_market_daily (day);
alter table lexica_market_daily enable row level security;
revoke all on lexica_market_daily from anon, authenticated;

-- The first result of a day counts; later ones are ignored. The day is the learner's local date, so it may be a
-- day either side of the server's.
create or replace function public.market_daily_submit(p_day date, p_score int, p_sessions int)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n int;
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_day is null or p_day not between current_date - 1 and current_date + 1 then raise exception 'bad day'; end if;
  if p_score is null or p_score not between 0 and 100000 or p_sessions is null or p_sessions not between 0 and 4 then raise exception 'bad score'; end if;
  insert into lexica_market_daily (user_id, day, score, sessions) values (me, p_day, p_score, p_sessions)
  on conflict (user_id, day) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'counted', n = 1);
end;
$$;

-- My result and my buddies' for a day, best first. Only after I have played it myself.
create or replace function public.market_daily_board(p_day date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from lexica_market_daily where user_id = me and day = p_day) then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', case when m.user_id = me then null else lexica_handle(m.user_id) end,
      'name', case when m.user_id = me then 'Bạn' else lexica_name(m.user_id) end,
      'score', m.score, 'sessions', m.sessions, 'me', m.user_id = me
    ) order by m.score desc, m.created_at)
    from (
      select * from lexica_market_daily d
      where d.day = p_day and (d.user_id = me or lexica_can_play(me, d.user_id))
      order by d.score desc, d.created_at
      limit 50
    ) m
  ), '[]'::jsonb);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['market_daily_submit(date, integer, integer)', 'market_daily_board(date)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
