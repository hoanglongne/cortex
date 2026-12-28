-- Plus for learners in a class (docs/LEXICA_PLUS_PLAN.md, section 2). A learner in a class that uses Lexica
-- has Plus while they are in it; leaving the class (or the class being archived) ends it. Safe to re-run.

-- The Plus end date a reminder push was already sent for (a renewal changes the date, so the next end is told again).
alter table lexica_plus add column if not exists expiry_pushed_for timestamptz;

-- Is this learner in a live class that uses Lexica?
create or replace function public.lexica_in_class(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from cortex_class_members m join cortex_classes c on c.id = m.class_id
    where m.user_id = p_user and not c.archived and 'lexica' = any (c.apps)
  )
$$;

-- When a learner's Plus ends (null: no Plus). A class gives no end date, so it counts as "until tomorrow" and
-- is read again each time, which is what makes leaving the class end it.
create or replace function public.lexica_plus_until(p_user uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select greatest(
    (select plus_until from lexica_plus where user_id = p_user and plus_until > now()),
    case when lexica_in_class(p_user) then now() + interval '1 day' end
  )
$$;

-- My own Plus, for the app: {plus, until, founder, via_class}. `until` is the paid Plus only.
create or replace function public.lexica_plus_status()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  r lexica_plus;
  paid boolean;
  cls boolean;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into r from lexica_plus where user_id = me;
  paid := coalesce(r.plus_until > now(), false);
  cls := lexica_in_class(me);
  return jsonb_build_object(
    'plus', paid or cls,
    'until', case when paid then r.plus_until end,
    'founder', coalesce(r.founder, false),
    'via_class', cls
  );
end;
$$;

do $$
begin
  execute 'revoke all on function public.lexica_in_class(uuid) from public, anon, authenticated';
  execute 'grant execute on function public.lexica_in_class(uuid) to service_role';
  execute 'revoke all on function public.lexica_plus_until(uuid) from public, anon, authenticated';
  execute 'grant execute on function public.lexica_plus_until(uuid) to service_role';
  execute 'revoke all on function public.lexica_plus_status() from public, anon';
  execute 'grant execute on function public.lexica_plus_status() to authenticated';
end $$;

notify pgrst, 'reload schema';
