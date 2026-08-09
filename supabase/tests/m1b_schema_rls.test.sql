begin;

select plan(36);

select is(
  (select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and c.relname in (
     'profiles','guest_sessions','question_sets','profile_questions','question_set_profile_questions',
     'dilemmas','question_set_dilemmas','image_assets','pilot_base_rates','prediction_profiles',
     'play_runs','profile_responses','dilemma_presentations','self_responses','ai_predictions',
     'global_ai_forecasts','circles','invitations','circle_memberships','invited_round_presentations',
     'friend_predictions','friend_prediction_confidence','base_rate_manifests',
     'base_rate_manifest_components','result_score_snapshots','result_score_components','email_events',
     'invitation_share_actions','consent_events','account_deletion_jobs','aggregate_dilemma_results',
     'public_board_cards','admin_audit_events'
   )),
  33,
  'all 33 required M1B tables exist'
);

select is(
  (select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
     and c.relname not like 'schema_migrations%'),
  (select count(*)::integer from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and c.relname not like 'schema_migrations%'),
  'RLS remains enabled on every public table as later migrations extend the schema'
);

select is((select count(*)::integer from public.question_sets), 2, 'two question sets seeded');
select is((select count(*)::integer from public.profile_questions), 10, 'ten warm-ups seeded');
select is((select count(*)::integer from public.dilemmas), 20, 'twenty dilemmas seeded');
select is((select count(*)::integer from public.question_set_dilemmas), 20, 'twenty ordered set mappings seeded');
select is((select count(distinct warmup_bank_version)::integer from public.question_sets), 1, 'both modes share one warm-up bank');
select is((select count(*)::integer from public.question_sets where status = 'draft'), 2, 'both local sets remain draft');
select is((select content_hash from public.question_sets where slug = 'high-stakes-v1'),
  'c4c0b72ea32f228070d7f3464d10ced68ef1254c7bba43ab1de74d79e4173a80', 'High Stakes hash matches M0A');
select is((select content_hash from public.question_sets where slug = 'social-stakes-v1'),
  'ef59a2f55fb92572429eec3dff7c0ea1d9ace002725dc5e5959e4109878ec1a8', 'Social Stakes hash matches M0A');
select is((select count(*)::integer from public.question_set_dilemmas where checkpoint = 'A'), 10, 'each mode has five checkpoint A dilemmas');

select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'play_runs_user_canonical'),
  'canonical user run uniqueness index exists'
);
select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'self_responses_user_canonical'),
  'canonical user answer uniqueness index exists'
);
select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'invitations_live_email_unique'),
  'live email invitation uniqueness index exists'
);
select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'base_rate_manifest_components_lookup_idx'),
  'base-rate component lookup index exists'
);
select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'result_score_components_lookup_idx'),
  'score component lookup index exists'
);
select is(
  (select count(*)::integer from information_schema.columns
    where table_schema = 'public' and table_name = 'invitations' and column_name ilike '%token%'),
  1,
  'only the invitation token hash column exists; raw tokens have no storage column'
);
select is(
  (select column_name from information_schema.columns
    where table_schema = 'public' and table_name = 'invitations' and column_name ilike '%token%'),
  'token_hash',
  'the sole token-related storage field is explicitly hashed'
);

insert into auth.users (id, aud, role, email, created_at, updated_at) values
  ('20000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'owner@trolley.local', now(), now()),
  ('20000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'member@trolley.local', now(), now()),
  ('20000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'unrelated@trolley.local', now(), now());

insert into public.profiles (user_id, display_name) values
  ('20000000-0000-4000-8000-000000000001', 'Owner'),
  ('20000000-0000-4000-8000-000000000002', 'Member'),
  ('20000000-0000-4000-8000-000000000003', 'Unrelated');

insert into public.prediction_profiles (id, warmup_bank_version, user_id, assignment_hash)
values ('30000000-0000-4000-8000-000000000001', 'trolley-warmups-v1', '20000000-0000-4000-8000-000000000001', repeat('a', 64));
insert into public.play_runs (id, question_set_id, prediction_profile_id, user_id, entry_type)
values ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'direct');
select throws_ok(
  $$insert into public.play_runs (question_set_id, prediction_profile_id, user_id, entry_type)
    values ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000001', 'direct')$$,
  '23505',
  null,
  'a second active canonical run fails closed'
);
insert into public.circles (id, question_set_id, owner_user_id, subject_user_id, title)
values ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Owner High Stakes Circle');
select throws_ok(
  $$insert into public.invitations
      (circle_id, subject_user_id, inviter_user_id, channel, token_hash, state, expires_at)
    values
      ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
       '20000000-0000-4000-8000-000000000001', 'claimable_link', repeat('b', 64), 'claimed', now() + interval '7 days')$$,
  '23514',
  null,
  'claimed invitations require verified claim identity and lifecycle evidence'
);
insert into public.circle_memberships (circle_id, user_id, role) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'owner'),
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'predictor');

set local role anon;
select is((select count(*)::integer from public.question_sets), 0, 'anonymous users cannot read draft sets');
reset role;

update public.question_sets set status = 'published' where id = '10000000-0000-4000-8000-000000000001';
select throws_ok(
  $$update public.dilemmas set title = 'Mutated after publication' where id = 'hs01_stranger_caused_v1' and version = 1$$,
  '55000',
  'published content records and mappings are immutable',
  'published dilemma content cannot be mutated in place'
);
set local role anon;
select is((select count(*)::integer from public.question_sets), 1, 'anonymous users can read only the published set');
select is((select count(*)::integer from public.question_set_dilemmas), 10, 'anonymous users can read only published set mappings');
select is((select count(*)::integer from public.dilemmas), 10, 'anonymous users can read only published dilemmas');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000001', true);
select is((select count(*)::integer from public.profiles), 1, 'owner sees only own profile');
select is((select count(*)::integer from public.play_runs), 1, 'owner sees own run');
select is((select count(*)::integer from public.circle_memberships), 2, 'circle owner sees their roster rows');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000002', true);
select is((select count(*)::integer from public.play_runs), 0, 'member cannot see owner run');
select is((select count(*)::integer from public.circles), 1, 'active member sees joined circle shell');
select is((select count(*)::integer from public.circle_memberships), 1, 'member sees only own membership row');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000003', true);
select is((select count(*)::integer from public.circles), 0, 'unrelated user cannot see circle');
select is((select count(*)::integer from public.circle_memberships), 0, 'unrelated user cannot see memberships');
reset role;

select ok(not has_table_privilege('authenticated', 'public.invitations', 'SELECT'), 'raw invitation rows are service-only');
select ok(not has_table_privilege('authenticated', 'public.guest_sessions', 'SELECT'), 'guest sessions are server-mediated');
select ok(has_table_privilege('service_role', 'public.invitations', 'SELECT'), 'service role can mediate invitation records');

select * from finish();
rollback;
