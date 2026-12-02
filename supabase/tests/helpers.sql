-- Helpers for the SQL tests (supabase/tests/run.sh). Test-only: never on Supabase.
create schema if not exists tests;
grant usage on schema tests to anon, authenticated;

create table if not exists tests.people (who text primary key, id uuid not null);
grant select on tests.people to anon, authenticated;

/** A user of auth.users for a test, by a short name ("teacher", "outsider"). */
create or replace function tests.person(p_who text, p_anonymous boolean default false) returns uuid language plpgsql as $$
declare uid uuid;
begin
  select id into uid from tests.people where who = p_who;
  if uid is not null then return uid; end if;
  insert into auth.users (email, is_anonymous) values (case when p_anonymous then null else p_who || '@test.local' end, p_anonymous) returning id into uid;
  insert into tests.people values (p_who, uid);
  return uid;
end $$;

create or replace function tests.id(p_who text) returns uuid language sql stable as $$ select id from tests.people where who = p_who $$;

/**
 * Runs p_sql as p_who (null: not signed in, the anon role), the way PostgREST
 * would, and returns 'ok: <result>' or 'error: <message>'. Back to the test
 * runner's own role afterwards.
 */
create or replace function tests.run_as(p_who text, p_sql text) returns text language plpgsql as $$
declare
  res text;
  uid uuid := case when p_who is null then null else tests.id(p_who) end;
begin
  if p_who is not null and uid is null then raise exception 'tests: no person %', p_who; end if;
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), true);
  perform set_config('request.jwt.claim.role', case when uid is null then 'anon' else 'authenticated' end, true);
  execute case when uid is null then 'set local role anon' else 'set local role authenticated' end;
  begin
    execute p_sql into res;
    res := 'ok: ' || coalesce(res, 'null');
  exception when others then
    res := 'error: ' || sqlerrm;
  end;
  reset role;
  perform set_config('request.jwt.claim.sub', '', true);
  return res;
end $$;

/** The jsonb a call returns as p_who; fails the test when it raises. */
create or replace function tests.value_as(p_who text, p_sql text) returns jsonb language plpgsql as $$
declare r text := tests.run_as(p_who, p_sql);
begin
  if r like 'error: %' then raise exception 'tests: setup call failed as %: % -> %', p_who, p_sql, r; end if;
  return substr(r, 5)::jsonb;
end $$;

create table if not exists tests.results (id serial primary key, name text not null, ok boolean not null, detail text);

create or replace function tests.check(p_name text, p_ok boolean, p_detail text default null) returns void language sql as $$
  insert into tests.results (name, ok, detail) values (p_name, p_ok, case when p_ok then null else p_detail end)
$$;

/** Ids the fixture made (a class, a test, a room…), by name, for the checks to use. */
create table if not exists tests.fx (k text primary key, v text not null);
grant select on tests.fx to anon, authenticated;
create or replace function tests.fx(p_k text) returns text language sql stable as $$ select v from tests.fx where k = p_k $$;
create or replace function tests.set_fx(p_k text, p_v text) returns void language sql as $$
  insert into tests.fx values (p_k, p_v) on conflict (k) do update set v = excluded.v
$$;

/** run_as, then undo whatever the call changed: every check starts from the same fixture. */
create or replace function tests.attempt(p_who text, p_sql text) returns text language plpgsql as $$
declare r text;
begin
  begin
    r := tests.run_as(p_who, p_sql);
    raise exception using errcode = 'T0001', message = r;
  exception when sqlstate 'T0001' then
    r := sqlerrm;
  end;
  return r;
end $$;

/** {class}, {org}, {student}… in a call, from the fixture. */
create or replace function tests.fill(p_sql text) returns text language plpgsql stable as $$
declare
  out text := p_sql;
  k text;
  v text;
begin
  for k, v in select f.k, f.v from tests.fx f loop out := replace(out, '{' || k || '}', v); end loop;
  for k, v in select p.who, p.id::text from tests.people p loop out := replace(out, '{' || k || '}', v); end loop;
  if out ~ '\{[a-z_]+\}' then raise exception 'tests: unfilled placeholder in %', out; end if;
  return out;
end $$;
