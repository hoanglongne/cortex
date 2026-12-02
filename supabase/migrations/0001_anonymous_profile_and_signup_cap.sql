-- 0001: two fixes from issue #177 for projects built before them (a project built from
-- the current restore_all.sql / teach_all.sql already has both; running this is harmless).
--
-- 1. handle_new_user: an anonymous user (Arena or trial guest) has no email, so
--    profiles.username (not null) failed and the guest could not sign in.
-- 2. classroom_self_signup: no app-wide cap of 200 new centers a day (one stranger could lock
--    out real teachers); Supabase Auth's own rate limits and CAPTCHA are the brake.

-- Signup trigger: pin search_path like the others.
-- An anonymous user (an Arena or trial guest, signInAnonymously) has no email: the
-- username falls back to "khach-" and the start of the id, or profiles.username
-- (not null) would fail the sign-in itself (found by supabase/tests, issue #177).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, username, email)
    VALUES (
        NEW.id,
        LEFT(COALESCE(
            NULLIF(TRIM(NEW.raw_user_meta_data->>'username'), ''),
            NULLIF(split_part(NEW.email, '@', 1), ''),
            'khach-' || LEFT(NEW.id::text, 8)
        ), 40),
        NEW.email
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

create or replace function public.classroom_self_signup(p_name text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  existing uuid;
  oid uuid;
  nm text := trim(coalesce(p_name, ''));
begin
  if uid is null then raise exception 'not signed in'; end if;
  -- Already a teacher somewhere: nothing to make.
  select m.org_id into existing from cortex_org_members m where m.user_id = uid order by m.role = 'admin' desc limit 1;
  if existing is not null then return jsonb_build_object('org_id', existing, 'created', false); end if;
  if exists (select 1 from cortex_staff where user_id = uid) then return jsonb_build_object('org_id', null, 'created', false); end if;
  if char_length(nm) < 2 or char_length(nm) > 80 then raise exception 'bad center name'; end if;
  -- No app-wide daily cap (issue #177): one stranger filling it would lock out real
  -- teachers. One account makes at most one center (above); making accounts in bulk
  -- is held back by Supabase Auth itself (CAPTCHA, email and sign-up rate limits).
  insert into cortex_orgs (name, owner_id, self_signup) values (nm, uid, true) returning id into oid;
  insert into cortex_org_members (org_id, user_id, role) values (oid, uid, 'admin');
  return jsonb_build_object('org_id', oid, 'created', true);
end;
$$;

revoke all on function public.classroom_self_signup(text) from public, anon;
grant execute on function public.classroom_self_signup(text) to authenticated;

notify pgrst, 'reload schema';
