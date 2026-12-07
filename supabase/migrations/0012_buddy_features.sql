-- 0012: Buddy features (issues #278-#284): quiz on due words, race, anonymous study pairs, explanations,
-- mnemonics, if-then plans, rated sentences. Merged from the seven files written one per issue; each part is
-- idempotent, so the whole file is safe to re-run.

-- ════ #278 · 0012_buddy_due ════
-- 0012: Buddy 1/7 (issue #278). "Đố đúng lúc sắp quên": each learner publishes the card ids that are due
-- for review in the next 2 days, so a buddy who sets a quiz can pick those words (retrieval practice, right
-- before they are forgotten). Only ids, no dates or scores. Hidden with the same switch as "Hôm nay bạn học gì".
-- Idempotent: safe to re-run.

create table if not exists lexica_buddy_due (
  user_id uuid primary key references auth.users(id) on delete cascade,
  words jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table lexica_buddy_due enable row level security;
revoke all on lexica_buddy_due from anon, authenticated;

-- Who may play with whom (quiz, race, explanation), and how a person is named and addressed. Buddies today;
-- migration 0014 redefines these four so an anonymous study buddy works too (alias instead of name, an opaque
-- handle instead of the real id, which anyone signed in could look up in public_profiles).
create or replace function public.lexica_can_play(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a is not null and b is not null and a <> b and lexica_duel_is_buddy(a, b);
$$;
-- A person as the client names them (a real id, or an anonymous buddy's handle) -> the real id.
create or replace function public.lexica_resolve(p_id uuid)
returns uuid language sql stable security definer set search_path = public as $$ select p_id $$;
-- The id the client may see for another person.
create or replace function public.lexica_handle(p_id uuid)
returns uuid language sql stable security definer set search_path = public as $$ select p_id $$;
-- The name to show for another person.
create or replace function public.lexica_name(p_other uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select nickname from profiles p where p.id = p_other), 'Bạn học');
$$;

create or replace function public.buddy_due_set(p_words jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p_words) <> 'array' or jsonb_array_length(p_words) > 30 then raise exception 'bad words'; end if;
  if exists (select 1 from jsonb_array_elements(p_words) w where jsonb_typeof(w) <> 'string' or length(w #>> '{}') not between 1 and 80) then raise exception 'bad words'; end if;
  insert into lexica_buddy_due (user_id, words) values (me, p_words)
  on conflict (user_id) do update set words = excluded.words, updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

-- The card ids my buddy has due soon: empty when we are not buddies, they hide it, or the list is older than 3 days.
create or replace function public.buddy_due_get(p_buddy uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  p_buddy := lexica_resolve(p_buddy);
  if not lexica_can_play(auth.uid(), p_buddy) then raise exception 'not buddies'; end if;
  return coalesce((
    select d.words from lexica_buddy_due d
    where d.user_id = p_buddy and d.updated_at > now() - interval '3 days'
      and not coalesce((select hide_words from lexica_buddy_prefs q where q.user_id = p_buddy), false)
  ), '[]'::jsonb);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['buddy_due_set(jsonb)', 'buddy_due_get(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['lexica_can_play(uuid, uuid)', 'lexica_resolve(uuid)', 'lexica_handle(uuid)', 'lexica_name(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

-- ════ #279 · 0013_buddy_race ════
-- 0013: Buddy 2/7 (issue #279). "Đua bản ghi": a learner sends one of their review sessions (the 5-10 questions
-- they were asked and when they answered each) to a buddy. The buddy plays the same questions in their own time,
-- watching the sender's progress run alongside, and the server counts both. The answers stay on the server until
-- the receiver finishes. Idempotent: safe to re-run.

create table if not exists lexica_races (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references auth.users(id) on delete cascade,
  receiver uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '72 hours',
  questions jsonb not null,
  -- [[ms since the start, 1 right / 0 wrong], ...], one per question, in the order they were answered
  sender_timeline jsonb not null,
  sender_correct int not null,
  sender_ms int not null,
  finished_at timestamptz,
  receiver_timeline jsonb,
  receiver_correct int,
  receiver_ms int,
  check (sender <> receiver)
);
create index if not exists lexica_races_receiver_idx on lexica_races (receiver, created_at desc);
create index if not exists lexica_races_sender_idx on lexica_races (sender, created_at desc);
alter table lexica_races enable row level security;
revoke all on lexica_races from anon, authenticated;

create or replace function public.lexica_race_state(r lexica_races)
returns text language sql stable as $$
  select case when r.finished_at is not null then 'done' when r.expires_at < now() then 'expired' else 'open' end;
$$;

-- The race, for one of its two players.
create or replace function public.lexica_race_of(p_race uuid)
returns lexica_races language plpgsql stable security definer set search_path = public as $$
declare
  r lexica_races;
begin
  select * into r from lexica_races where id = p_race;
  if r.id is null or auth.uid() is null or auth.uid() not in (r.sender, r.receiver) then raise exception 'no such race'; end if;
  return r;
end;
$$;

create or replace function public.race_send(p_to uuid, p_questions jsonb, p_timeline jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  qs jsonb;
  n int;
  rid uuid;
  last_ms int;
begin
  if me is null then raise exception 'not signed in'; end if;
  p_to := lexica_resolve(p_to);
  if not lexica_can_play(me, p_to) then raise exception 'not buddies'; end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 5 and 10 then raise exception 'bad questions'; end if;
  qs := cortex_arena_clean_questions(p_questions);
  n := jsonb_array_length(qs);
  if jsonb_typeof(p_timeline) <> 'array' or jsonb_array_length(p_timeline) <> n then raise exception 'bad timeline'; end if;
  -- each entry is [ms, 0|1], times never go back and stay within 30 minutes
  if exists (
    select 1 from jsonb_array_elements(p_timeline) with ordinality t(e, o)
    where jsonb_typeof(e) <> 'array' or jsonb_array_length(e) <> 2 or jsonb_typeof(e->0) <> 'number' or (e->>1) not in ('0', '1')
       or (e->>0)::numeric not between 0 and 1800000
       or (o > 1 and (e->>0)::numeric < (p_timeline->((o - 2)::int)->>0)::numeric)
  ) then raise exception 'bad timeline'; end if;
  if (select count(*) from lexica_races r where r.sender = me and r.created_at > now() - interval '24 hours') >= 5 then raise exception 'too many races'; end if;
  if (select count(*) from lexica_races r where r.sender = me and r.receiver = p_to and r.finished_at is null and r.expires_at > now()) >= 3 then raise exception 'too many open races'; end if;
  last_ms := (p_timeline->(n - 1)->>0)::int;
  insert into lexica_races (sender, receiver, questions, sender_timeline, sender_correct, sender_ms)
  values (me, p_to, qs, p_timeline, (select count(*) from jsonb_array_elements(p_timeline) e where e->>1 = '1'), last_ms)
  returning id into rid;
  return jsonb_build_object('id', rid);
end;
$$;

-- My races of the last 14 days: sent and received, with the other's name and where each stands.
create or replace function public.race_inbox()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(row order by (row->>'created_at') desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', r.id, 'created_at', r.created_at, 'expires_at', r.expires_at,
      'mine', r.sender = auth.uid(),
      'with_id', lexica_handle(case when r.sender = auth.uid() then r.receiver else r.sender end),
      'with_name', lexica_name(case when r.sender = auth.uid() then r.receiver else r.sender end),
      'state', lexica_race_state(r),
      'total', jsonb_array_length(r.questions),
      'sender_correct', r.sender_correct,
      -- the receiver's score is shown to the sender only when it is done
      'receiver_correct', r.receiver_correct
    ) as row
    from lexica_races r
    where auth.uid() in (r.sender, r.receiver) and r.created_at > now() - interval '14 days'
  ) x;
$$;

-- The receiver opens the race: the questions without answers, and the sender's timeline to run alongside.
create or replace function public.race_take(p_race uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r lexica_races := lexica_race_of(p_race);
begin
  if r.receiver <> auth.uid() then raise exception 'not the receiver'; end if;
  if r.finished_at is not null then raise exception 'already finished'; end if;
  if r.expires_at < now() then raise exception 'race expired'; end if;
  return jsonb_build_object(
    'id', r.id, 'expires_at', r.expires_at, 'with_name', lexica_name(r.sender),
    'timeline', r.sender_timeline,
    'questions', (select jsonb_agg(q - 'answer' order by o) from jsonb_array_elements(r.questions) with ordinality t(q, o))
  );
end;
$$;

-- The receiver hands in: p_choices is [[choice, ms for that question], ...]; a missing or bad choice is wrong.
create or replace function public.race_finish(p_race uuid, p_choices jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  r lexica_races := lexica_race_of(p_race);
  n int := jsonb_array_length(r.questions);
  tl jsonb := '[]'::jsonb;
  total int := 0;
  ok int := 0;
  i int;
  c jsonb;
  ms int;
  right_ boolean;
begin
  if r.receiver <> auth.uid() then raise exception 'not the receiver'; end if;
  if r.finished_at is not null then raise exception 'already finished'; end if;
  if r.expires_at < now() then raise exception 'race expired'; end if;
  if jsonb_typeof(p_choices) <> 'array' or jsonb_array_length(p_choices) > n then raise exception 'bad answers'; end if;
  for i in 0 .. n - 1 loop
    c := p_choices->i;
    ms := 0;
    right_ := false;
    if c is not null and jsonb_typeof(c) = 'array' and jsonb_array_length(c) = 2 and jsonb_typeof(c->0) = 'number' and jsonb_typeof(c->1) = 'number' then
      ms := least(greatest((c->>1)::numeric, 0), 120000)::int;
      right_ := (c->>0)::numeric = (r.questions->i->>'answer')::numeric;
    end if;
    total := total + ms;
    if right_ then ok := ok + 1; end if;
    tl := tl || jsonb_build_array(jsonb_build_array(total, case when right_ then 1 else 0 end));
  end loop;
  update lexica_races set finished_at = now(), receiver_timeline = tl, receiver_correct = ok, receiver_ms = total where id = p_race;
  return race_result(p_race);
end;
$$;

-- Result once the receiver finished (both players see it): both scores, both timelines, the right answers.
create or replace function public.race_result(p_race uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r lexica_races := lexica_race_of(p_race);
  me uuid := auth.uid();
  other uuid := case when r.sender = auth.uid() then r.receiver else r.sender end;
begin
  if r.finished_at is null then raise exception 'not finished'; end if;
  return jsonb_build_object(
    'id', r.id, 'with_name', lexica_name(other), 'sent_by_me', r.sender = me,
    'total', jsonb_array_length(r.questions),
    'sender', jsonb_build_object('correct', r.sender_correct, 'ms', r.sender_ms, 'timeline', r.sender_timeline),
    'receiver', jsonb_build_object('correct', r.receiver_correct, 'ms', r.receiver_ms, 'timeline', r.receiver_timeline),
    'winner', case when r.sender_correct > r.receiver_correct or (r.sender_correct = r.receiver_correct and r.sender_ms < r.receiver_ms) then 'sender'
                   when r.sender_correct < r.receiver_correct or (r.sender_correct = r.receiver_correct and r.sender_ms > r.receiver_ms) then 'receiver'
                   else 'tie' end,
    'questions', (select jsonb_agg(q order by o) from jsonb_array_elements(r.questions) with ordinality t(q, o))
  );
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['race_send(uuid, jsonb, jsonb)', 'race_inbox()', 'race_take(uuid)', 'race_finish(uuid, jsonb)', 'race_result(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['lexica_race_of(uuid)', 'lexica_race_state(lexica_races)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

-- ════ #280 · 0014_buddy_anon ════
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

-- ════ #281 · 0015_buddy_explain ════
-- 0015: Buddy 4/7 (issue #281). "Giải thích cho bạn": when a buddy keeps missing a word I already know, I can
-- write one short sentence that explains it (learning by teaching). They see it on the word's card at their next
-- review and say if it helped. Only words the buddy really keeps missing (their published hard list), one
-- explanation per word per week, filtered text, reportable. Idempotent: safe to re-run.

-- One text check for what people write to each other (explanations here; mnemonics and rated sentences later).
-- Returns null when fine, else why not: 'no links', 'bad words', 'too repetitive'.
create or replace function public.lexica_text_problem(p text)
returns text language sql immutable as $$
  select case
    when p ~* '(https?:|www\.|\.com|\.vn|\.net|\.org|@)' or p ~ '[0-9][0-9 .\-]{7,}[0-9]' then 'no links'
    when p ~* '(^|[^[:alpha:]])(đm|đ[ịi]t|đụ|lồn|cặc|cu|vcl|vl|dm|dcm|fuck\w*|shit\w*|bitch\w*|cunt|dick|nigg\w*|retard\w*)($|[^[:alpha:]])' then 'bad words'
    when p ~ '(.)\1{5,}' or p ~* '(\m\w+\M)( \1){3,}' then 'too repetitive'
    else null end;
$$;
revoke all on function public.lexica_text_problem(text) from public, anon, authenticated;

-- The words I keep missing, for a buddy who could explain them (ids only; hidden with the same switch as the rest).
alter table lexica_buddy_due add column if not exists hard jsonb not null default '[]'::jsonb;

create or replace function public.buddy_hard_set(p_words jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p_words) <> 'array' or jsonb_array_length(p_words) > 20 then raise exception 'bad words'; end if;
  if exists (select 1 from jsonb_array_elements(p_words) w where jsonb_typeof(w) <> 'string' or length(w #>> '{}') not between 1 and 80) then raise exception 'bad words'; end if;
  insert into lexica_buddy_due (user_id, hard) values (me, p_words)
  on conflict (user_id) do update set hard = excluded.hard;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.buddy_hard_get(p_buddy uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  p_buddy := lexica_resolve(p_buddy);
  if not lexica_can_play(auth.uid(), p_buddy) then raise exception 'not buddies'; end if;
  return coalesce((
    select d.hard from lexica_buddy_due d
    where d.user_id = p_buddy
      and not coalesce((select hide_words from lexica_buddy_prefs q where q.user_id = p_buddy), false)
  ), '[]'::jsonb);
end;
$$;

create table if not exists lexica_explains (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  body text not null,
  created_at timestamptz not null default now(),
  -- did it help? null until the receiver says
  helpful boolean,
  reported_at timestamptz,
  check (from_user <> to_user)
);
create index if not exists lexica_explains_to_idx on lexica_explains (to_user, created_at desc);
create index if not exists lexica_explains_from_idx on lexica_explains (from_user, created_at desc);
alter table lexica_explains enable row level security;
revoke all on lexica_explains from anon, authenticated;

drop trigger if exists lexica_anon_touch_explains on lexica_explains;
create or replace function public.lexica_anon_touch_explains()
returns trigger language plpgsql volatile security definer set search_path = public as $$
begin
  perform lexica_anon_touch(new.from_user, new.to_user);
  return new;
end;
$$;
create trigger lexica_anon_touch_explains after insert on lexica_explains for each row execute function public.lexica_anon_touch_explains();

create or replace function public.explain_send(p_to uuid, p_card text, p_text text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  t text := btrim(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g'));
  problem text;
  eid uuid;
begin
  if me is null then raise exception 'not signed in'; end if;
  p_to := lexica_resolve(p_to);
  if not lexica_can_play(me, p_to) then raise exception 'not buddies'; end if;
  if p_card is null or length(p_card) not between 1 and 80 then raise exception 'bad card'; end if;
  if char_length(t) not between 8 and 140 then raise exception 'explain length'; end if;
  problem := lexica_text_problem(t);
  if problem is not null then raise exception '%', problem; end if;
  -- only for a word the buddy really keeps missing
  if not coalesce((select d.hard ? p_card from lexica_buddy_due d where d.user_id = p_to), false) then raise exception 'not hard for them'; end if;
  if exists (select 1 from lexica_explains e where e.from_user = me and e.to_user = p_to and e.card_id = p_card and e.created_at > now() - interval '7 days') then raise exception 'explained already'; end if;
  if (select count(*) from lexica_explains e where e.from_user = me and e.created_at > now() - interval '24 hours') >= 5 then raise exception 'too many explains'; end if;
  -- three reports in a month and the sender is paused
  if (select count(*) from lexica_explains e where e.from_user = me and e.reported_at is not null and e.created_at > now() - interval '30 days') >= 3 then raise exception 'explain paused'; end if;
  insert into lexica_explains (from_user, to_user, card_id, body) values (me, p_to, p_card, t) returning id into eid;
  return jsonb_build_object('id', eid);
end;
$$;

-- Explanations sent to me in the last 30 days (not reported), and the ones I sent with how they landed.
create or replace function public.explain_inbox()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'received', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'from_name', lexica_name(e.from_user), 'card_id', e.card_id, 'body', e.body, 'created_at', e.created_at, 'helpful', e.helpful) order by e.created_at desc)
      from lexica_explains e where e.to_user = auth.uid() and e.reported_at is null and e.created_at > now() - interval '30 days'), '[]'::jsonb),
    'sent', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'to_name', lexica_name(e.to_user), 'card_id', e.card_id, 'created_at', e.created_at, 'helpful', e.helpful) order by e.created_at desc)
      from lexica_explains e where e.from_user = auth.uid() and e.created_at > now() - interval '14 days'), '[]'::jsonb)
  );
$$;

create or replace function public.explain_rate(p_id uuid, p_helpful boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update lexica_explains set helpful = p_helpful where id = p_id and to_user = auth.uid() and reported_at is null;
  if not found then raise exception 'no such explain'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.explain_report(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update lexica_explains set reported_at = now() where id = p_id and to_user = auth.uid();
  if not found then raise exception 'no such explain'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['buddy_hard_set(jsonb)', 'buddy_hard_get(uuid)', 'explain_send(uuid, text, text)', 'explain_inbox()', 'explain_rate(uuid, boolean)', 'explain_report(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  revoke all on function public.lexica_anon_touch_explains() from public, anon, authenticated;
end $$;

notify pgrst, 'reload schema';

-- ════ #282 · 0016_buddy_mnemonics ════
-- 0016: Buddy 5/7 (issue #282). "Mẹo nhớ của người học": a learner writes a short memory trick for a word; other
-- learners press "Giúp mình" when it helps; the most helpful ones show on the word's card. Authors are never
-- shown (no name leaves the server). One trick per person per word, filtered text, reportable: three different
-- people reporting a trick hides it. Idempotent: safe to re-run.

create table if not exists lexica_mnemonics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null check (length(card_id) between 1 and 80),
  body text not null check (char_length(body) between 6 and 120),
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  unique (user_id, card_id)
);
create index if not exists lexica_mnemonics_card_idx on lexica_mnemonics (card_id) where not hidden;

create table if not exists lexica_mnemonic_votes (
  mnemonic_id uuid not null references lexica_mnemonics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (mnemonic_id, user_id)
);

create table if not exists lexica_mnemonic_reports (
  mnemonic_id uuid not null references lexica_mnemonics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (mnemonic_id, user_id)
);

alter table lexica_mnemonics enable row level security;
alter table lexica_mnemonic_votes enable row level security;
alter table lexica_mnemonic_reports enable row level security;
revoke all on lexica_mnemonics, lexica_mnemonic_votes, lexica_mnemonic_reports from anon, authenticated;

-- Write (or replace) my trick for a word.
create or replace function public.mnemonic_add(p_card text, p_text text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  t text := btrim(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g'));
  problem text;
  mid uuid;
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_card is null or length(p_card) not between 1 and 80 then raise exception 'bad card'; end if;
  if char_length(t) not between 6 and 120 then raise exception 'mnemonic length'; end if;
  problem := lexica_text_problem(t);
  if problem is not null then raise exception '%', problem; end if;
  if (select count(*) from lexica_mnemonics m where m.user_id = me and m.hidden and m.created_at > now() - interval '30 days') >= 3 then raise exception 'mnemonic paused'; end if;
  if (select count(*) from lexica_mnemonics m where m.user_id = me and m.created_at > now() - interval '24 hours') >= 10 then raise exception 'too many mnemonics'; end if;
  -- a rewrite starts again: old votes and reports belonged to the old text
  delete from lexica_mnemonics where user_id = me and card_id = p_card;
  insert into lexica_mnemonics (user_id, card_id, body) values (me, p_card, t) returning id into mid;
  return jsonb_build_object('id', mid);
end;
$$;

-- The most helpful tricks for a word (up to 3), with whether I already said "helps" and whether one is mine.
create or replace function public.mnemonic_top(p_card text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'helpful')::int desc, r->>'created_at' desc), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', m.id,
      'body', m.body,
      'created_at', m.created_at,
      'helpful', (select count(*) from lexica_mnemonic_votes v where v.mnemonic_id = m.id),
      'voted', exists (select 1 from lexica_mnemonic_votes v where v.mnemonic_id = m.id and v.user_id = auth.uid()),
      'mine', m.user_id = auth.uid()
    ) as r
    from lexica_mnemonics m
    where m.card_id = p_card and not m.hidden and auth.uid() is not null
    order by (select count(*) from lexica_mnemonic_votes v where v.mnemonic_id = m.id) desc, m.created_at desc
    limit 3
  ) t;
$$;

create or replace function public.mnemonic_vote(p_id uuid, p_on boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from lexica_mnemonics m where m.id = p_id and not m.hidden and m.user_id <> me) then raise exception 'no such mnemonic'; end if;
  if p_on then
    insert into lexica_mnemonic_votes (mnemonic_id, user_id) values (p_id, me) on conflict do nothing;
  else
    delete from lexica_mnemonic_votes where mnemonic_id = p_id and user_id = me;
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.mnemonic_report(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from lexica_mnemonics m where m.id = p_id and m.user_id <> me) then raise exception 'no such mnemonic'; end if;
  insert into lexica_mnemonic_reports (mnemonic_id, user_id) values (p_id, me) on conflict do nothing;
  if (select count(*) from lexica_mnemonic_reports r where r.mnemonic_id = p_id) >= 3 then
    update lexica_mnemonics set hidden = true where id = p_id;
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.mnemonic_delete(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from lexica_mnemonics where id = p_id and user_id = auth.uid();
  if not found then raise exception 'no such mnemonic'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['mnemonic_add(text, text)', 'mnemonic_top(text)', 'mnemonic_vote(uuid, boolean)', 'mnemonic_report(uuid)', 'mnemonic_delete(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ════ #283 · 0017_buddy_plan ════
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

-- ════ #284 · 0018_buddy_ask_rating ════
-- 0018: Buddy 7/7 (issue #284). "Sửa câu có tiêu chí": the person who asked for a sentence rates the sentence they
-- got with up to three taps: right meaning ('meaning'), sounds natural ('natural'), has a grammar mistake
-- ('grammar'). The writer sees the verdict on their next visit. Idempotent: safe to re-run.

alter table lexica_asks add column if not exists rating text[];
alter table lexica_asks add column if not exists rated_at timestamptz;
alter table lexica_asks drop constraint if exists lexica_asks_rating_check;
alter table lexica_asks add constraint lexica_asks_rating_check check (rating is null or rating <@ array['meaning', 'natural', 'grammar']::text[]);

create or replace function public.ask_rate(p_ask uuid, p_flags text[])
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  flags text[];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  flags := coalesce((select array_agg(distinct f order by f) from unnest(coalesce(p_flags, '{}'::text[])) f), '{}'::text[]);
  if not (flags <@ array['meaning', 'natural', 'grammar']::text[]) then raise exception 'bad rating'; end if;
  update lexica_asks set rating = flags, rated_at = now()
  where id = p_ask and asker = auth.uid() and answered_at is not null and reported_at is null;
  if not found then raise exception 'no such ask'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- ask_inbox gains the rating on the answers I got, and "rated": my answers that were rated (last 30 days).
create or replace function public.ask_inbox()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'to_answer', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'from_name', (select nickname from profiles p where p.id = a.asker), 'card_id', a.card_id, 'created_at', a.created_at) order by a.created_at desc)
      from lexica_asks a where a.helper = auth.uid() and a.answered_at is null and a.created_at > now() - interval '30 days'), '[]'::jsonb),
    'answers', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'from_name', (select nickname from profiles p where p.id = a.helper), 'card_id', a.card_id,
        'answer', case when a.reported_at is null then a.answer else null end, 'answered_at', a.answered_at, 'rating', to_jsonb(a.rating)) order by a.answered_at desc)
      from lexica_asks a where a.asker = auth.uid() and a.answered_at is not null and a.reported_at is null and a.created_at > now() - interval '30 days'), '[]'::jsonb),
    'rated', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'from_name', (select nickname from profiles p where p.id = a.asker), 'card_id', a.card_id,
        'answer', a.answer, 'rating', to_jsonb(a.rating), 'rated_at', a.rated_at) order by a.rated_at desc)
      from lexica_asks a where a.helper = auth.uid() and a.rating is not null and a.reported_at is null and a.rated_at > now() - interval '30 days'), '[]'::jsonb),
    'waiting', coalesce((select count(*) from lexica_asks a where a.asker = auth.uid() and a.answered_at is null and a.created_at > now() - interval '7 days'), 0)
  );
$$;

do $$
begin
  revoke all on function public.ask_rate(uuid, text[]) from public, anon;
  grant execute on function public.ask_rate(uuid, text[]) to authenticated;
  revoke all on function public.ask_inbox() from public, anon;
  grant execute on function public.ask_inbox() to authenticated;
end $$;
