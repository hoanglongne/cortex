-- 0018: Lexica Plus, prepaid periods (docs/LEXICA_PLUS_PLAN.md). A learner buys 1, 3 or 12 months through PayOS
-- (VietQR); nothing renews by itself. lexica_plus holds when each learner's Plus ends; lexica_orders every order,
-- kept for the books even if the account is deleted. Only the API (service role) writes either; the app reads its
-- own status through lexica_plus_status(). Idempotent: safe to re-run.

create table if not exists lexica_plus (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plus_until timestamptz not null,
  -- Founding member: keeps the founder price when renewing
  founder boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table lexica_plus enable row level security;
revoke all on lexica_plus from anon, authenticated;

create table if not exists lexica_orders (
  -- The order code sent to PayOS (a positive integer, unique per payment channel)
  order_code bigint generated always as identity (start with 100001) primary key,
  user_id uuid references auth.users(id) on delete set null,
  plan text not null check (plan in ('m1', 'm3', 'y1', 'founder', 'test')),
  amount int not null check (amount > 0),
  days int not null check (days between 1 and 400),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  payment_link_id text,
  reference text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists lexica_orders_user on lexica_orders (user_id, created_at desc);
alter table lexica_orders enable row level security;
revoke all on lexica_orders from anon, authenticated;

-- When a learner's Plus ends (null: never had it, or it ended). For the API's AI limits.
create or replace function public.lexica_plus_until(p_user uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select plus_until from lexica_plus where user_id = p_user and plus_until > now()
$$;

-- My own Plus, for the app: {plus, until, founder}.
create or replace function public.lexica_plus_status()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  r lexica_plus;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into r from lexica_plus where user_id = me;
  return jsonb_build_object(
    'plus', coalesce(r.plus_until > now(), false),
    'until', r.plus_until,
    'founder', coalesce(r.founder, false)
  );
end;
$$;

-- Adds days of Plus, from today or from when the current Plus ends, whichever is later. For the API (a paid
-- order) and by hand in the SQL Editor (a gift, a bank transfer received outside PayOS).
create or replace function public.lexica_grant_plus(p_user uuid, p_days int, p_founder boolean default false)
returns timestamptz language plpgsql volatile security definer set search_path = public as $$
declare
  until timestamptz;
begin
  if p_user is null or p_days is null or p_days not between 1 and 800 then raise exception 'bad grant'; end if;
  insert into lexica_plus as p (user_id, plus_until, founder)
  values (p_user, now() + make_interval(days => p_days), coalesce(p_founder, false))
  on conflict (user_id) do update set
    plus_until = greatest(p.plus_until, now()) + make_interval(days => p_days),
    founder = p.founder or coalesce(p_founder, false),
    updated_at = now()
  returning plus_until into until;
  return until;
end;
$$;

-- PayOS says an order was paid: mark it and give its days, once. A second notice for the same order does nothing.
-- The amount must match what the order asked for.
create or replace function public.lexica_order_paid(p_order bigint, p_amount int, p_reference text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  o lexica_orders;
  until timestamptz;
begin
  select * into o from lexica_orders where order_code = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no order'); end if;
  if o.status = 'paid' then return jsonb_build_object('ok', true, 'already', true); end if;
  if p_amount is distinct from o.amount then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
  update lexica_orders set status = 'paid', paid_at = now(), reference = left(p_reference, 100) where order_code = p_order;
  if o.user_id is not null then
    until := lexica_grant_plus(o.user_id, o.days, o.plan = 'founder');
  end if;
  return jsonb_build_object('ok', true, 'already', false, 'user', o.user_id, 'plan', o.plan, 'amount', o.amount, 'until', until);
end;
$$;

-- How many founder places were sold (100 in all).
create or replace function public.lexica_founders_sold()
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from lexica_orders where plan = 'founder' and status = 'paid'
$$;

do $$
declare f text;
begin
  foreach f in array array['lexica_plus_until(uuid)', 'lexica_grant_plus(uuid, integer, boolean)',
                           'lexica_order_paid(bigint, integer, text)', 'lexica_founders_sold()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  execute 'revoke all on function public.lexica_plus_status() from public, anon';
  execute 'grant execute on function public.lexica_plus_status() to authenticated';
end $$;

notify pgrst, 'reload schema';
