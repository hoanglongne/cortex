-- 0002: students a center makes itself (docs/TEACH_STUDENTS_PLAN.md, issue #177).
--
-- A child with no Lexica account gets a "placeholder" row in cortex_students. Its id is used in
-- the user_id column of the class tables (members, attendance, parent links, weekly reports),
-- so attendance and parent reports work as for any student. When the child later signs in to
-- Lexica and enters the claim code, classroom_student_claim swaps the placeholder id for the
-- account id in all four tables, keeping what the teacher recorded.
--
-- Because user_id may now be a placeholder, the four foreign keys to auth.users are replaced by
-- a check (a trigger) that the id is an account or a placeholder, and by a trigger on auth.users
-- that removes an account's rows when the account is deleted (what the cascade did).
-- Safe to re-run.

create table if not exists cortex_students (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references cortex_orgs(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  phone text check (phone is null or char_length(phone) between 8 and 15),
  claim_code text not null unique check (claim_code ~ '^[a-z2-9]{8}$'),
  user_id uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
alter table cortex_students enable row level security;
revoke all on cortex_students from anon, authenticated;
create index if not exists cortex_students_org_idx on cortex_students (org_id);

-- A person in a class table is an account or a placeholder.
create or replace function public.cortex_check_person()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from auth.users where id = new.user_id)
     and not exists (select 1 from cortex_students where id = new.user_id) then
    raise exception 'no such person';
  end if;
  return new;
end;
$$;
revoke all on function public.cortex_check_person() from public, anon, authenticated;

do $$
declare
  t text;
  c record;
begin
  foreach t in array array['cortex_class_members', 'cortex_attendance', 'cortex_parent_links', 'cortex_weekly_reports'] loop
    for c in
      select con.conname from pg_constraint con
      where con.conrelid = ('public.' || t)::regclass and con.contype = 'f'
        and con.confrelid = 'auth.users'::regclass
        and con.conkey = array[(select a.attnum from pg_attribute a where a.attrelid = con.conrelid and a.attname = 'user_id')]
    loop
      execute format('alter table %I drop constraint %I', t, c.conname);
    end loop;
    execute format('drop trigger if exists cortex_check_person on %I', t);
    execute format('create trigger cortex_check_person before insert or update of user_id on %I for each row execute function public.cortex_check_person()', t);
  end loop;
end $$;

-- An account that is deleted takes its class rows with it (as the foreign keys did).
create or replace function public.cortex_account_deleted()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from cortex_class_members where user_id = old.id;
  delete from cortex_attendance where user_id = old.id;
  delete from cortex_parent_links where user_id = old.id;
  delete from cortex_weekly_reports where user_id = old.id;
  return old;
end;
$$;
revoke all on function public.cortex_account_deleted() from public, anon, authenticated;
drop trigger if exists cortex_account_deleted on auth.users;
create trigger cortex_account_deleted after delete on auth.users for each row execute function public.cortex_account_deleted();

-- The teacher of a class the student is in, or an admin of the student's center.
create or replace function public.classroom_can_manage_student(p_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from cortex_students s where s.id = p_student and (
      s.created_by = auth.uid()
      or (s.org_id is not null and classroom_is_org_admin(s.org_id))
      or exists (select 1 from cortex_class_members m where m.user_id = s.id and classroom_can_teach(m.class_id))
  ));
$$;
revoke all on function public.classroom_can_manage_student(uuid) from public, anon;
grant execute on function public.classroom_can_manage_student(uuid) to authenticated;

create or replace function public.cortex_student_code()
returns text language plpgsql volatile as $$
declare
  alphabet constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  c text;
begin
  loop
    c := '';
    for i in 1..8 loop c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from cortex_students where claim_code = c);
  end loop;
  return c;
end;
$$;
revoke all on function public.cortex_student_code() from public, anon, authenticated;

-- Adds students to a class by name (1 to 100 at a time): {"added": [{id, name, claim_code}]}.
create or replace function public.classroom_student_add(p_class uuid, p_names jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  cls cortex_classes;
  n text;
  sid uuid;
  code text;
  seats int;
  used int;
  out jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not classroom_can_teach(p_class) then raise exception 'not the teacher'; end if;
  if jsonb_typeof(p_names) <> 'array' or jsonb_array_length(p_names) not between 1 and 100 then raise exception 'bad names'; end if;
  select * into cls from cortex_classes where id = p_class and not archived;
  if cls.id is null then raise exception 'no such class'; end if;
  for n in select trim(x) from jsonb_array_elements_text(p_names) x loop
    if char_length(n) not between 1 and 40 then raise exception 'bad name'; end if;
    if cls.org_id is not null then
      select o.seats into seats from cortex_orgs o where o.id = cls.org_id;
      select count(distinct m.user_id) into used from cortex_class_members m join cortex_classes c on c.id = m.class_id
      where c.org_id = cls.org_id and not c.archived;
      if used >= seats then raise exception 'no seats'; end if;
    elsif (select count(*) from cortex_class_members where class_id = cls.id) >= 60 then
      raise exception 'no seats';
    end if;
    code := cortex_student_code();
    insert into cortex_students (org_id, name, claim_code, created_by) values (cls.org_id, n, code, auth.uid()) returning id into sid;
    insert into cortex_class_members (class_id, user_id, display_name) values (cls.id, sid, n);
    out := out || jsonb_build_object('id', sid, 'name', n, 'claim_code', code);
  end loop;
  return jsonb_build_object('added', out);
end;
$$;

create or replace function public.classroom_student_update(p_student uuid, p_name text default null, p_phone text default null, p_clear_phone boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare nm text := nullif(trim(coalesce(p_name, '')), '');
begin
  if not classroom_can_manage_student(p_student) then raise exception 'not the teacher'; end if;
  if nm is not null and char_length(nm) > 40 then raise exception 'bad name'; end if;
  update cortex_students set name = coalesce(nm, name),
    phone = case when p_clear_phone then null else coalesce(nullif(trim(coalesce(p_phone, '')), ''), phone) end
  where id = p_student and user_id is null;
  if not found then raise exception 'no such student'; end if;
  if nm is not null then update cortex_class_members set display_name = nm where user_id = p_student; end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.classroom_student_new_code(p_student uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare code text := cortex_student_code();
begin
  if not classroom_can_manage_student(p_student) then raise exception 'not the teacher'; end if;
  update cortex_students set claim_code = code where id = p_student and user_id is null;
  if not found then raise exception 'no such student'; end if;
  return jsonb_build_object('claim_code', code);
end;
$$;

-- Deletes a student a center made, with their attendance, parent links and reports.
create or replace function public.classroom_student_delete(p_student uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if not classroom_can_manage_student(p_student) then raise exception 'not the teacher'; end if;
  if not exists (select 1 from cortex_students where id = p_student and user_id is null) then raise exception 'no such student'; end if;
  delete from cortex_class_members where user_id = p_student;
  delete from cortex_attendance where user_id = p_student;
  delete from cortex_parent_links where user_id = p_student;
  delete from cortex_weekly_reports where user_id = p_student;
  delete from cortex_students where id = p_student;
  return jsonb_build_object('ok', true);
end;
$$;

-- The child signs in and enters the code: the placeholder becomes their account.
create or replace function public.classroom_student_claim(p_code text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  s cortex_students;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into s from cortex_students where claim_code = lower(trim(coalesce(p_code, ''))) and user_id is null for update;
  if s.id is null then raise exception 'no such code'; end if;
  -- The teacher of a class does not become one of its students
  if exists (select 1 from cortex_class_members m where m.user_id = s.id and classroom_can_teach(m.class_id)) then raise exception 'own class'; end if;

  -- Rows the account already has win; the placeholder's rest move over.
  update cortex_class_members m set user_id = uid where m.user_id = s.id
    and not exists (select 1 from cortex_class_members x where x.class_id = m.class_id and x.user_id = uid);
  delete from cortex_class_members where user_id = s.id;
  update cortex_attendance a set user_id = uid where a.user_id = s.id
    and not exists (select 1 from cortex_attendance x where x.class_id = a.class_id and x.on_date = a.on_date and x.user_id = uid);
  delete from cortex_attendance where user_id = s.id;
  update cortex_weekly_reports r set user_id = uid where r.user_id = s.id
    and not exists (select 1 from cortex_weekly_reports x where x.class_id = r.class_id and x.user_id = uid and x.week = r.week);
  delete from cortex_weekly_reports where user_id = s.id;
  -- One live parent link per child and class: the account's own stays
  update cortex_parent_links p set user_id = uid where p.user_id = s.id and (p.revoked_at is not null
    or not exists (select 1 from cortex_parent_links x where x.class_id = p.class_id and x.user_id = uid and x.revoked_at is null));
  delete from cortex_parent_links where user_id = s.id;

  update cortex_students set user_id = uid, claimed_at = now() where id = s.id;
  return jsonb_build_object('classes', (
    select coalesce(jsonb_agg(jsonb_build_object('class_id', c.id, 'name', c.name, 'apps', c.apps)), '[]'::jsonb)
    from cortex_class_members m join cortex_classes c on c.id = m.class_id where m.user_id = uid and not c.archived));
end;
$$;

-- The class board shows which students a center made (and the code to hand them).
create or replace function public.classroom_class_board(p_class uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not classroom_can_teach(p_class) then raise exception 'not the teacher'; end if;
  return (
    select jsonb_build_object(
      'class', (
        select jsonb_build_object('id', c.id, 'name', c.name, 'code', c.code, 'apps', c.apps, 'settings', c.settings,
          'leaderboard', c.leaderboard, 'leaderboard_app', c.leaderboard_app, 'org_id', c.org_id, 'created_at', c.created_at,
          'org', (select name from cortex_orgs where id = c.org_id))
        from cortex_classes c where c.id = p_class
      ),
      'assignments', coalesce((
        select jsonb_agg(jsonb_build_object('id', a.id, 'app', a.app, 'kind', a.kind, 'title', a.title, 'payload', a.payload, 'due_on', a.due_on, 'created_at', a.created_at, 'for_user', a.for_user) order by a.created_at desc)
        from cortex_class_assignments a where a.class_id = p_class
      ), '[]'::jsonb),
      'students', coalesce((
        select jsonb_agg(jsonb_build_object(
          'user_id', m.user_id,
          'name', m.display_name,
          'joined_at', m.joined_at,
          'note', m.note,
          'managed', exists (select 1 from cortex_students s where s.id = m.user_id and s.user_id is null),
          'claim_code', (select s.claim_code from cortex_students s where s.id = m.user_id and s.user_id is null),
          'phone', (select s.phone from cortex_students s where s.id = m.user_id),
          'streak', coalesce((select max(streak) from cortex_class_activity a where a.class_id = p_class and a.user_id = m.user_id), 0),
          'last_active', (select max(last_active) from cortex_class_activity a where a.class_id = p_class and a.user_id = m.user_id),
          'inactive_days', (select cortex_today() - max(last_active) from cortex_class_activity a where a.class_id = p_class and a.user_id = m.user_id),
          'days', (
            select coalesce(jsonb_agg(distinct d.date), '[]'::jsonb) from cortex_class_activity_daily d
            where d.class_id = p_class and d.user_id = m.user_id and d.date > cortex_today() - 30
          ),
          'apps', coalesce((
            select jsonb_object_agg(a.app, jsonb_build_object(
              'metrics', a.metrics,
              'last_active', a.last_active,
              'week_ago', (select d.metrics from cortex_class_activity_daily d where d.class_id = p_class and d.user_id = m.user_id and d.app = a.app and d.date <= cortex_today() - 7 order by d.date desc limit 1),
              'week_first', (select d.metrics from cortex_class_activity_daily d where d.class_id = p_class and d.user_id = m.user_id and d.app = a.app and d.date > cortex_today() - 7 order by d.date asc limit 1)
            ))
            from cortex_class_activity a where a.class_id = p_class and a.user_id = m.user_id
          ), '{}'::jsonb)
        ) order by m.display_name)
        from cortex_class_members m where m.class_id = p_class
      ), '[]'::jsonb)
    )
  );
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'classroom_student_add(uuid, jsonb)', 'classroom_student_update(uuid, text, text, boolean)', 'classroom_student_new_code(uuid)',
    'classroom_student_delete(uuid)', 'classroom_student_claim(text)', 'classroom_class_board(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
