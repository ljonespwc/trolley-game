begin;
select plan(27);

select ok(not has_table_privilege('authenticated','public.analytics_events','SELECT'),'raw analytics remain service-only');
select ok(not has_table_privilege('authenticated','public.analytics_acquisition_funnel','SELECT'),'aggregate dashboards remain service-only');
select ok(not has_function_privilege('authenticated','public.perform_admin_operation(uuid,text,text,jsonb,text)','EXECUTE'),'browser roles cannot invoke administration');
select ok(not has_function_privilege('authenticated','public.reserve_result_ready_notification(uuid)','EXECUTE'),'browser roles cannot reserve notifications');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('f1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000002','authenticated','authenticated','p1@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000003','authenticated','authenticated','p2@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000004','authenticated','authenticated','p3@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000005','authenticated','authenticated','p4@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000006','authenticated','authenticated','p5@m6b.local',now(),now(),now()),
 ('f1000000-0000-4000-8000-000000000009','authenticated','authenticated','outsider@m6b.local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('f1000000-0000-4000-8000-000000000001','Subject'),('f1000000-0000-4000-8000-000000000002','P1'),
 ('f1000000-0000-4000-8000-000000000003','P2'),('f1000000-0000-4000-8000-000000000004','P3'),
 ('f1000000-0000-4000-8000-000000000005','P4'),('f1000000-0000-4000-8000-000000000006','P5'),
 ('f1000000-0000-4000-8000-000000000009','Outsider');
insert into public.play_runs(id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('f2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','direct','completed',10,now());
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('f3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','M6B Circle');
insert into public.circle_memberships(circle_id,user_id,role,status) values
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','owner','active');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values('f4000000-0000-4000-8000-000000000001','f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('1',64),'completed','f1000000-0000-4000-8000-000000000002','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000002','f4000000-0000-4000-8000-000000000001','predictor','active');
create temporary table first_notice as select * from public.reserve_result_ready_notification('f4000000-0000-4000-8000-000000000001');
select is((select milestone from first_notice),null,'first completion sends no fabricated Circle milestone');
select public.complete_result_ready_notification('f4000000-0000-4000-8000-000000000001','sent','m6b-provider-1',repeat('a',64));
select is((select status from public.result_ready_notifications where invitation_id='f4000000-0000-4000-8000-000000000001'),'sent','notification completion records final status');
select is((select count(*)::integer from public.reserve_result_ready_notification('f4000000-0000-4000-8000-000000000001')),0,'notification reservation is idempotent');
select is((select count(*)::integer from public.email_events where invitation_id='f4000000-0000-4000-8000-000000000001' and message_type='pair_result_ready'),1,'result-ready email gets one delivery event');

update public.profiles set transactional_result_emails=false where user_id='f1000000-0000-4000-8000-000000000001';
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values('f4000000-0000-4000-8000-000000000002','f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('2',64),'completed','f1000000-0000-4000-8000-000000000003','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000003','f4000000-0000-4000-8000-000000000002','predictor','active');
select is((select count(*)::integer from public.reserve_result_ready_notification('f4000000-0000-4000-8000-000000000002')),0,'opt-out suppresses reservation and transport');
update public.profiles set transactional_result_emails=true where user_id='f1000000-0000-4000-8000-000000000001';

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values('f4000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('3',64),'completed','f1000000-0000-4000-8000-000000000004','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000004','f4000000-0000-4000-8000-000000000003','predictor','active');
select is((select milestone from public.reserve_result_ready_notification('f4000000-0000-4000-8000-000000000003')),3,'third completion consolidates threshold three into the Pair-ready message');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values
 ('f4000000-0000-4000-8000-000000000004','f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('4',64),'completed','f1000000-0000-4000-8000-000000000005','pair-mutual-v1',now()+interval '1 day',now(),now(),now()),
 ('f4000000-0000-4000-8000-000000000005','f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('5',64),'completed','f1000000-0000-4000-8000-000000000006','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000005','f4000000-0000-4000-8000-000000000004','predictor','active'),
 ('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000006','f4000000-0000-4000-8000-000000000005','predictor','active');
select is((select milestone from public.reserve_result_ready_notification('f4000000-0000-4000-8000-000000000005')),5,'fifth completion consolidates threshold five into the Pair-ready message');

select throws_ok($$insert into public.analytics_events(event_name,properties) values('landing_viewed','{"email":"private@m6b.local"}')$$,'23514',null,'analytics rejects email keys');
select throws_ok($$insert into public.analytics_events(event_name,properties) values('invite_claimed','{"invite_token":"secret"}')$$,'23514',null,'analytics rejects raw invitation-token keys');
select throws_ok($$insert into public.analytics_events(event_name,properties) values('invite_claimed','{"display_name":"Private"}')$$,'23514',null,'analytics rejects raw names');
select ok((select count(*)>0 from public.analytics_events where event_name='invite_created'),'invitation creation emits taxonomy events');
select ok((select count(*)>0 from public.analytics_events where event_name='invite_delivery_updated'),'notification delivery is measured separately');
select public.record_product_event('invite_completed','f1000000-0000-4000-8000-000000000002',null,'10000000-0000-4000-8000-000000000001',null,'{"channel":"claimable_link","completion_duration_seconds":420}');
select ok((select count(*)>0 from public.analytics_social_loop where event_name='invite_completed'),'social-loop query retains completion as a distinct state');
select ok((select count(*)>0 from public.analytics_circle_depth where completed_predictors=5),'Circle-depth query exposes aggregate depth without member identity');

select throws_ok($$select public.perform_admin_operation('f1000000-0000-4000-8000-000000000009','set_feature_control','invitations','{"enabled":false}','test denial')$$,'42501','active admin operator required','unlisted account cannot administer product controls');
insert into public.admin_operators(user_id) values('f1000000-0000-4000-8000-000000000001');
select lives_ok($$select public.perform_admin_operation('f1000000-0000-4000-8000-000000000001','set_feature_control','invitations','{"enabled":false}','M6B feature drill')$$,'allowlisted operator disables invitations');
select ok(not (select enabled from public.feature_controls where key='invitations'),'feature-disable state is stored fail-closed');
select throws_ok($$insert into public.invitations(circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,expires_at) values('f3000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','f1000000-0000-4000-8000-000000000001','claimable_link',repeat('x',64),'created',now()+interval '1 day')$$,'55000','new invitations are temporarily disabled','database rejects invitation bypass while disabled');
select lives_ok($$select public.perform_admin_operation('f1000000-0000-4000-8000-000000000001','set_run_eligibility','f2000000-0000-4000-8000-000000000001','{"eligible":false}','exclude abuse fixture')$$,'admin can exclude a run from aggregates');
select ok(not (select aggregate_eligible from public.play_runs where id='f2000000-0000-4000-8000-000000000001'),'eligibility control reaches the canonical run');
select lives_ok($$select public.perform_admin_operation('f1000000-0000-4000-8000-000000000001','set_content_status','10000000-0000-4000-8000-000000000001','{"status":"pilot"}','enter controlled pilot')$$,'protected draft-to-pilot transition succeeds');
select throws_ok($$select public.perform_admin_operation('f1000000-0000-4000-8000-000000000001','set_content_status','10000000-0000-4000-8000-000000000001','{"status":"published"}','attempt premature publish')$$,'55000','publication gates incomplete','content cannot publish without approved rates and forecasts');
select is((select count(*)::integer from public.admin_audit_events where actor_user_id='f1000000-0000-4000-8000-000000000001'),3,'successful admin operations keep reasoned audit events');

select * from finish();
rollback;
