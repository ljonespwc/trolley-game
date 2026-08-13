begin;

select plan(31);

select has_table('public', 'prediction_profile_assignments', 'warm-up assignment table exists');
select ok(
  (select relrowsecurity from pg_class where oid = 'public.prediction_profile_assignments'::regclass),
  'assignment table has RLS enabled'
);
select ok(not has_table_privilege('anon', 'public.prediction_profile_assignments', 'SELECT'), 'anonymous clients cannot read assignments');
select ok(not has_function_privilege('anon', 'public.start_guest_play(uuid,uuid,text,text,jsonb)', 'EXECUTE'), 'anonymous clients cannot start guest runs directly');
select ok(has_function_privilege('service_role', 'public.start_guest_play(uuid,uuid,text,text,jsonb)', 'EXECUTE'), 'service role can mediate guest starts');

insert into public.guest_sessions
  (id, cookie_hash, expires_at)
values
  ('60000000-0000-4000-8000-000000000001', repeat('c', 64), now() + interval '30 days');

select ok(
  position('age_16_confirmed_at' in pg_get_functiondef('public.start_guest_play(uuid,uuid,text,text,jsonb)'::regprocedure)) = 0,
  'guest start has no age eligibility predicate'
);

create temporary table first_start as
select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  'trolley-warmups-v2',
  repeat('a', 64),
  '[
    {"question_id":"warm_recipe_timer_v2","question_version":2,"position":1,"option_order_variant":"AB"},
    {"question_id":"warm_arcade_prize_v2","question_version":2,"position":2,"option_order_variant":"BA"},
    {"question_id":"warm_movie_talker_v2","question_version":2,"position":3,"option_order_variant":"AB"},
    {"question_id":"warm_dinner_bill_v2","question_version":2,"position":4,"option_order_variant":"BA"},
    {"question_id":"warm_finale_wait_v2","question_version":2,"position":5,"option_order_variant":"AB"},
    {"question_id":"warm_new_city_v2","question_version":2,"position":6,"option_order_variant":"BA"}
  ]'::jsonb
);

select is((select count(*)::integer from first_start), 1, 'start returns one canonical run');
select is((select count(*)::integer from public.prediction_profile_assignments), 6, 'exactly six assignments are persisted');
select throws_ok(
  $$update public.prediction_profile_assignments set position = 6 where position = 1$$,
  '55000', 'locked response records are immutable', 'stored assignment order cannot be changed'
);
select is((select count(*)::integer from public.prediction_profile_assignments ppa
  join public.profile_questions pq on pq.id = ppa.profile_question_id and pq.version = ppa.profile_question_version
  where pq.question_type = 'anchor'), 2, 'assignment contains two anchors');
select is((select count(*)::integer from public.prediction_profile_assignments ppa
  join public.profile_questions pq on pq.id = ppa.profile_question_id and pq.version = ppa.profile_question_version
  where pq.question_type = 'oblique'), 4, 'assignment contains four oblique questions');
select is((select status::text from public.play_runs where id = (select play_run_id from first_start)), 'warmup', 'new run begins at warm-up');

create temporary table waiting_second_start as
select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  'trolley-warmups-v2', repeat('a', 64), '[]'::jsonb
);

select is((select status::text from public.play_runs where id = (select play_run_id from waiting_second_start)), 'warmup', 'a second mode selected before warm-up completion waits on the shared profile');

create temporary table response_one as
select * from public.submit_guest_warmup(
  '60000000-0000-4000-8000-000000000001', (select play_run_id from first_start),
  'warm_recipe_timer_v2', 2, 'A', '70000000-0000-4000-8000-000000000001');
select is((select completed_count from response_one), 1, 'first warm-up autosaves');

select * from public.submit_guest_warmup(
  '60000000-0000-4000-8000-000000000001', (select play_run_id from first_start),
  'warm_recipe_timer_v2', 2, 'A', '70000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.profile_responses), 1, 'idempotent retry does not duplicate a response');

select * from public.submit_guest_warmup('60000000-0000-4000-8000-000000000001', (select play_run_id from first_start), 'warm_arcade_prize_v2', 2, 'B', '70000000-0000-4000-8000-000000000002');
select * from public.submit_guest_warmup('60000000-0000-4000-8000-000000000001', (select play_run_id from first_start), 'warm_movie_talker_v2', 2, 'A', '70000000-0000-4000-8000-000000000003');
select * from public.submit_guest_warmup('60000000-0000-4000-8000-000000000001', (select play_run_id from first_start), 'warm_dinner_bill_v2', 2, 'B', '70000000-0000-4000-8000-000000000004');
select * from public.submit_guest_warmup('60000000-0000-4000-8000-000000000001', (select play_run_id from first_start), 'warm_finale_wait_v2', 2, 'A', '70000000-0000-4000-8000-000000000005');
select * from public.submit_guest_warmup('60000000-0000-4000-8000-000000000001', (select play_run_id from first_start), 'warm_new_city_v2', 2, 'B', '70000000-0000-4000-8000-000000000006');

select is((select status::text from public.prediction_profiles where id = (select prediction_profile_id from first_start)), 'completed', 'six responses complete the shared profile');
select is((select status::text from public.play_runs where id = (select play_run_id from first_start)), 'checkpoint', 'completed profile advances the bound run');
select is((select status::text from public.play_runs where id = (select play_run_id from waiting_second_start)), 'checkpoint', 'completed shared profile advances every waiting mode');
select throws_ok(
  $$update public.profile_responses set semantic_option = 'B' where id = (select response_id from response_one)$$,
  '55000', 'locked response records are immutable', 'submitted warm-ups cannot be changed'
);

create temporary table second_start as
select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  'trolley-warmups-v2', repeat('a', 64), '[]'::jsonb
);

select ok((select profile_reused from second_start), 'second mode reports profile reuse');
select is((select count(*)::integer from public.prediction_profiles), 1, 'second mode creates no duplicate profile');
select is((select count(*)::integer from public.profile_responses), 6, 'second mode creates no duplicate warm-up responses');
select is((select count(*)::integer from public.play_runs), 2, 'each mode retains a separate exact-set run');
select is((select count(distinct question_set_id)::integer from public.play_runs), 2, 'run binding remains mode-specific');

insert into public.question_sets
  (id, slug, version, mode, title, tagline, content_note, warmup_bank_version, status, content_hash)
values
  ('10000000-0000-4000-8000-000000000003', 'high-stakes-v2-test', 2, 'high_stakes',
   'High Stakes V2 Test', 'Test', 'Test', 'trolley-warmups-v1', 'draft', repeat('e', 64));

insert into public.question_set_profile_questions
  (question_set_id, profile_question_id, profile_question_version, eligible, assignment_group)
values
  ('10000000-0000-4000-8000-000000000003', 'warm_rules_outcomes_v1', 1, true, 'anchor'),
  ('10000000-0000-4000-8000-000000000003', 'warm_early_arrival_v1', 1, true, 'oblique'),
  ('10000000-0000-4000-8000-000000000003', 'warm_group_photo_v1', 1, true, 'oblique'),
  ('10000000-0000-4000-8000-000000000003', 'warm_line_cut_v1', 1, true, 'oblique');

select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000003',
  'trolley-warmups-v1', repeat('f', 64),
  '[
    {"question_id":"warm_rules_outcomes_v1","question_version":1,"position":1,"option_order_variant":"AB"},
    {"question_id":"warm_early_arrival_v1","question_version":1,"position":2,"option_order_variant":"BA"},
    {"question_id":"warm_group_photo_v1","question_version":1,"position":3,"option_order_variant":"AB"},
    {"question_id":"warm_line_cut_v1","question_version":1,"position":4,"option_order_variant":"BA"}
  ]'::jsonb
);
select is((select count(*)::integer from public.prediction_profiles), 2, 'a new bank version creates a new profile');
select is((select count(*)::integer from public.profile_responses), 6, 'legacy-bank creation does not mutate v2 responses');

insert into public.guest_sessions (id, cookie_hash, expires_at)
values ('60000000-0000-4000-8000-000000000002', repeat('9', 64), now() + interval '30 days');
insert into public.prediction_profiles
  (id, warmup_bank_version, guest_session_id, status, assignment_hash)
values
  ('60000000-0000-4000-8000-000000000003', 'trolley-warmups-v1',
   '60000000-0000-4000-8000-000000000002', 'assigned', repeat('8', 64));
insert into public.play_runs
  (id, question_set_id, prediction_profile_id, guest_session_id, entry_type, status)
values
  ('60000000-0000-4000-8000-000000000004',
   '10000000-0000-4000-8000-000000000001',
   '60000000-0000-4000-8000-000000000003',
   '60000000-0000-4000-8000-000000000002', 'direct', 'warmup');

create temporary table legacy_resume as
select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000001',
  'trolley-warmups-v2', repeat('7', 64), '[]'::jsonb
);
select is((select play_run_id from legacy_resume),
  '60000000-0000-4000-8000-000000000004'::uuid,
  'continuing after a bank change returns the existing run');
select is((select prediction_profile_id from legacy_resume),
  '60000000-0000-4000-8000-000000000003'::uuid,
  'continuing after a bank change preserves the existing v1 profile');

insert into public.guest_sessions (id, cookie_hash, expires_at)
values ('60000000-0000-4000-8000-000000000005', repeat('6', 64), now() + interval '30 days');
create temporary table old_bundle_start as
select * from public.start_guest_play(
  '60000000-0000-4000-8000-000000000005',
  '10000000-0000-4000-8000-000000000001',
  'trolley-warmups-v1', repeat('5', 64),
  '[
    {"question_id":"warm_rules_outcomes_v1","question_version":1,"position":1,"option_order_variant":"AB"},
    {"question_id":"warm_early_arrival_v1","question_version":1,"position":2,"option_order_variant":"BA"},
    {"question_id":"warm_group_photo_v1","question_version":1,"position":3,"option_order_variant":"AB"},
    {"question_id":"warm_line_cut_v1","question_version":1,"position":4,"option_order_variant":"BA"}
  ]'::jsonb
);
select is((select count(*)::integer from old_bundle_start), 1,
  'an old browser bundle can start safely after v2 activation');
select is((select warmup_bank_version from public.prediction_profiles
  where id = (select prediction_profile_id from old_bundle_start)), 'trolley-warmups-v1',
  'the old browser bundle retains its requested v1 profile');
select is((select count(*)::integer from public.prediction_profile_assignments
  where prediction_profile_id = (select prediction_profile_id from old_bundle_start)), 4,
  'the rollout bridge retains the four-question v1 assignment contract');

select * from finish();
rollback;
