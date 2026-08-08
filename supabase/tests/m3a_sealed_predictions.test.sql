begin;

select plan(25);

select has_table('public', 'ai_prediction_batches', 'prediction batch telemetry table exists');
select ok((select relrowsecurity from pg_class where oid = 'public.ai_prediction_batches'::regclass), 'prediction batches use RLS');
select ok(not has_function_privilege('anon', 'public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb)', 'EXECUTE'), 'browser roles cannot seal predictions');
select ok(has_function_privilege('service_role', 'public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb)', 'EXECUTE'), 'service role can seal predictions');

insert into public.guest_sessions (id, cookie_hash, age_16_confirmed_at, expires_at)
values ('65000000-0000-4000-8000-000000000001', repeat('a', 64), now(), now() + interval '30 days');
insert into public.prediction_profiles
  (id, warmup_bank_version, guest_session_id, status, assignment_hash, completed_at)
values ('66000000-0000-4000-8000-000000000001', 'trolley-warmups-v1', '65000000-0000-4000-8000-000000000001', 'completed', repeat('b', 64), now());
insert into public.play_runs
  (id, question_set_id, prediction_profile_id, guest_session_id, entry_type, status)
values ('67000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '66000000-0000-4000-8000-000000000001', '65000000-0000-4000-8000-000000000001', 'direct', 'checkpoint');
select * from public.prepare_direct_play('65000000-0000-4000-8000-000000000001', '67000000-0000-4000-8000-000000000001');

create temporary table checkpoint_a_payload as
select jsonb_agg(jsonb_build_object(
  'dilemma_id', qsd.dilemma_id,
  'dilemma_version', qsd.dilemma_version,
  'predicted_option', 'A',
  'confidence', 'medium',
  'reason_codes', jsonb_build_array('favors_total_outcome'),
  'eligible', true,
  'failure_code', null
) order by qsd.position) as payload
from public.question_set_dilemmas qsd
where qsd.question_set_id = '10000000-0000-4000-8000-000000000001' and qsd.checkpoint = 'A';

create temporary table sealed_a as
select * from public.seal_ai_prediction_batch(
  '65000000-0000-4000-8000-000000000001', '67000000-0000-4000-8000-000000000001', 'A',
  'gemini', 'gemini-test', 'prompt-v1', 'request-a', repeat('c', 64), 'succeeded', 1, 120, 400, 100, null,
  (select payload from checkpoint_a_payload)
);
select is((select prediction_count from sealed_a), 5, 'checkpoint A seals exactly five predictions');
select is((select count(*)::integer from public.ai_predictions where eligible), 5, 'all successful predictions are eligible');
select is((select count(distinct dilemma_id)::integer from public.ai_predictions), 5, 'one prediction exists per exact target');
select is((select input_tokens from public.ai_prediction_batches), 400, 'batch stores bounded provider usage telemetry');
select ok((select sealed_payload_hash = repeat('c', 64) from public.ai_predictions limit 1), 'prediction rows pin the canonical payload hash');

select * from public.seal_ai_prediction_batch(
  '65000000-0000-4000-8000-000000000001', '67000000-0000-4000-8000-000000000001', 'A',
  'gemini', 'gemini-test', 'prompt-v1', 'request-a', repeat('c', 64), 'succeeded', 1, 120, 400, 100, null,
  (select payload from checkpoint_a_payload)
);
select is((select count(*)::integer from public.ai_prediction_batches), 1, 'checkpoint retry reuses the immutable batch');
select is((select count(*)::integer from public.ai_predictions), 5, 'checkpoint retry creates no duplicate predictions');
select throws_ok(
  $$update public.ai_predictions set confidence = 'high'$$,
  '55000', 'locked response records are immutable', 'sealed predictions cannot be updated'
);
select throws_ok(
  $$delete from public.ai_prediction_batches$$,
  '55000', 'locked response records are immutable', 'sealed batch telemetry cannot be deleted'
);

create temporary table visible_a as
select * from public.mark_direct_dilemma_visible(
  '65000000-0000-4000-8000-000000000001',
  (select id from public.dilemma_presentations where play_run_id = '67000000-0000-4000-8000-000000000001' and position = 1),
  gen_random_uuid(), gen_random_uuid());
select ok((select max(sealed_at) from public.ai_predictions where checkpoint = 'A') <= (select canonical_first_rendered_at from visible_a), 'every eligible prediction is sealed before first render');
select throws_ok(
  $$select * from public.seal_ai_prediction_batch(
    '65000000-0000-4000-8000-000000000001', '67000000-0000-4000-8000-000000000001', 'A',
    'gemini', 'gemini-test', 'prompt-v2', 'request-new', repeat('d', 64), 'succeeded', 1, 100, 300, 90, null,
    (select payload from checkpoint_a_payload))$$,
  '55000', 'prediction checkpoint already rendered', 'a correction cannot replace predictions after play starts'
);

create temporary table checkpoint_b_payload as
select jsonb_agg(jsonb_build_object(
  'dilemma_id', qsd.dilemma_id,
  'dilemma_version', qsd.dilemma_version,
  'predicted_option', null,
  'confidence', null,
  'reason_codes', '[]'::jsonb,
  'eligible', false,
  'failure_code', 'provider_unavailable'
) order by qsd.position) as payload
from public.question_set_dilemmas qsd
where qsd.question_set_id = '10000000-0000-4000-8000-000000000001' and qsd.checkpoint = 'B';

select * from public.seal_ai_prediction_batch(
  '65000000-0000-4000-8000-000000000001', '67000000-0000-4000-8000-000000000001', 'B',
  'gemini', 'gemini-test', 'prompt-v1', null, repeat('e', 64), 'failed', 3, null, null, null,
  'provider_unavailable', (select payload from checkpoint_b_payload)
);
select is((select count(*)::integer from public.ai_predictions where checkpoint = 'B' and not eligible), 5, 'provider failure seals five explicit unavailable outcomes');
select is((select count(*)::integer from public.ai_predictions where checkpoint = 'B' and failure_code = 'provider_unavailable'), 5, 'unavailable outcomes retain the failure code');
select is((select status from public.ai_prediction_batches where checkpoint = 'B'), 'failed', 'failed checkpoint telemetry remains distinct from predictions');
select is((select count(*)::integer from public.ai_predictions), 10, 'exactly two bounded five-item checkpoints cover the mode');

select ok(not has_function_privilege('anon', 'public.seal_global_ai_forecasts(uuid,text,text,text,text,jsonb)', 'EXECUTE'), 'browser roles cannot seal launch forecasts');
create temporary table global_payload as
select jsonb_agg(jsonb_build_object(
  'dilemma_id', qsd.dilemma_id,
  'dilemma_version', qsd.dilemma_version,
  'predicted_a_share', 0.5,
  'reason_codes', '[]'::jsonb
) order by qsd.position) as payload
from public.question_set_dilemmas qsd
where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';
create temporary table global_seal as
select * from public.seal_global_ai_forecasts(
  '10000000-0000-4000-8000-000000000001', 'gemini-test', 'global-prompt-v1', 'global-request', repeat('f', 64),
  (select payload from global_payload)
);
select is((select forecast_count from global_seal), 10, 'one independent launch forecast seals all ten dilemmas');
select is((select count(*)::integer from public.global_ai_forecasts), 10, 'forecast rows are set-bound and complete');
select ok((select bool_and(predicted_a_share = 0.5) from public.global_ai_forecasts), 'forecast shares retain exact sealed values');
select throws_ok(
  $$update public.global_ai_forecasts set predicted_a_share = 0.6$$,
  '55000', 'locked response records are immutable', 'launch forecasts cannot be rewritten after sealing'
);
select * from public.seal_global_ai_forecasts(
  '10000000-0000-4000-8000-000000000001', 'gemini-test', 'global-prompt-v1', 'global-request', repeat('f', 64),
  (select payload from global_payload)
);
select is((select count(*)::integer from public.global_ai_forecasts), 10, 'forecast sealing retry is idempotent');

select * from finish();
rollback;
