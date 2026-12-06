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
