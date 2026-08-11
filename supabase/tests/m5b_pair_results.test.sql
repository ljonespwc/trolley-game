begin; select plan(10);

select ok(to_regclass('public.friend_predictions') is null,'Pair comparison has no friend-prediction table');
select ok(to_regprocedure('public.snapshot_pair_score(uuid,uuid,text)') is null,'Pair comparison has no AI-versus-friend scoring function');
select is((select enum_range(null::public.manifest_scope)::text),'{personal}','score manifests are personal only');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('d1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject@pair',now(),now(),now()),
 ('d1000000-0000-4000-8000-000000000002','authenticated','authenticated','friend@pair',now(),now(),now()),
 ('d1000000-0000-4000-8000-000000000003','authenticated','authenticated','other@pair',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('d1000000-0000-4000-8000-000000000001','Subject'),('d1000000-0000-4000-8000-000000000002','Friend'),('d1000000-0000-4000-8000-000000000003','Other');
insert into public.play_runs(id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('d3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('d3000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002','claimable_link','completed',10,now());
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'd3000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'd3000000-0000-4000-8000-000000000002','d1000000-0000-4000-8000-000000000002',q.dilemma_id,q.dilemma_version,'invited',case when q.position<=6 then 'A'::public.semantic_option else 'B'::public.semantic_option end,case when q.position<=6 then 'A'::public.semantic_option else 'B'::public.semantic_option end,gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values('d4000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','Pair Circle');
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at) values
 ('d5000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001','claimable_link',repeat('t',64),'completed','d1000000-0000-4000-8000-000000000002','pair-choices-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000001',null,'owner','active'),
 ('d4000000-0000-4000-8000-000000000001','d1000000-0000-4000-8000-000000000002','d5000000-0000-4000-8000-000000000001','predictor','active');

select is((select count(*)::integer from public.self_responses where user_id='d1000000-0000-4000-8000-000000000001'),10,'subject has ten choices');
select is((select count(*)::integer from public.self_responses where user_id='d1000000-0000-4000-8000-000000000002'),10,'friend has ten choices');
select is((select count(*)::integer from public.self_responses a join public.self_responses b using(dilemma_id,dilemma_version) where a.user_id='d1000000-0000-4000-8000-000000000001' and b.user_id='d1000000-0000-4000-8000-000000000002' and a.final_option=b.final_option),6,'agreement is derived directly from the two answer sets');
select is((select count(*)::integer from public.result_score_snapshots where scope_id='d5000000-0000-4000-8000-000000000001'),0,'Pair creates no score snapshot');
select ok(exists(select 1 from public.circle_memberships where circle_id='d4000000-0000-4000-8000-000000000001' and user_id='d1000000-0000-4000-8000-000000000002' and status='active'),'accepted friend has active Pair access');
update public.circle_memberships set status='left',left_at=now() where user_id='d1000000-0000-4000-8000-000000000002';
select ok(not exists(select 1 from public.circle_memberships where circle_id='d4000000-0000-4000-8000-000000000001' and user_id='d1000000-0000-4000-8000-000000000002' and status='active'),'left friend loses future Pair access');
select is((select count(*)::integer from public.self_responses where user_id='d1000000-0000-4000-8000-000000000002'),10,'leaving does not erase the friend own answers');

select * from finish(); rollback;
