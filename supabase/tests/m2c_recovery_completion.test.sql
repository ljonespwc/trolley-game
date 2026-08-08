begin;

select plan(11);

select ok(not has_function_privilege('anon', 'public.complete_direct_run_without_ai(uuid,uuid)', 'EXECUTE'), 'anonymous clients cannot complete a run directly');
select ok(has_function_privilege('service_role', 'public.complete_direct_run_without_ai(uuid,uuid)', 'EXECUTE'), 'service role mediates completion');

insert into public.guest_sessions (id, cookie_hash, age_16_confirmed_at, expires_at)
values
  ('62000000-0000-4000-8000-000000000001', repeat('a', 64), now(), now() + interval '1 day'),
  ('62000000-0000-4000-8000-000000000002', repeat('b', 64), now(), now() + interval '1 day');

insert into public.prediction_profiles
  (id, warmup_bank_version, guest_session_id, status, assignment_hash, completed_at)
values
  ('63000000-0000-4000-8000-000000000001', 'trolley-warmups-v1', '62000000-0000-4000-8000-000000000001', 'completed', repeat('c', 64), now()),
  ('63000000-0000-4000-8000-000000000002', 'trolley-warmups-v1', '62000000-0000-4000-8000-000000000002', 'completed', repeat('d', 64), now());

insert into public.play_runs
  (id, question_set_id, prediction_profile_id, guest_session_id, entry_type, status, current_position, started_at)
values
  ('64000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '63000000-0000-4000-8000-000000000001', '62000000-0000-4000-8000-000000000001', 'direct', 'checkpoint', 10, now()),
  ('64000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '63000000-0000-4000-8000-000000000002', '62000000-0000-4000-8000-000000000002', 'direct', 'playing', 9, now());

insert into public.self_responses
  (play_run_id, guest_session_id, dilemma_id, dilemma_version, source_context,
   initial_option, final_option, idempotency_key, locked_at, aggregate_eligible)
select
  '64000000-0000-4000-8000-000000000001', '62000000-0000-4000-8000-000000000001',
  qsd.dilemma_id, qsd.dilemma_version, 'direct', 'A', 'A', gen_random_uuid(), now(), true
from public.question_set_dilemmas qsd
where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';

insert into public.self_responses
  (play_run_id, guest_session_id, dilemma_id, dilemma_version, source_context,
   initial_option, final_option, idempotency_key, locked_at, aggregate_eligible)
select
  '64000000-0000-4000-8000-000000000002', '62000000-0000-4000-8000-000000000002',
  qsd.dilemma_id, qsd.dilemma_version, 'direct', 'B', 'B', gen_random_uuid(), now(), true
from public.question_set_dilemmas qsd
where qsd.question_set_id = '10000000-0000-4000-8000-000000000002' and qsd.position <= 9;

select throws_ok(
  $$select * from public.complete_direct_run_without_ai(
    '62000000-0000-4000-8000-000000000002', '64000000-0000-4000-8000-000000000002')$$,
  '55000', 'ten locked answers are required', 'an incomplete run cannot claim completion'
);

create temporary table first_completion as
select * from public.complete_direct_run_without_ai(
  '62000000-0000-4000-8000-000000000001', '64000000-0000-4000-8000-000000000001');
select is((select response_count from first_completion), 10, 'completion returns the ten canonical answers');
select ok(not (select already_completed from first_completion), 'first completion reports a new transition');
select is((select status::text from public.play_runs where id = '64000000-0000-4000-8000-000000000001'), 'completed', 'run becomes completed');
select ok((select completed_at is not null from public.play_runs where id = '64000000-0000-4000-8000-000000000001'), 'completion time is persisted');
select is((select count(*)::integer from public.ai_predictions where play_run_id = '64000000-0000-4000-8000-000000000001'), 0, 'AI-disabled completion invents no prediction');
select ok((select expires_at > now() + interval '29 days' from public.guest_sessions where id = '62000000-0000-4000-8000-000000000001'), 'completed guest result remains recoverable for 30 days');

create temporary table completion_retry as
select * from public.complete_direct_run_without_ai(
  '62000000-0000-4000-8000-000000000001', '64000000-0000-4000-8000-000000000001');
select ok((select already_completed from completion_retry), 'completion is idempotent');
select is((select completed_at from completion_retry), (select completed_at from first_completion), 'completion retry preserves the first timestamp');

select * from finish();
rollback;
