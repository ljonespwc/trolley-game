begin; select plan(17);
select ok(not has_function_privilege('authenticated','public.snapshot_pair_score(uuid,uuid,text)','EXECUTE'),'browser cannot request arbitrary Pair snapshot');
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('d1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject@pair',now(),now(),now()),('d1000000-0000-4000-8000-000000000002','authenticated','authenticated','predictor@pair',now(),now(),now()),('d1000000-0000-4000-8000-000000000003','authenticated','authenticated','other@pair',now(),now(),now());
insert into public.profiles(user_id,display_name) values ('d1000000-0000-4000-8000-000000000001','Subject'),('d1000000-0000-4000-8000-000000000002','Predictor'),('d1000000-0000-4000-8000-000000000003','Other');
insert into public.guest_sessions(id,cookie_hash,expires_at) values('d2000000-0000-4000-8000-000000000001',repeat('g',64),now()+interval '1 day');
insert into public.play_runs(id,question_set_id,user_id,guest_session_id,entry_type,status,current_position,completed_at) values
 ('d3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('d3000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002',null,'claimable_link','completed',10,now());
insert into public.self_responses(play_run_id,user_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'd3000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'd3000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002',q.dilemma_id,q.dilemma_version,'invited_combined',case when q.position<=6 then 'A'::public.semantic_option else 'B'::public.semantic_option end,case when q.position<=6 then 'A'::public.semantic_option else 'B'::public.semantic_option end,gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
select * from public.freeze_personal_base_rate_manifest('d2000000-0000-4000-8000-000000000001','d3000000-0000-4000-8000-000000000001');
insert into public.ai_predictions(play_run_id,subject_user_id,subject_guest_session_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,model_id,prompt_version,sealed_payload_hash,sealed_at,eligible)
select 'd3000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,case when q.position<=5 then 'A'::public.prediction_checkpoint else 'B'::public.prediction_checkpoint end,case when q.position<=5 then 'A'::public.semantic_option else 'B'::public.semantic_option end,'medium','fixture','v1',repeat(q.position::text,64),now(),true from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001' and q.position<=8;
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values('d4000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','Pair Circle');
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at) values('d5000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','claimable_link',repeat('t',64),'completed','d1000000-0000-4000-8000-000000000002','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001',null,'owner','active'),('d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002','d5000000-0000-4000-8000-000000000001','predictor','active');
insert into public.friend_predictions(circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,initial_option,predicted_option,idempotency_key)
select 'd4000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002',q.dilemma_id,q.dilemma_version,case when q.position<=7 then 'A'::public.semantic_option else 'B'::public.semantic_option end,case when q.position<=7 then 'A'::public.semantic_option else 'B'::public.semantic_option end,gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';

create temporary table subject_score as select * from public.snapshot_pair_score('d5000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','pair-score-v1');
select is((select raw_friend_correct from subject_score),7,'raw friend count uses all ten predictions');
select is((select raw_ai_correct from subject_score),5,'raw AI count uses eligible sealed predictions only');
select ok((select weighted_friend_score>weighted_ai_score from subject_score),'surprise-weighted friend score wins shared eligible subset');
select is((select winner::text from subject_score),'human','winner is derived from weighted scores');
select is((select cardinality(shared_eligible_dilemma_ids) from public.result_score_snapshots where id=(select snapshot_id from subject_score)),8,'snapshot pins eight shared eligible dilemmas');
select is((select count(*)::integer from public.result_score_components where result_score_snapshot_id=(select snapshot_id from subject_score)),10,'snapshot keeps ten-row factual evidence');
select is((select count(*)::integer from public.result_score_components where result_score_snapshot_id=(select snapshot_id from subject_score) and ai_prediction is null),2,'AI unavailable rows remain explicit');
select is((select count(*)::integer from public.base_rate_manifest_components where manifest_id=(select base_rate_manifest_id from public.result_score_snapshots where id=(select snapshot_id from subject_score))),10,'Pair freezes exact ten-component base-rate manifest');
create temporary table predictor_score as select * from public.snapshot_pair_score('d5000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002','pair-score-v1');
select is((select snapshot_id from predictor_score),(select snapshot_id from subject_score),'both participants receive same immutable snapshot');
select throws_ok($$select * from public.snapshot_pair_score('d5000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000003','pair-score-v1')$$,'42501','pair access denied','unrelated account cannot read or create Pair result');
select throws_ok($$update public.result_score_components set friend_or_human_prediction='B' where result_score_snapshot_id=(select snapshot_id from subject_score)$$,'55000','locked response records are immutable','Pair evidence is immutable');
update public.circle_memberships set status='left',left_at=now() where user_id='d1000000-0000-4000-8000-000000000002';
select throws_ok($$select * from public.snapshot_pair_score('d5000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002','pair-score-v1')$$,'42501','pair access denied','left predictor loses future application access');
select is((select count(*)::integer from public.self_responses where user_id='d1000000-0000-4000-8000-000000000002'),10,'leaving does not erase already revealed self answers');
select is((select count(*)::integer from public.result_score_snapshots where scope='pair'),1,'idempotent symmetric access creates one snapshot');
select is((select count(*)::integer from public.result_score_components where result_score_snapshot_id=(select snapshot_id from subject_score) and friend_or_human_correct),7,'friend correctness components reconcile raw count');
select is((select count(*)::integer from public.result_score_components where result_score_snapshot_id=(select snapshot_id from subject_score) and ai_correct),5,'AI correctness components reconcile raw count');
select * from finish();rollback;
