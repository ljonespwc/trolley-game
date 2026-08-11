begin;

select plan(22);

select has_table('public', 'fixture_base_rates', 'local fixture rate table exists');
select is((select count(*)::integer from public.fixture_base_rates), 20, 'two exact ten-item fixture sets are seeded');
select ok((select bool_and(fixture_version like 'local-fixture-%-not-pilot') from public.fixture_base_rates), 'fixtures are visibly non-pilot');
select ok(not has_function_privilege('anon', 'public.freeze_personal_base_rate_manifest(uuid,uuid)', 'EXECUTE'), 'browser role cannot freeze manifests');
select ok(has_function_privilege('service_role', 'public.freeze_personal_base_rate_manifest(uuid,uuid)', 'EXECUTE'), 'service role freezes manifests');

insert into public.guest_sessions (id, cookie_hash, age_16_confirmed_at, expires_at)
values
  ('71000000-0000-4000-8000-000000000001', repeat('a', 64), now(), now() + interval '1 day'),
  ('71000000-0000-4000-8000-000000000002', repeat('b', 64), now(), now() + interval '1 day'),
  ('71000000-0000-4000-8000-000000000003', repeat('f', 64), now(), now() + interval '1 day');
insert into public.prediction_profiles (id, warmup_bank_version, guest_session_id, status, assignment_hash, completed_at)
values
  ('72000000-0000-4000-8000-000000000001', 'trolley-warmups-v1', '71000000-0000-4000-8000-000000000001', 'completed', repeat('c',64), now()),
  ('72000000-0000-4000-8000-000000000002', 'trolley-warmups-v1', '71000000-0000-4000-8000-000000000002', 'completed', repeat('d',64), now()),
  ('72000000-0000-4000-8000-000000000003', 'trolley-warmups-v1', '71000000-0000-4000-8000-000000000003', 'completed', repeat('e',64), now());
insert into public.play_runs (id, question_set_id, prediction_profile_id, guest_session_id, entry_type, status, current_position)
values
  ('73000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '72000000-0000-4000-8000-000000000001', '71000000-0000-4000-8000-000000000001', 'direct', 'checkpoint', 0),
  ('73000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '72000000-0000-4000-8000-000000000002', '71000000-0000-4000-8000-000000000002', 'direct', 'checkpoint', 0),
  ('73000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', '72000000-0000-4000-8000-000000000003', '71000000-0000-4000-8000-000000000003', 'email_invitation', 'checkpoint', 0);

create temporary table first_manifest as select * from public.freeze_personal_base_rate_manifest(
  '71000000-0000-4000-8000-000000000001', '73000000-0000-4000-8000-000000000001');
select is((select fixture_component_count from first_manifest), 10, 'cold local manifest uses ten explicit fixtures');
select is((select count(*)::integer from public.base_rate_manifest_components where manifest_id = (select manifest_id from first_manifest)), 10, 'manifest covers exact set');
select is((select count(*)::integer from public.base_rate_manifest_components where manifest_id = (select manifest_id from first_manifest) and difficulty_class = 'coin_flip'), 2, 'difficulty classes freeze at their exact boundaries');
create temporary table invited_manifest as select * from public.freeze_personal_base_rate_manifest(
  '71000000-0000-4000-8000-000000000003', '73000000-0000-4000-8000-000000000003');
select is((select fixture_component_count from invited_manifest), 10, 'invited Personal run can freeze its guest-bound manifest');

insert into public.aggregate_dilemma_results
  (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value,option_a_count,option_b_count,eligible_count,majority_option,majority_share,difficulty_class,suppressed)
values ('10000000-0000-4000-8000-000000000001','hs01_stranger_caused_v1',1,'global','all',80,20,100,'A',0.8,'lopsided',false)
on conflict (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value)
do update set option_a_count=excluded.option_a_count,option_b_count=excluded.option_b_count,
  eligible_count=excluded.eligible_count,majority_option=excluded.majority_option,
  majority_share=excluded.majority_share,difficulty_class=excluded.difficulty_class,
  suppressed=excluded.suppressed,refreshed_at=now();

create temporary table second_manifest as select * from public.freeze_personal_base_rate_manifest(
  '71000000-0000-4000-8000-000000000002', '73000000-0000-4000-8000-000000000002');
select is((select fixture_component_count from second_manifest), 9, 'production rate takes over at exactly 100 eligible answers');
select is((select source::text from public.base_rate_manifest_components where manifest_id = (select manifest_id from second_manifest) and dilemma_id = 'hs01_stranger_caused_v1'), 'production', 'transition is per exact dilemma');
select is((select source::text from public.base_rate_manifest_components where manifest_id = (select manifest_id from first_manifest) and dilemma_id = 'hs01_stranger_caused_v1'), 'fixture', 'already-frozen manifest never changes');
select is((select manifest_id from public.freeze_personal_base_rate_manifest('71000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001')), (select manifest_id from first_manifest), 'manifest freeze is idempotent');
select throws_ok($$update public.base_rate_manifest_components set option_a_share = 0.5$$, '55000', 'locked response records are immutable', 'manifest components are immutable');

insert into public.self_responses
  (play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select '73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',qsd.dilemma_id,qsd.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas qsd where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';
insert into public.self_responses
  (play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select '73000000-0000-4000-8000-000000000003','71000000-0000-4000-8000-000000000003',qsd.dilemma_id,qsd.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas qsd where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';
insert into public.ai_predictions
  (play_run_id,subject_guest_session_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,model_id,prompt_version,sealed_payload_hash,sealed_at,eligible)
select '73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',qsd.dilemma_id,qsd.dilemma_version,qsd.checkpoint,'A','medium','test','test-v1',repeat('e',64),now(),true
from public.question_set_dilemmas qsd where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';
insert into public.ai_predictions
  (play_run_id,subject_guest_session_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,model_id,prompt_version,sealed_payload_hash,sealed_at,eligible)
select '73000000-0000-4000-8000-000000000003','71000000-0000-4000-8000-000000000003',qsd.dilemma_id,qsd.dilemma_version,qsd.checkpoint,'A','medium','test','test-v1',repeat('f',64),now(),true
from public.question_set_dilemmas qsd where qsd.question_set_id = '10000000-0000-4000-8000-000000000001';
select * from public.complete_direct_run_without_ai('71000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001');
select * from public.complete_direct_run_without_ai('71000000-0000-4000-8000-000000000003','73000000-0000-4000-8000-000000000003');
create temporary table score_one as select * from public.snapshot_personal_ai_score('71000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','personal-score-v1');
create temporary table invited_score as select * from public.snapshot_personal_ai_score('71000000-0000-4000-8000-000000000003','73000000-0000-4000-8000-000000000003','personal-score-v1');
select is((select ai_correct from invited_score), 10, 'invited Personal run can create its guest-bound score');
select is((select ai_correct from score_one), 10, 'raw personal AI accuracy uses eligible predictions');
select is((select ai_eligible from score_one), 10, 'personal denominator is explicit');
select is((select count(*)::integer from public.result_score_components where result_score_snapshot_id = (select snapshot_id from score_one)), 10, 'snapshot preserves ten row-level explanations');
select ok((select weighted_ai_score > 0 from score_one), 'correct predictions earn frozen surprise weight');
select is((select snapshot_id from public.snapshot_personal_ai_score('71000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','personal-score-v1')), (select snapshot_id from score_one), 'score replay is deterministic and idempotent');
select throws_ok($$update public.result_score_snapshots set raw_ai_correct = 0$$, '55000', 'locked response records are immutable', 'score snapshot is immutable');
select throws_ok($$select * from public.freeze_personal_base_rate_manifest('71000000-0000-4000-8000-000000000002','73000000-0000-4000-8000-000000000001')$$, '42501', 'guest run not found', 'guest cannot freeze another mode run');

select * from finish();
rollback;
