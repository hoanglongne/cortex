-- Every security definer function in public runs with the owner's rights, so each
-- one must refuse callers it is not for. Someone not signed in (anon) may call
-- only the functions listed here, each for a reason. A new function that anon
-- can call fails this test until it revokes anon or is added here with its reason.
-- (Supabase grants new functions to anon and authenticated by default; the shim does too.)
do $$
declare
  fn text;
  open_to_anon text[] := array[
    -- Trigger functions: cannot be called directly
    'handle_new_user', 'lexica_buddy_pair_check', 'update_current_band_from_feedback', 'update_user_stats_after_match',
    -- Doors that answer to a code or token, without an account
    'classroom_invite_info', 'classroom_trial_info', 'parent_view', 'lexica_score_public',
    'studio_capture_token_name', 'studio_capture_with_token',
    -- Feedback and reports anyone may send (each checks its input; most cap the rows per hour)
    'lexica_send_feedback', 'card_report', 'synapse_report', 'studio_record_events',
    -- Beta waiting list sign-up (apps/landing /beta): checks its input, caps the rows per hour, never says who signed up
    'beta_waitlist_join',
    -- Says false for anon
    'is_studio_editor'
  ];
begin
  for fn in
    select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute')
      and p.proname <> all (open_to_anon)
    order by 1
  loop
    perform tests.check('anon cannot call ' || fn, false, 'security definer and executable by anon: revoke it, or list it in supabase/tests/coverage.sql with a reason');
  end loop;
  perform tests.check('coverage: listed functions still exist', (
    select count(distinct p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any (open_to_anon)) = cardinality(open_to_anon), 'a listed function was renamed or dropped');
end $$;
