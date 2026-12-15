-- Lexica Plus, operations: refund/revoke, who has Plus, and a numbers view for the dashboard. Safe to re-run.
--   lexica_plus_kind(uid)       'paid' | 'class' | null  (the API: only paid Plus makes new Gemini voices)
--   lexica_refund_order(order)  refund an order: takes its days back, frees a founder place, marks it 'refunded'
--   lexica_revoke_plus(uid, d)  end Plus now (d null) or take d days off
--   lexica_plus_admin()         numbers for the dashboard (admins only)

-- Orders can be refunded
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.lexica_orders'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%pending%';
  if c is not null then execute format('alter table lexica_orders drop constraint %I', c); end if;
  alter table lexica_orders add constraint lexica_orders_status_check
    check (status in ('pending', 'paid', 'cancelled', 'refunded'));
end $$;

create or replace function public.lexica_plus_kind(p_user uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from lexica_plus where user_id = p_user and plus_until > now()) then 'paid'
    when lexica_in_class(p_user) then 'class'
  end
$$;

-- A late "paid" notice for a refunded order must not give the days back.
create or replace function public.lexica_order_paid(p_order bigint, p_amount int, p_reference text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  o lexica_orders;
  until timestamptz;
begin
  select * into o from lexica_orders where order_code = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no order'); end if;
  if o.status in ('paid', 'refunded') then return jsonb_build_object('ok', true, 'already', true); end if;
  if p_amount is distinct from o.amount then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
  update lexica_orders set status = 'paid', paid_at = now(), reference = left(p_reference, 100) where order_code = p_order;
  if o.user_id is not null then
    until := lexica_grant_plus(o.user_id, o.days, o.plan = 'founder');
  end if;
  return jsonb_build_object('ok', true, 'already', false, 'user', o.user_id, 'plan', o.plan, 'amount', o.amount, 'until', until);
end;
$$;

-- End someone's Plus now (p_days null) or take p_days off the end. Never gives time.
create or replace function public.lexica_revoke_plus(p_user uuid, p_days int default null)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  r lexica_plus;
  new_until timestamptz;
begin
  if p_days is not null and p_days < 1 then raise exception 'days must be at least 1'; end if;
  select * into r from lexica_plus where user_id = p_user for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no plus'); end if;
  new_until := case when p_days is null then least(r.plus_until, now())
                    else greatest(r.plus_until - make_interval(days => p_days), least(r.plus_until, now())) end;
  update lexica_plus set plus_until = new_until, updated_at = now() where user_id = p_user;
  return jsonb_build_object('ok', true, 'until', new_until);
end;
$$;

-- Refund a paid order: its days come off, the order is marked refunded (a founder place is freed).
-- The money itself is sent back by hand from the PayOS / bank app.
create or replace function public.lexica_refund_order(p_order bigint)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  o lexica_orders;
  res jsonb;
begin
  select * into o from lexica_orders where order_code = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no order'); end if;
  if o.status = 'refunded' then return jsonb_build_object('ok', true, 'already', true); end if;
  if o.status <> 'paid' then return jsonb_build_object('ok', false, 'reason', 'not paid'); end if;
  update lexica_orders set status = 'refunded' where order_code = p_order;
  if o.user_id is not null then
    res := lexica_revoke_plus(o.user_id, o.days);
    if o.plan = 'founder' then
      update lexica_plus set founder = false where user_id = o.user_id;
    end if;
  end if;
  return jsonb_build_object('ok', true, 'already', false, 'user', o.user_id, 'amount', o.amount, 'revoke', res);
end;
$$;

-- Numbers for the dashboard: who has Plus, money, and orders that need a look.
create or replace function public.lexica_plus_admin()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  out jsonb;
begin
  if not is_dash_admin() then raise exception 'not allowed'; end if;
  select jsonb_build_object(
    'paid_active', (select count(*) from lexica_plus where plus_until > now()),
    'founders', (select count(*) from lexica_plus where plus_until > now() and founder),
    'founders_sold', lexica_founders_sold(),
    'class_active', (select count(distinct m.user_id) from cortex_class_members m
                     join cortex_classes c on c.id = m.class_id
                     join auth.users u on u.id = m.user_id
                     where not c.archived and 'lexica' = any (c.apps) and not coalesce(u.is_anonymous, false)),
    'expiring_7d', (select count(*) from lexica_plus where plus_until > now() and plus_until <= now() + interval '7 days'),
    'revenue_30d', coalesce((select sum(amount) from lexica_orders
                             where status = 'paid' and plan <> 'test' and paid_at > now() - interval '30 days'), 0),
    'revenue_all', coalesce((select sum(amount) from lexica_orders where status = 'paid' and plan <> 'test'), 0),
    'refunded_all', coalesce((select sum(amount) from lexica_orders where status = 'refunded'), 0),
    'recent', coalesce((select jsonb_agg(x order by x->>'at' desc) from (
        select jsonb_build_object('code', o.order_code, 'email', u.email, 'plan', o.plan, 'amount', o.amount,
                                  'status', o.status, 'at', coalesce(o.paid_at, o.created_at)) x
        from lexica_orders o left join auth.users u on u.id = o.user_id
        where o.status in ('paid', 'refunded') order by coalesce(o.paid_at, o.created_at) desc limit 30) t), '[]'::jsonb),
    'stuck', coalesce((select jsonb_agg(x order by x->>'at') from (
        select jsonb_build_object('code', o.order_code, 'email', u.email, 'plan', o.plan, 'amount', o.amount,
                                  'at', o.created_at) x
        from lexica_orders o left join auth.users u on u.id = o.user_id
        where o.status = 'pending' and o.created_at < now() - interval '1 hour'
          and o.created_at > now() - interval '7 days' limit 30) t), '[]'::jsonb),
    'orphans', coalesce((select jsonb_agg(jsonb_build_object('code', order_code, 'plan', plan, 'amount', amount, 'at', paid_at))
                         from lexica_orders where status = 'paid' and user_id is null), '[]'::jsonb),
    'expiring', coalesce((select jsonb_agg(x order by x->>'until') from (
        select jsonb_build_object('email', u.email, 'until', p.plus_until, 'founder', p.founder) x
        from lexica_plus p join auth.users u on u.id = p.user_id
        where p.plus_until > now() and p.plus_until <= now() + interval '7 days' limit 30) t), '[]'::jsonb)
  ) into out;
  return out;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['lexica_plus_kind(uuid)', 'lexica_revoke_plus(uuid, integer)', 'lexica_refund_order(bigint)',
                           'lexica_order_paid(bigint, integer, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  execute 'revoke all on function public.lexica_plus_admin() from public, anon';
  execute 'grant execute on function public.lexica_plus_admin() to authenticated';
end $$;

notify pgrst, 'reload schema';
