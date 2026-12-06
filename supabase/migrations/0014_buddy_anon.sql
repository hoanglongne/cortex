-- 0014: Buddy 3/7 (issue #280). "Bạn học ẩn danh": for a learner with no buddy, pair them with a stranger of a
-- similar level. Each sees only a random alias ("Rùa Chăm 42"), never a name, email or id: the other side is
-- addressed by a handle that exists only for this pair (a real id would let anyone signed in read the nickname
-- from public_profiles). No chat: the pair can quiz each other (0012), race (0013) and, later, explain a word.
-- Opt-in, can be left at any time, a report ends the pair and blocks both ways, a pair idle for 7 days dissolves
-- and both go back to waiting. Idempotent: safe to re-run.

create table if not exists lexica_anon_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  level int not null check (level between 1 and 6),
  joined_at timestamptz not null default now()
);
create table if not exists lexica_anon_pairs (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  alias_a text not null,
  alias_b text not null,
  -- how the OTHER side addresses a / b
  handle_a uuid not null default gen_random_uuid(),
  handle_b uuid not null default gen_random_uuid(),
  level_a int not null,
  level_b int not null,
  created_at timestamptz not null default now(),
  last_action_at timestamptz,
  ended_at timestamptz,
  ended_by uuid,
  end_reason text,
  check (a <> b)
);
create unique index if not exists lexica_anon_pairs_active_a on lexica_anon_pairs (a) where ended_at is null;
create unique index if not exists lexica_anon_pairs_active_b on lexica_anon_pairs (b) where ended_at is null;
create index if not exists lexica_anon_pairs_a_idx on lexica_anon_pairs (a, created_at desc);
create index if not exists lexica_anon_pairs_b_idx on lexica_anon_pairs (b, created_at desc);
create unique index if not exists lexica_anon_pairs_handle_a on lexica_anon_pairs (handle_a);
create unique index if not exists lexica_anon_pairs_handle_b on lexica_anon_pairs (handle_b);
create table if not exists lexica_anon_blocks (
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);
create table if not exists lexica_anon_reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references auth.users(id) on delete cascade,
  reported uuid not null references auth.users(id) on delete cascade,
  pair_id uuid,
  reason text not null default '',
  created_at timestamptz not null default now()
);
alter table lexica_anon_queue enable row level security;
alter table lexica_anon_pairs enable row level security;
alter table lexica_anon_blocks enable row level security;
alter table lexica_anon_reports enable row level security;
revoke all on lexica_anon_queue, lexica_anon_pairs, lexica_anon_blocks, lexica_anon_reports from anon, authenticated;

-- ── who can play with whom, names and handles (replacing the buddies-only versions of 0012) ────────────────

create or replace function public.lexica_can_play(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a is not null and b is not null and a <> b and (
    lexica_duel_is_buddy(a, b)
    or exists (select 1 from lexica_anon_pairs p where p.ended_at is null and ((p.a = lexica_can_play.a and p.b = lexica_can_play.b) or (p.a = lexica_can_play.b and p.b = lexica_can_play.a)))
  );
$$;

-- A handle the client holds for my current anonymous buddy -> their real id. Anything else comes back unchanged.
create or replace function public.lexica_resolve(p_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when p.a = auth.uid() then p.b else p.a end from lexica_anon_pairs p
    where p.ended_at is null and ((p.a = auth.uid() and p.handle_b = p_id) or (p.b = auth.uid() and p.handle_a = p_id))
  ), p_id);
$$;

-- What the client may hold for another person: their id if we are buddies, else the handle of our latest anonymous pair.
create or replace function public.lexica_handle(p_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case when lexica_duel_is_buddy(auth.uid(), p_id) then p_id else coalesce((
    select case when p.a = auth.uid() then p.handle_b else p.handle_a end from lexica_anon_pairs p
    where (p.a = auth.uid() and p.b = p_id) or (p.b = auth.uid() and p.a = p_id)
    order by p.created_at desc limit 1
  ), p_id) end;
$$;

-- The name to show: a buddy's nickname, an anonymous buddy's alias (kept after the pair ended), else the nickname.
create or replace function public.lexica_name(p_other uuid)
returns text language sql stable security definer set search_path = public as $$
  select case when lexica_duel_is_buddy(auth.uid(), p_other) then coalesce((select nickname from profiles p where p.id = p_other), 'Bạn học') else coalesce((
    select case when p.a = auth.uid() then p.alias_b else p.alias_a end from lexica_anon_pairs p
    where (p.a = auth.uid() and p.b = p_other) or (p.b = auth.uid() and p.a = p_other)
    order by p.created_at desc limit 1
  ), (select nickname from profiles p where p.id = p_other), 'Bạn học') end;
$$;

-- Duels (migration_duels.sql) learn the same rules: an anonymous buddy can be challenged, names are aliases, and
-- the id handed back is the handle. Rewritten from the live definitions so nothing else in them can drift.
do $$
declare
  f text;
  def text;
  new_def text;
begin
  foreach f in array array['duel_create(uuid, jsonb)', 'duel_inbox()', 'duel_take(uuid)', 'duel_result(uuid)'] loop
    def := pg_get_functiondef(f::regprocedure);
    new_def := regexp_replace(def, '\(select nickname from profiles p where p\.id = ([^\n]*?)\)(,?)\n', E'lexica_name(\\1)\\2\n', 'g');
    new_def := replace(new_def, 'if not lexica_duel_is_buddy(me, p_opponent) then', E'p_opponent := lexica_resolve(p_opponent);\n  if not lexica_can_play(me, p_opponent) then');
    new_def := replace(new_def, '''with_id'', case when d.challenger = auth.uid() then d.opponent else d.challenger end,',
                               '''with_id'', lexica_handle(case when d.challenger = auth.uid() then d.opponent else d.challenger end),');
    if new_def <> def then execute new_def; end if;
    new_def := pg_get_functiondef(f::regprocedure);
    if new_def like '%select nickname from profiles%' then raise exception '0014: % still reads nicknames directly', f; end if;
    if f = 'duel_create(uuid, jsonb)' and new_def not like '%lexica_can_play%' then raise exception '0014: duel_create was not updated'; end if;
    if f = 'duel_inbox()' and new_def not like '%lexica_handle%' then raise exception '0014: duel_inbox was not updated'; end if;
  end loop;
end $$;

-- ── the pair's life ────────────────────────────────────────────────────────────────────────────────────

create or replace function public.lexica_anon_touch(p_x uuid, p_y uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  update lexica_anon_pairs p set last_action_at = now()
  where p.ended_at is null and ((p.a = p_x and p.b = p_y) or (p.a = p_y and p.b = p_x));
end;
$$;

create or replace function public.lexica_anon_touch_races()
returns trigger language plpgsql volatile security definer set search_path = public as $$
begin
  perform lexica_anon_touch(new.sender, new.receiver);
  return new;
end;
$$;
create or replace function public.lexica_anon_touch_duels()
returns trigger language plpgsql volatile security definer set search_path = public as $$
begin
  perform lexica_anon_touch(new.challenger, new.opponent);
  return new;
end;
$$;
create or replace function public.lexica_anon_touch_duel_finishes()
returns trigger language plpgsql volatile security definer set search_path = public as $$
begin
  perform lexica_anon_touch(d.challenger, d.opponent) from lexica_duels d where d.id = new.duel_id;
  return new;
end;
$$;
drop trigger if exists lexica_anon_touch_races on lexica_races;
create trigger lexica_anon_touch_races after insert or update on lexica_races for each row execute function public.lexica_anon_touch_races();
drop trigger if exists lexica_anon_touch_duels on lexica_duels;
create trigger lexica_anon_touch_duels after insert on lexica_duels for each row execute function public.lexica_anon_touch_duels();
drop trigger if exists lexica_anon_touch_duel_finishes on lexica_duel_finishes;
create trigger lexica_anon_touch_duel_finishes after insert on lexica_duel_finishes for each row execute function public.lexica_anon_touch_duel_finishes();

-- Ends a pair; `requeue` says who goes back to waiting.
create or replace function public.lexica_anon_end(p_pair uuid, p_by uuid, p_reason text, p_requeue_a boolean, p_requeue_b boolean)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  p lexica_anon_pairs;
begin
  update lexica_anon_pairs set ended_at = now(), ended_by = p_by, end_reason = p_reason where id = p_pair and ended_at is null returning * into p;
  if p.id is null then return; end if;
  if p_requeue_a then insert into lexica_anon_queue (user_id, level) values (p.a, p.level_a) on conflict (user_id) do nothing; end if;
  if p_requeue_b then insert into lexica_anon_queue (user_id, level) values (p.b, p.level_b) on conflict (user_id) do nothing; end if;
end;
$$;

-- Pairs `u` (waiting) with the longest-waiting person of a similar level: within one level, not blocked either way,
-- not paired with them in the last 30 days, not already buddies, neither paired 5 times today.
create or replace function public.lexica_anon_match(u uuid)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  me lexica_anon_queue;
  c lexica_anon_queue;
  adjectives text[] := array['Chăm', 'Nhanh', 'Vui', 'Tò mò', 'Gan', 'Bình tĩnh', 'Lém', 'Kiên trì', 'Tinh', 'Mơ mộng'];
  animals text[] := array['Cú Mèo', 'Rùa', 'Sóc', 'Cáo', 'Hải Ly', 'Gấu', 'Rái Cá', 'Nai', 'Chim Cánh Cụt', 'Thỏ'];
  alias_c text;
  alias_u text;
begin
  perform pg_advisory_xact_lock(7280001);
  select * into me from lexica_anon_queue where user_id = u;
  if me.user_id is null then return; end if;
  if exists (select 1 from lexica_anon_pairs p where p.ended_at is null and u in (p.a, p.b)) then return; end if;
  select q.* into c from lexica_anon_queue q
  where q.user_id <> u and abs(q.level - me.level) <= 1
    and not exists (select 1 from lexica_anon_pairs p where p.ended_at is null and q.user_id in (p.a, p.b))
    and not exists (select 1 from lexica_anon_blocks b where (b.blocker = u and b.blocked = q.user_id) or (b.blocker = q.user_id and b.blocked = u))
    and not exists (select 1 from lexica_anon_pairs p where ((p.a = u and p.b = q.user_id) or (p.a = q.user_id and p.b = u)) and p.created_at > now() - interval '30 days')
    and not lexica_duel_is_buddy(u, q.user_id)
    and (select count(*) from lexica_anon_pairs p where q.user_id in (p.a, p.b) and p.created_at > now() - interval '24 hours') < 5
  order by abs(q.level - me.level), q.joined_at
  limit 1;
  if c.user_id is null then return; end if;
  alias_c := animals[1 + floor(random() * cardinality(animals))::int] || ' ' || adjectives[1 + floor(random() * cardinality(adjectives))::int] || ' ' || (10 + floor(random() * 90))::int;
  loop
    alias_u := animals[1 + floor(random() * cardinality(animals))::int] || ' ' || adjectives[1 + floor(random() * cardinality(adjectives))::int] || ' ' || (10 + floor(random() * 90))::int;
    exit when alias_u <> alias_c;
  end loop;
  insert into lexica_anon_pairs (a, b, alias_a, alias_b, level_a, level_b) values (c.user_id, u, alias_c, alias_u, c.level, me.level);
  delete from lexica_anon_queue where user_id in (u, c.user_id);
end;
$$;

-- What the caller sees: off, waiting, or paired with an alias and a handle (never a real id or name).
create or replace function public.lexica_anon_view(u uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p lexica_anon_pairs;
  q lexica_anon_queue;
begin
  select * into p from lexica_anon_pairs where ended_at is null and u in (a, b);
  if p.id is not null then
    return jsonb_build_object('state', 'paired', 'level', case when p.a = u then p.level_a else p.level_b end,
      'pair', jsonb_build_object('id', p.id, 'partner', case when p.a = u then p.handle_b else p.handle_a end,
        'alias', case when p.a = u then p.alias_b else p.alias_a end, 'my_alias', case when p.a = u then p.alias_a else p.alias_b end,
        'since', p.created_at, 'last_action_at', p.last_action_at));
  end if;
  select * into q from lexica_anon_queue where user_id = u;
  if q.user_id is not null then return jsonb_build_object('state', 'waiting', 'level', q.level, 'since', q.joined_at); end if;
  return jsonb_build_object('state', 'off');
end;
$$;

-- The caller's state. Also dissolves an idle pair (7 days without a quiz, race or answer; both go back to waiting)
-- and tries to pair a waiting caller.
create or replace function public.anon_status()
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p lexica_anon_pairs;
begin
  if me is null then raise exception 'not signed in'; end if;
  for p in select * from lexica_anon_pairs x where x.ended_at is null and me in (x.a, x.b) and coalesce(x.last_action_at, x.created_at) < now() - interval '7 days' loop
    perform lexica_anon_end(p.id, null, 'idle', true, true);
  end loop;
  perform lexica_anon_match(me);
  return lexica_anon_view(me);
end;
$$;

create or replace function public.anon_join(p_level int)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if exists (select 1 from lexica_anon_pairs p where p.ended_at is null and me in (p.a, p.b)) then raise exception 'already paired'; end if;
  if (select count(*) from lexica_anon_pairs p where me in (p.a, p.b) and p.created_at > now() - interval '24 hours') >= 5 then raise exception 'too many pairs'; end if;
  insert into lexica_anon_queue (user_id, level) values (me, least(greatest(coalesce(p_level, 3), 1), 6))
  on conflict (user_id) do update set level = excluded.level;
  perform lexica_anon_match(me);
  return lexica_anon_view(me);
end;
$$;

-- Stops: leaves the queue, or ends the pair (the other person goes back to waiting).
create or replace function public.anon_leave()
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p lexica_anon_pairs;
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from lexica_anon_queue where user_id = me;
  select * into p from lexica_anon_pairs x where x.ended_at is null and me in (x.a, x.b);
  if p.id is not null then perform lexica_anon_end(p.id, me, 'left', p.b = me, p.a = me); end if;
  return lexica_anon_view(me);
end;
$$;

-- Reports the current buddy: ends the pair, blocks both ways, and the reported person is not put back to waiting.
create or replace function public.anon_report(p_reason text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p lexica_anon_pairs;
  other uuid;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into p from lexica_anon_pairs x where x.ended_at is null and me in (x.a, x.b);
  if p.id is null then raise exception 'no pair'; end if;
  other := case when p.a = me then p.b else p.a end;
  insert into lexica_anon_reports (reporter, reported, pair_id, reason) values (me, other, p.id, left(btrim(coalesce(p_reason, '')), 200));
  insert into lexica_anon_blocks (blocker, blocked) values (me, other) on conflict do nothing;
  insert into lexica_anon_blocks (blocker, blocked) values (other, me) on conflict do nothing;
  perform lexica_anon_end(p.id, me, 'reported', false, false);
  return lexica_anon_view(me);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['anon_status()', 'anon_join(int)', 'anon_leave()', 'anon_report(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array[
    'lexica_anon_touch(uuid, uuid)', 'lexica_anon_touch_races()', 'lexica_anon_touch_duels()', 'lexica_anon_touch_duel_finishes()',
    'lexica_anon_end(uuid, uuid, text, boolean, boolean)', 'lexica_anon_match(uuid)', 'lexica_anon_view(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
