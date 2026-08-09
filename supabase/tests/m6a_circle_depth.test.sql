begin;
select plan(35);

select ok(not has_function_privilege('authenticated','public.refresh_circle_score(uuid,uuid)','EXECUTE'),'browser cannot forge Circle snapshots');
select ok(not has_table_privilege('authenticated','public.circle_score_components','SELECT'),'raw Circle components stay service-only');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('e1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000002','authenticated','authenticated','p1@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000003','authenticated','authenticated','p2@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000004','authenticated','authenticated','p3@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000005','authenticated','authenticated','p4@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000006','authenticated','authenticated','p5@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000007','authenticated','authenticated','other-owner@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000008','authenticated','authenticated','outsider@circle',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000009','authenticated','authenticated','incomplete@circle',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('e1000000-0000-4000-8000-000000000001','Subject'),('e1000000-0000-4000-8000-000000000002','P1'),
 ('e1000000-0000-4000-8000-000000000003','P2'),('e1000000-0000-4000-8000-000000000004','P3'),
 ('e1000000-0000-4000-8000-000000000005','P4'),('e1000000-0000-4000-8000-000000000006','P5'),
 ('e1000000-0000-4000-8000-000000000007','Other Owner'),('e1000000-0000-4000-8000-000000000008','Outsider'),
 ('e1000000-0000-4000-8000-000000000009','Incomplete');
insert into public.guest_sessions(id,cookie_hash,claimed_by_user_id,claimed_at,expires_at) values
 ('e9000000-0000-4000-8000-000000000001',repeat('g',64),'e1000000-0000-4000-8000-000000000001',now(),now()+interval '1 day');
insert into public.play_runs(id,question_set_id,user_id,guest_session_id,entry_type,status,current_position,completed_at) values
 ('e2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e9000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('e2000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000006',null,'claimable_link','completed',10,now());
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'e2000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid()
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'e2000000-0000-4000-8000-000000000006','e1000000-0000-4000-8000-000000000006',q.dilemma_id,q.dilemma_version,'invited_combined','A','A',gen_random_uuid()
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
select * from public.freeze_personal_base_rate_manifest('e9000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000001');
insert into public.ai_predictions(play_run_id,subject_user_id,dilemma_id,dilemma_version,checkpoint,predicted_option,confidence,model_id,prompt_version,sealed_payload_hash,sealed_at,eligible)
select 'e2000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,
 case when q.position<=5 then 'A'::public.prediction_checkpoint else 'B'::public.prediction_checkpoint end,
 case when q.position<=6 then 'A'::public.semantic_option else 'B'::public.semantic_option end,'medium','fixture','v1',repeat('a',64),now(),true
from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';

insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('e3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','Subject Circle'),
 ('e3000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000007','e1000000-0000-4000-8000-000000000007','Other Circle');
insert into public.circle_memberships(circle_id,user_id,role,status) values
 ('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','owner','active'),
 ('e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000007','owner','active');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,relationship_label,expires_at,claimed_at,started_at,completed_at)
select ('e4000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','claimable_link',repeat(n::text,64),'completed',
 ('e1000000-0000-4000-8000-'||lpad((n+1)::text,12,'0'))::uuid,'pair-mutual-v1',case when n<=3 then 'Friend'::public.relationship_label else 'Other'::public.relationship_label end,
 now()+interval '1 day',now(),now(),now() from generate_series(1,5) n;
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status)
select 'e3000000-0000-4000-8000-000000000001',i.accepted_user_id,i.id,'predictor','active' from public.invitations i where i.circle_id='e3000000-0000-4000-8000-000000000001';
insert into public.friend_predictions(circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,initial_option,predicted_option,idempotency_key)
select i.circle_id,i.id,i.subject_user_id,i.accepted_user_id,q.dilemma_id,q.dilemma_version,
 case when q.position=10 and i.accepted_user_id in ('e1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000005') then 'B'::public.semantic_option else 'A'::public.semantic_option end,
 case when q.position=10 and i.accepted_user_id in ('e1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000005') then 'B'::public.semantic_option else 'A'::public.semantic_option end,gen_random_uuid()
from public.invitations i cross join public.question_set_dilemmas q
where i.circle_id='e3000000-0000-4000-8000-000000000001' and q.question_set_id='10000000-0000-4000-8000-000000000001';

update public.circle_memberships set status='left',left_at=now() where circle_id='e3000000-0000-4000-8000-000000000001' and user_id in ('e1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000006');
create temporary table two_score as select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001');
select is((select completed_predictors from two_score),2,'two completed predictors remain below threshold');
select is((select snapshot_id from two_score),null,'no Circle snapshot exists below three');
update public.circle_memberships set status='active',left_at=null where circle_id='e3000000-0000-4000-8000-000000000001' and user_id='e1000000-0000-4000-8000-000000000004';
create temporary table three_score as select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001');
select is((select completed_predictors from three_score),3,'third completion unlocks Circle score');
select isnt((select snapshot_id from three_score),null,'three predictors freeze a snapshot');
select is((select raw_human_correct from three_score),10,'three-person majority knows all subject answers');
select is((select raw_ai_correct from three_score),6,'AI raw score uses original eligible subject predictions');
select ok((select weighted_human_score>weighted_ai_score from three_score),'weighted Circle model beats AI');
select is((select count(*)::integer from public.circle_score_components where result_score_snapshot_id=(select snapshot_id from three_score)),10,'Circle snapshot has ten evidence rows');
select is((select count(*)::integer from public.circle_score_components where result_score_snapshot_id=(select snapshot_id from three_score) and predictor_count=3),10,'each row counts each active predictor once');
select is((select count(*)::integer from public.base_rate_manifest_components where manifest_id=(select base_rate_manifest_id from public.result_score_snapshots where id=(select snapshot_id from three_score))),10,'Circle freezes exact-set base rates');
select throws_ok($$select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000008')$$,'42501','circle access denied','unrelated user cannot access Circle result');

update public.circle_memberships set status='active',left_at=null where circle_id='e3000000-0000-4000-8000-000000000001' and user_id in ('e1000000-0000-4000-8000-000000000005','e1000000-0000-4000-8000-000000000006');
create temporary table five_score as select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000004');
select is((select completed_predictors from five_score),5,'five active completions unlock deeper consensus');
select isnt((select snapshot_id from five_score),(select snapshot_id from three_score),'membership depth creates a new immutable snapshot');
select is((select option_a_count from public.circle_score_components where result_score_snapshot_id=(select snapshot_id from five_score) and dilemma_id='hs10_perfect_copy_v1'),3,'five-person split is recorded exactly');
select is((select option_b_count from public.circle_score_components where result_score_snapshot_id=(select snapshot_id from five_score) and dilemma_id='hs10_perfect_copy_v1'),2,'minority split is recorded exactly');

select is(public.set_circle_named_sharing('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000004',true,'circle-named-sharing-v1'),true,'member opts into named sharing explicitly');
select ok((select named_sharing_consent and consent_version='circle-named-sharing-v1' and consented_at is not null from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000001' and user_id='e1000000-0000-4000-8000-000000000004'),'current consent records version and time');
select is(public.set_circle_named_sharing('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000004',false,'circle-named-sharing-v1'),false,'member prospectively revokes named sharing');
select is((select count(*)::integer from public.consent_events where user_id='e1000000-0000-4000-8000-000000000004' and scope='circle_named_sharing'),2,'opt-in and revocation remain append-only audit events');
select ok(not (select named_sharing_consent from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000001' and user_id='e1000000-0000-4000-8000-000000000004'),'revocation removes current named display');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values('e4000000-0000-4000-8000-000000000099','e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000007','e1000000-0000-4000-8000-000000000007','claimable_link',repeat('z',64),'completed','e1000000-0000-4000-8000-000000000004','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values('e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000004','e4000000-0000-4000-8000-000000000099','predictor','active');
select is((select count(*)::integer from public.circle_memberships where user_id='e1000000-0000-4000-8000-000000000004' and role='predictor'),2,'one user may independently join multiple Circles');
select is((select count(*)::integer from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000002' and user_id='e1000000-0000-4000-8000-000000000001'),0,'membership never propagates between Circles');
select ok(not (select named_sharing_consent from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000002' and user_id='e1000000-0000-4000-8000-000000000004'),'named sharing is scoped per Circle');

select is(public.leave_circle('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000006')::text,'left','member may leave');
create temporary table four_score as select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001');
select is((select completed_predictors from four_score),4,'left member disappears from future Circle aggregate');
select is((select consensus_option::text from public.circle_score_components where result_score_snapshot_id=(select snapshot_id from four_score) and dilemma_id='hs10_perfect_copy_v1'),null,'four-person two-two split becomes no consensus');
select is((select count(*)::integer from public.self_responses where user_id='e1000000-0000-4000-8000-000000000006' and aggregate_eligible),10,'leaving preserves de-identified Humanity answers');
select is(public.remove_circle_member('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000002')::text,'removed','owner may remove an active predictor');
create temporary table final_score as select * from public.refresh_circle_score('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001');
select is((select completed_predictors from final_score),3,'removed member disappears from future aggregate');
select throws_ok($$select public.remove_circle_member('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000007','e1000000-0000-4000-8000-000000000003')$$,'42501','circle owner required','another Circle owner cannot remove members');
select is((select count(*)::integer from public.result_score_snapshots where scope='circle'),4,'membership changes retain four immutable Circle versions');
select throws_ok($$update public.circle_score_components set option_a_count=0 where result_score_snapshot_id=(select snapshot_id from final_score)$$,'55000','locked response records are immutable','Circle evidence cannot be rewritten');
select throws_ok($$insert into public.circles(question_set_id,owner_user_id,subject_user_id,title) values('10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','Duplicate')$$,'23505',null,'one owner has at most one exact-set Circle');

select * from finish();
rollback;
