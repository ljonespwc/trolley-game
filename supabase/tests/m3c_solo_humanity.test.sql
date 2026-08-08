begin;

select plan(18);

select ok(not has_function_privilege('anon', 'public.acknowledge_direct_reveal(uuid,uuid)', 'EXECUTE'), 'browser role cannot acknowledge a reveal directly');
select ok(has_function_privilege('service_role', 'public.acknowledge_direct_reveal(uuid,uuid)', 'EXECUTE'), 'service role mediates reveal acknowledgement');
select has_column('public', 'dilemma_presentations', 'reveal_acknowledged_at', 'presentation persists reveal acknowledgement');

insert into public.guest_sessions (id,cookie_hash,age_16_confirmed_at,expires_at)
values ('81000000-0000-4000-8000-000000000001',repeat('a',64),now(),now()+interval '1 day');
insert into public.prediction_profiles (id,warmup_bank_version,guest_session_id,status,assignment_hash,completed_at)
values ('82000000-0000-4000-8000-000000000001','trolley-warmups-v1','81000000-0000-4000-8000-000000000001','completed',repeat('b',64),now());
insert into public.profile_responses
  (prediction_profile_id,profile_question_id,profile_question_version,semantic_option,display_order,option_order_variant,idempotency_key)
values ('82000000-0000-4000-8000-000000000001','warm_rules_outcomes_v1',1,'A',1,'AB',gen_random_uuid());
insert into public.play_runs (id,question_set_id,prediction_profile_id,guest_session_id,entry_type,status,current_position)
values ('83000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000001','direct','playing',1);
insert into public.dilemma_presentations
  (id,play_run_id,dilemma_id,dilemma_version,position,option_order_variant,first_rendered_at)
values ('84000000-0000-4000-8000-000000000001','83000000-0000-4000-8000-000000000001','hs01_stranger_caused_v1',1,1,'AB',now());

select throws_ok(
  $$select * from public.acknowledge_direct_reveal('81000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000001')$$,
  '55000','answer must lock before reveal','reveal cannot precede canonical lock');

insert into public.self_responses
  (play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
values ('83000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000001','hs01_stranger_caused_v1',1,'direct','A','A',gen_random_uuid());

select is((select eligible_count from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),1,'canonical lock refreshes exact-mode aggregate');
select ok((select suppressed from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),'one-answer participant split stays suppressed');
select is((select eligible_count from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='warm_rules_outcomes_v1' and segment_value='A'),1,'warm-up segment summary counts only matching profiles');
select ok((select suppressed from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='warm_rules_outcomes_v1' and segment_value='A'),'segment remains suppressed below 100 total and 20 per option cell');
create temporary table ack_one as select * from public.acknowledge_direct_reveal('81000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000001');
select ok((select acknowledged_at is not null from ack_one),'post-lock reveal can be acknowledged');
select is((select acknowledged_at from public.acknowledge_direct_reveal('81000000-0000-4000-8000-000000000001','84000000-0000-4000-8000-000000000001')),(select acknowledged_at from ack_one),'reveal acknowledgement is idempotent');
select throws_ok(
  $$select * from public.acknowledge_direct_reveal('81000000-0000-4000-8000-000000000009','84000000-0000-4000-8000-000000000001')$$,
  '42501','reveal not available','other guest cannot acknowledge reveal');

create temporary table crowd_ids as
select n,gen_random_uuid() guest_id,gen_random_uuid() profile_id,gen_random_uuid() run_id from generate_series(2,20) n;
insert into public.guest_sessions (id,cookie_hash,age_16_confirmed_at,expires_at)
select guest_id,encode(extensions.digest(convert_to(n::text,'UTF8'),'sha256'),'hex'),now(),now()+interval '1 day' from crowd_ids;
insert into public.prediction_profiles (id,warmup_bank_version,guest_session_id,status,assignment_hash,completed_at)
select profile_id,'trolley-warmups-v1',guest_id,'completed',encode(extensions.digest(convert_to('p'||n::text,'UTF8'),'sha256'),'hex'),now() from crowd_ids;
insert into public.play_runs (id,question_set_id,prediction_profile_id,guest_session_id,entry_type,status,current_position)
select run_id,'10000000-0000-4000-8000-000000000001',profile_id,guest_id,'direct','playing',1 from crowd_ids;
insert into public.self_responses
  (play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select run_id,guest_id,'hs01_stranger_caused_v1',1,'direct',case when n<=12 then 'A'::public.semantic_option else 'B'::public.semantic_option end,
  case when n<=12 then 'A'::public.semantic_option else 'B'::public.semantic_option end,gen_random_uuid() from crowd_ids;

select is((select eligible_count from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),20,'whole-population threshold counts distinct canonical answers');
select ok(not (select suppressed from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),'participant split unlocks at exactly 20');
select is((select option_a_count from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),12,'aggregate counts Option A exactly');
select is((select option_b_count from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),8,'aggregate counts Option B exactly');
select is((select majority_option::text from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),'A','thresholded majority is factual');
select is((select count(*)::integer from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000002'),0,'social mode denominator remains isolated');
select ok((select refreshed_at <= now() from public.aggregate_dilemma_results where question_set_id='10000000-0000-4000-8000-000000000001' and dilemma_id='hs01_stranger_caused_v1' and segment_key='global' and segment_value='all'),'aggregate refresh is timestamped');

select * from finish();
rollback;
