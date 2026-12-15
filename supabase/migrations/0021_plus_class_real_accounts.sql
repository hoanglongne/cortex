-- Plus through a class is for real accounts only. Guests (anonymous accounts) can be made without limit and a class
-- code is easy to pass on, so letting them in would let anyone farm Plus limits, which skip the app-wide AI ceiling.
-- Same rule as buying Plus (the API refuses checkout for guests). Safe to re-run.
create or replace function public.lexica_in_class(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from cortex_class_members m
    join cortex_classes c on c.id = m.class_id
    join auth.users u on u.id = m.user_id
    where m.user_id = p_user and not c.archived and 'lexica' = any (c.apps)
      and not coalesce(u.is_anonymous, false)
  )
$$;

do $$
begin
  execute 'revoke all on function public.lexica_in_class(uuid) from public, anon, authenticated';
  execute 'grant execute on function public.lexica_in_class(uuid) to service_role';
end $$;

notify pgrst, 'reload schema';
