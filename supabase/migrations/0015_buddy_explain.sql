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
