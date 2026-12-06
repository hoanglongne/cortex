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
