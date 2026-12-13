-- 0018: waiting list for the first beta group of Lexica (apps/landing, page /beta).
-- Anyone may sign up through beta_waitlist_join() (no account needed); only dashboard admins can read
-- or change the list. The table itself is closed to everyone else.
-- Kept only until the beta takes place; afterwards delete it:  delete from beta_waitlist;
-- Idempotent: safe to re-run.

create table if not exists beta_waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  contact text not null check (char_length(btrim(contact)) between 3 and 120),
  goal text check (char_length(goal) <= 200),
  level text check (level in ('moi-bat-dau', 'co-ban', 'kha', 'gioi')),
  device text check (char_length(device) <= 60),
  src text check (src ~ '^[a-z0-9_-]{1,20}$'),
  consent boolean not null check (consent),
  status text not null default 'moi' check (status in ('moi', 'da_moi', 'da_thu', 'bo_qua')),
  note text,
  created_at timestamptz not null default now()
);

-- One row per contact: signing up twice changes nothing
create unique index if not exists beta_waitlist_contact_key on beta_waitlist (lower(btrim(contact)));
create index if not exists beta_waitlist_created_idx on beta_waitlist (created_at desc);

alter table beta_waitlist enable row level security;
revoke all on beta_waitlist from anon, authenticated;
grant select, insert, update, delete on beta_waitlist to authenticated;
drop policy if exists beta_waitlist_admin on beta_waitlist;
create policy beta_waitlist_admin on beta_waitlist for all using (is_dash_admin()) with check (is_dash_admin());

-- The only door for the public. Checks its input, caps the rows per hour, and answers 'ok' whether or
-- not the contact was already on the list (so the page never reveals who signed up).
create or replace function public.beta_waitlist_join(
  p_name text, p_contact text, p_goal text default null, p_level text default null,
  p_device text default null, p_src text default null, p_consent boolean default false
) returns text language plpgsql security definer set search_path = public as $$
declare
  n text := btrim(coalesce(p_name, ''));
  c text := btrim(coalesce(p_contact, ''));
  s text := lower(btrim(coalesce(p_src, '')));
begin
  if p_consent is not true then raise exception 'consent needed'; end if;
  if char_length(n) not between 1 and 80 then raise exception 'bad name'; end if;
  if char_length(c) not between 3 and 120 then raise exception 'bad contact'; end if;
  if p_level is not null and p_level not in ('moi-bat-dau', 'co-ban', 'kha', 'gioi') then raise exception 'bad level'; end if;
  if s !~ '^[a-z0-9_-]{1,20}$' then s := null; end if;
  -- Keep spam cheap: 200 sign-ups an hour from everyone
  if (select count(*) from beta_waitlist where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'too many sign-ups';
  end if;
  insert into beta_waitlist (name, contact, goal, level, device, src, consent)
  values (left(n, 80), left(c, 120), nullif(left(btrim(coalesce(p_goal, '')), 200), ''), p_level,
          nullif(left(btrim(coalesce(p_device, '')), 60), ''), s, true)
  on conflict do nothing;
  return 'ok';
end;
$$;

revoke all on function public.beta_waitlist_join(text, text, text, text, text, text, boolean) from public;
grant execute on function public.beta_waitlist_join(text, text, text, text, text, text, boolean) to anon, authenticated;
