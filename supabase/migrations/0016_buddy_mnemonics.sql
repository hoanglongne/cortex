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
