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

-- The name to show for another person. Migration 0014 makes it an alias for an anonymous study buddy.
create or replace function public.lexica_name(p_other uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select nickname from profiles p where p.id = p_other), 'Bạn học');
$$;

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
      'with_id', case when r.sender = auth.uid() then r.receiver else r.sender end,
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
  foreach f in array array['lexica_name(uuid)', 'lexica_race_of(uuid)', 'lexica_race_state(lexica_races)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
