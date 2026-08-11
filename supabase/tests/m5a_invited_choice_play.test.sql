begin; select plan(22);

select ok(to_regclass('public.friend_predictions') is null,'friend-prediction records remain removed');
select ok(to_regclass('public.friend_prediction_confidence') is null,'friend-confidence records remain removed');
select ok(to_regprocedure('public.mark_invited_choice_visible(uuid,uuid)') is null,'invite-only visibility RPC is removed');
select ok(to_regprocedure('public.update_invited_choice_draft(uuid,uuid,public.semantic_option,integer)') is null,'invite-only draft RPC is removed');
select ok(to_regprocedure('public.lock_invited_choice(uuid,uuid,public.semantic_option,uuid)') is null,'invite-only lock RPC is removed');
select ok(has_function_privilege('service_role','public.prepare_invited_play(uuid,uuid)','EXECUTE'),'service can prepare accepted invitations');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('c1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject1@local',now(),now(),now()),
 ('c1000000-0000-4000-8000-000000000002','authenticated','authenticated','friend@local',now(),now(),now()),
 ('c1000000-0000-4000-8000-000000000003','authenticated','authenticated','subject2@local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('c1000000-0000-4000-8000-000000000001','Subject One'),
 ('c1000000-0000-4000-8000-000000000002','Friend'),
 ('c1000000-0000-4000-8000-000000000003','Subject Two');
insert into public.play_runs(id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('c2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('c2000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000003','direct','completed',10,now());
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000003','c1000000-0000-4000-8000-000000000003',q.dilemma_id,q.dilemma_version,'direct','B','B',gen_random_uuid()
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';

create temporary table invite1 as
select * from public.create_invitation(
  'c1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001',
  'claimable_link',null,null,repeat('a',64),gen_random_uuid(),'pair-choices-v1'
);
select * from public.accept_invitation(repeat('a',64),'c1000000-0000-4000-8000-000000000002',repeat('p',64),'pair-choices-v1');
create temporary table prepared1 as
select * from public.prepare_invited_play((select invitation_id from invite1),'c1000000-0000-4000-8000-000000000002');

select is((select presentation_count from prepared1),10,'an accepted invitation tracks exactly ten dilemmas');
select is((select reused_self_count from prepared1),0,'a new invited player has no reusable answers');
select is((select invitation_completed from prepared1),false,'preparation alone does not complete the invitation');
select is((select state::text from public.invitations where id=(select invitation_id from invite1)),'started','preparation starts the invitation');
select is((select count(*)::integer from public.play_runs where user_id='c1000000-0000-4000-8000-000000000002'),0,'invitation preparation does not create a reduced gameplay run');

-- The application now creates the normal Personal run. Its warm-up profile and
-- sealed AI predictions belong to the invited player, never to the inviter.
insert into public.prediction_profiles(id,warmup_bank_version,user_id,status,assignment_hash,completed_at)
values('c4000000-0000-4000-8000-000000000001','warmup-v1','c1000000-0000-4000-8000-000000000002','completed',repeat('f',64),now());
insert into public.play_runs(id,question_set_id,prediction_profile_id,user_id,entry_type,source_invitation_id,status,current_position,completed_at)
values(
 'c2000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001',
 'c4000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000002','claimable_link',
 (select invitation_id from invite1),'playing',1,null
);
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000002','c1000000-0000-4000-8000-000000000002',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas q
where q.question_set_id='10000000-0000-4000-8000-000000000001' and q.position=1;
create temporary table partial as
select * from public.prepare_invited_play((select invitation_id from invite1),'c1000000-0000-4000-8000-000000000002');
select is((select reused_self_count from partial),1,'partial Personal play is tracked without completing Pair');
select is((select invitation_completed from partial),false,'partial Personal play does not unlock Pair');
select is((select prediction_profile_id from public.play_runs where id='c2000000-0000-4000-8000-000000000002'),'c4000000-0000-4000-8000-000000000001'::uuid,'invited run retains the normal warm-up profile');

insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000002','c1000000-0000-4000-8000-000000000002',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas q
where q.question_set_id='10000000-0000-4000-8000-000000000001' and q.position>1;
insert into public.ai_predictions(
  play_run_id,subject_user_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,
  model_id,prompt_version,sealed_payload_hash,sealed_at,eligible
)
select 'c2000000-0000-4000-8000-000000000002','c1000000-0000-4000-8000-000000000002',
 q.dilemma_id,q.dilemma_version,'B','A','medium','fixture-model','personal-ai-v1',repeat('e',64),now(),true
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
update public.play_runs set status='completed',current_position=10,completed_at=now()
where id='c2000000-0000-4000-8000-000000000002';
create temporary table completed1 as
select * from public.prepare_invited_play((select invitation_id from invite1),'c1000000-0000-4000-8000-000000000002');
select is((select reused_self_count from completed1),10,'completed Personal play supplies all ten comparison answers');
select is((select invitation_completed from completed1),true,'completed Personal play unlocks Pair');
select is((select state::text from public.invitations where id=(select invitation_id from invite1)),'completed','the invitation is completed only after Personal play completes');
select is((select count(*)::integer from public.ai_predictions where play_run_id='c2000000-0000-4000-8000-000000000002' and subject_user_id='c1000000-0000-4000-8000-000000000002'),10,'AI predictions are sealed for the invited player');
select is((select count(*)::integer from public.result_score_snapshots where scope='personal' and scope_id='c2000000-0000-4000-8000-000000000002'),1,'invited player receives a Personal result');

create temporary table invite2 as
select * from public.create_invitation(
  'c1000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001',
  'claimable_link',null,null,repeat('b',64),gen_random_uuid(),'pair-choices-v1'
);
select * from public.accept_invitation(repeat('b',64),'c1000000-0000-4000-8000-000000000002',repeat('p',64),'pair-choices-v1');
create temporary table prepared2 as
select * from public.prepare_invited_play((select invitation_id from invite2),'c1000000-0000-4000-8000-000000000002');
select is((select reused_self_count from prepared2),10,'a later same-set invitation reuses all exact-version choices');
select is((select invitation_completed from prepared2),true,'an already-completed Personal game opens Pair immediately');
select is((select count(*)::integer from public.play_runs where user_id='c1000000-0000-4000-8000-000000000002'),1,'reuse creates no duplicate Personal run');

select * from finish(); rollback;
