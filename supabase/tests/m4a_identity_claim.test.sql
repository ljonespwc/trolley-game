begin;

select plan(39);

select ok(not has_function_privilege('anon', 'public.claim_guest_session(uuid,uuid,text,uuid)', 'EXECUTE'), 'anonymous clients cannot claim a guest');
select ok(not has_function_privilege('authenticated', 'public.claim_guest_session(uuid,uuid,text,uuid)', 'EXECUTE'), 'authenticated clients cannot bypass the server claim boundary');
select ok(has_function_privilege('service_role', 'public.claim_guest_session(uuid,uuid,text,uuid)', 'EXECUTE'), 'service role mediates verified claims');
select ok(not has_function_privilege('anon', 'public.start_guest_play_with_account_profile(uuid,uuid,uuid,text)', 'EXECUTE'), 'anonymous clients cannot attach an account warm-up profile');
select ok(not has_function_privilege('authenticated', 'public.start_guest_play_with_account_profile(uuid,uuid,uuid,text)', 'EXECUTE'), 'authenticated clients cannot bypass the server warm-up reuse boundary');
select ok(has_function_privilege('service_role', 'public.start_guest_play_with_account_profile(uuid,uuid,uuid,text)', 'EXECUTE'), 'service role mediates account warm-up reuse');

insert into auth.users (id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('a1000000-0000-4000-8000-000000000001','authenticated','authenticated','new@trolley.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000002','authenticated','authenticated','existing@trolley.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000003','authenticated','authenticated','racer@trolley.local',now(),now(),now());

insert into public.guest_sessions (id,cookie_hash,age_16_confirmed_at,expires_at) values
 ('a2000000-0000-4000-8000-000000000001',repeat('a',64),now(),now()+interval '30 days'),
 ('a2000000-0000-4000-8000-000000000002',repeat('b',64),now(),now()+interval '30 days');
insert into public.prediction_profiles (id,warmup_bank_version,guest_session_id,status,assignment_hash) values
 ('a3000000-0000-4000-8000-000000000001','trolley-warmups-v2','a2000000-0000-4000-8000-000000000001','completed',repeat('c',64)),
 ('a3000000-0000-4000-8000-000000000002','trolley-warmups-v2','a2000000-0000-4000-8000-000000000002','completed',repeat('d',64));
insert into public.play_runs (id,question_set_id,prediction_profile_id,guest_session_id,entry_type,status,current_position,completed_at) values
 ('a4000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('a4000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002','direct','completed',10,now());
insert into public.self_responses (play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key) values
 ('a4000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','hs01_stranger_caused_v1',1,'direct','A','A',gen_random_uuid()),
 ('a4000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002','hs01_stranger_caused_v1',1,'direct','B','B',gen_random_uuid());

create temporary table first_claim as select * from public.claim_guest_session(
 'a2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','New Player','a5000000-0000-4000-8000-000000000001');
select is((select claimed_run_count from first_claim),1,'fresh account claims its run');
select is((select duplicate_run_count from first_claim),0,'fresh account has no collision');
select is((select user_id from public.play_runs where id='a4000000-0000-4000-8000-000000000001'),'a1000000-0000-4000-8000-000000000001'::uuid,'run receives verified identity');
select is((select user_id from public.self_responses where play_run_id='a4000000-0000-4000-8000-000000000001'),'a1000000-0000-4000-8000-000000000001'::uuid,'canonical answer receives verified identity');
select is((select display_name from public.profiles where user_id='a1000000-0000-4000-8000-000000000001'),'New Player','claim creates private profile');
select ok((select claimed_at is not null from public.guest_sessions where id='a2000000-0000-4000-8000-000000000001'),'guest is sealed as claimed');

insert into public.guest_sessions (id,cookie_hash,expires_at) values
 ('a2000000-0000-4000-8000-000000000004',repeat('e',64),now()+interval '30 days');
insert into public.prediction_profiles (id,warmup_bank_version,guest_session_id,status,assignment_hash) values
 ('a3000000-0000-4000-8000-000000000004','trolley-warmups-v2','a2000000-0000-4000-8000-000000000004','assigned',repeat('f',64));
insert into public.prediction_profile_assignments
 (prediction_profile_id,profile_question_id,profile_question_version,position,option_order_variant) values
 ('a3000000-0000-4000-8000-000000000004','warm_rules_outcomes_v1',1,1,'AB');
insert into public.profile_responses
 (prediction_profile_id,profile_question_id,profile_question_version,semantic_option,display_order,option_order_variant,idempotency_key) values
 ('a3000000-0000-4000-8000-000000000004','warm_rules_outcomes_v1',1,'A',1,'AB',gen_random_uuid());
insert into public.play_runs (id,question_set_id,prediction_profile_id,guest_session_id,entry_type,status,current_position) values
 ('a4000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000002','a3000000-0000-4000-8000-000000000004','a2000000-0000-4000-8000-000000000004','direct','warmup',0);

create temporary table reused_warmups as select * from public.start_guest_play_with_account_profile(
 'a2000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','trolley-warmups-v2');
select ok((select profile_reused from reused_warmups),'second game reuses the completed account warm-ups');
select ok((select warmups_completed from reused_warmups),'reused profile reports its warm-ups complete');
select is((select prediction_profile_id from reused_warmups),'a3000000-0000-4000-8000-000000000001'::uuid,'second game adopts the account profile');
select is((select status::text from public.play_runs where id='a4000000-0000-4000-8000-000000000004'),'checkpoint','an accidental second warm-up run advances to the AI checkpoint');
select is((select prediction_profile_id from public.play_runs where id='a4000000-0000-4000-8000-000000000004'),'a3000000-0000-4000-8000-000000000001'::uuid,'the second game points at the completed account profile');
select is((select status::text from public.prediction_profiles where id='a3000000-0000-4000-8000-000000000004'),'superseded','the duplicate guest warm-up profile is retired without deletion');
select is((select count(*)::integer from public.profile_responses where prediction_profile_id='a3000000-0000-4000-8000-000000000004'),1,'the duplicate profile keeps its locked warm-up answer');
select is((select count(*)::integer from public.prediction_profile_assignments where prediction_profile_id='a3000000-0000-4000-8000-000000000004'),1,'the duplicate profile keeps its immutable assignment');

insert into public.guest_sessions (id,cookie_hash,expires_at) values
 ('a2000000-0000-4000-8000-000000000005',repeat('1',64),now()+interval '30 days');
create temporary table new_second_game as select * from public.start_guest_play_with_account_profile(
 'a2000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','trolley-warmups-v2');
select ok((select profile_reused from new_second_game),'a newly selected second game reuses the account profile');
select ok((select play_run_id is not null from new_second_game),'a newly selected second game creates its play run');
select is((select status::text from public.play_runs where id=(select play_run_id from new_second_game)),'checkpoint','the new second game begins at the AI checkpoint');
select is((select prediction_profile_id from public.play_runs where id=(select play_run_id from new_second_game)),'a3000000-0000-4000-8000-000000000001'::uuid,'the new second game uses the completed account profile');
select is((select count(*)::integer from public.prediction_profiles where guest_session_id='a2000000-0000-4000-8000-000000000005'),0,'second-game start creates no duplicate warm-up profile');

create temporary table retry_claim as select * from public.claim_guest_session(
 'a2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','New Player','a5000000-0000-4000-8000-000000000002');
select ok((select already_claimed from retry_claim),'same-account retry is idempotent');
select is((select count(*)::integer from public.guest_claims where guest_session_id='a2000000-0000-4000-8000-000000000001'),1,'retry writes no duplicate claim receipt');
select throws_ok(
 $$select * from public.claim_guest_session('a2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000003','Racer',gen_random_uuid())$$,
 '42501','guest session already claimed','claim race fails closed for the losing identity');

insert into public.profiles(user_id,display_name) values ('a1000000-0000-4000-8000-000000000002','Existing');
insert into public.play_runs (id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('a4000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','direct','completed',10,now());
insert into public.self_responses (play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key) values
 ('a4000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000002','hs01_stranger_caused_v1',1,'direct','A','A',gen_random_uuid());
create temporary table collision_claim as select * from public.claim_guest_session(
 'a2000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','Ignored Rename','a5000000-0000-4000-8000-000000000003');
select is((select duplicate_run_count from collision_claim),1,'same-set collision is identified');
select ok(not (select aggregate_eligible from public.play_runs where id='a4000000-0000-4000-8000-000000000002'),'duplicate guest run is non-counting');
select ok(not (select aggregate_eligible from public.self_responses where play_run_id='a4000000-0000-4000-8000-000000000002'),'duplicate guest vote is non-counting');
select is((select final_option::text from public.self_responses where play_run_id='a4000000-0000-4000-8000-000000000003'),'A','earlier account answer remains canonical');
select is((select claimed_duplicate_of_play_run_id from public.play_runs where id='a4000000-0000-4000-8000-000000000002'),'a4000000-0000-4000-8000-000000000003'::uuid,'collision records its canonical run');
select is((select display_name from public.profiles where user_id='a1000000-0000-4000-8000-000000000002'),'Existing','claim never silently renames an existing profile');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and column_name='email'),0,'public product tables store no email address column');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='guest_claims' and column_name ilike '%token%'),0,'claim receipts contain no authentication token');

insert into auth.users (id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('a1000000-0000-4000-8000-000000000004','authenticated','authenticated','legacy@trolley.local',now(),now(),now());
insert into public.prediction_profiles
 (id,warmup_bank_version,user_id,status,assignment_hash,completed_at) values
 ('a3000000-0000-4000-8000-000000000005','trolley-warmups-v1','a1000000-0000-4000-8000-000000000004','completed',repeat('7',64),now());
insert into public.guest_sessions (id,cookie_hash,expires_at) values
 ('a2000000-0000-4000-8000-000000000006',repeat('8',64),now()+interval '30 days');
create temporary table legacy_account_reuse as select * from public.start_guest_play_with_account_profile(
 'a2000000-0000-4000-8000-000000000006','a1000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000002','trolley-warmups-v2');
select is((select prediction_profile_id from legacy_account_reuse),'a3000000-0000-4000-8000-000000000005'::uuid,
 'a returning v1 account reuses its completed profile when v2 is requested');
select is((select status::text from public.play_runs where id=(select play_run_id from legacy_account_reuse)),'checkpoint',
 'the returning v1 account begins its other game at the prediction checkpoint');
select is((select count(*)::integer from public.prediction_profiles where user_id='a1000000-0000-4000-8000-000000000004'),1,
 'legacy account reuse creates no duplicate v2 profile');

select * from finish();
rollback;
