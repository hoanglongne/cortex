-- 0007: a log of the forecasts Teach showed (issue #177, group C), so the thresholds in
-- packages/classroom-lexica/forecast.ts (THRESHOLDS) can be tuned with numbers instead of guesses:
-- what was shown, how pressing, the numbers behind it, and what the teacher did with it
-- (marked done, or "Dự báo này sai"). Compared later with whether the student really stopped
-- or forgot. One row per class, student, kind and day. Safe to re-run.

create table if not exists cortex_forecast_log (
  id bigint generated always as identity primary key,
  class_id uuid not null references cortex_classes(id) on delete cascade,
  -- An account or a placeholder (migration 0002): no foreign key, as in the other class tables
  user_id uuid not null,
  kind text not null check (char_length(kind) between 1 and 40),
  urgency text not null check (urgency in ('urgent', 'watch', 'good', 'info')),
  -- The forecast's title and the sentences of "Vì sao?" (the numbers it rests on)
  detail jsonb not null default '{}'::jsonb,
  shown_on date not null default current_date,
  resolution text check (resolution in ('done', 'wrong')),
  resolved_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (class_id, user_id, kind, shown_on)
);
alter table cortex_forecast_log enable row level security;
revoke all on cortex_forecast_log from anon, authenticated;
create index if not exists cortex_forecast_log_kind_idx on cortex_forecast_log (kind, urgency, shown_on);

-- What a deleted account leaves behind in the class tables goes with it (0002), the log too.
create or replace function public.cortex_account_deleted()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from cortex_class_members where user_id = old.id;
  delete from cortex_attendance where user_id = old.id;
  delete from cortex_parent_links where user_id = old.id;
  delete from cortex_weekly_reports where user_id = old.id;
  delete from cortex_forecast_log where user_id = old.id;
  return old;
end;
$$;
revoke all on function public.cortex_account_deleted() from public, anon, authenticated;

-- The teacher's screen shows forecasts: record them (up to 100 at a time; a repeat the same day is ignored).
create or replace function public.classroom_forecast_log(p_class uuid, p_items jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  it jsonb;
  n int := 0;
  added int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not classroom_can_teach(p_class) then raise exception 'not the teacher'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 100 then raise exception 'bad forecasts'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(it) <> 'object' or jsonb_typeof(it->'user_id') <> 'string' or jsonb_typeof(it->'kind') <> 'string' then raise exception 'bad forecasts'; end if;
    -- Only students of this class
    if not exists (select 1 from cortex_class_members m where m.class_id = p_class and m.user_id::text = it->>'user_id') then continue; end if;
    insert into cortex_forecast_log (class_id, user_id, kind, urgency, detail, created_by)
    values (p_class, (it->>'user_id')::uuid, left(it->>'kind', 40), coalesce(nullif(it->>'urgency', ''), 'info'), coalesce(it->'detail', '{}'::jsonb), auth.uid())
    on conflict (class_id, user_id, kind, shown_on) do nothing;
    get diagnostics added = row_count;
    n := n + added;
  end loop;
  return jsonb_build_object('logged', n);
end;
$$;

-- What the teacher did with the latest one shown for this student and kind.
create or replace function public.classroom_forecast_resolve(p_class uuid, p_user uuid, p_kind text, p_resolution text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not classroom_can_teach(p_class) then raise exception 'not the teacher'; end if;
  if p_resolution not in ('done', 'wrong') then raise exception 'bad forecasts'; end if;
  update cortex_forecast_log set resolution = p_resolution, resolved_at = now()
  where id = (select l.id from cortex_forecast_log l where l.class_id = p_class and l.user_id = p_user and l.kind = p_kind order by l.shown_on desc limit 1);
  return jsonb_build_object('ok', true);
end;
$$;

-- For the people who run Cortex: how many were shown, and how many marked wrong, per kind and urgency.
create or replace function public.classroom_forecast_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not classroom_is_admin() then raise exception 'not an admin'; end if;
  return coalesce((
    select jsonb_agg(row_to_json(x) order by x.kind, x.urgency) from (
      select kind, urgency, count(*) as shown, count(*) filter (where resolution = 'wrong') as wrong, count(*) filter (where resolution = 'done') as done
      from cortex_forecast_log group by kind, urgency
    ) x), '[]'::jsonb);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['classroom_forecast_log(uuid, jsonb)', 'classroom_forecast_resolve(uuid, uuid, text, text)', 'classroom_forecast_stats()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
