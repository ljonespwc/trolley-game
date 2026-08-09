begin;
select plan(31);

select ok(not has_table_privilege('anon','public.abuse_reports','SELECT'),'anonymous visitors cannot read abuse reports');
select ok(not has_table_privilege('authenticated','public.sender_blocks','SELECT'),'browser roles cannot enumerate blocks');
select ok(not has_function_privilege('authenticated','public.create_abuse_report(uuid,text,text,boolean)','EXECUTE'),'reports are mediated by the server');
select ok(not has_function_privilege('authenticated','public.run_retention(uuid,text)','EXECUTE'),'retention is service-only');
select ok(not has_function_privilege('authenticated','public.prepare_account_deletion(uuid,uuid,text)','EXECUTE'),'deletion processing is service-only');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('a1000000-0000-4000-8000-000000000001','authenticated','authenticated','admin@m7a.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000002','authenticated','authenticated','sender@m7a.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000003','authenticated','authenticated','recipient@m7a.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000004','authenticated','authenticated','other@m7a.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000005','authenticated','authenticated','delete-subject@m7a.local',now(),now(),now()),
 ('a1000000-0000-4000-8000-000000000006','authenticated','authenticated','delete-predictor@m7a.local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('a1000000-0000-4000-8000-000000000001','Admin'),('a1000000-0000-4000-8000-000000000002','Sender'),
 ('a1000000-0000-4000-8000-000000000003','Recipient'),('a1000000-0000-4000-8000-000000000004','Other'),
 ('a1000000-0000-4000-8000-000000000005','Delete Subject'),('a1000000-0000-4000-8000-000000000006','Delete Predictor');
insert into public.admin_operators(user_id) values('a1000000-0000-4000-8000-000000000001');
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('a3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','Sender Circle');
insert into public.circle_memberships(circle_id,user_id,role,status) values
 ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','owner','active');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,recipient_email_encrypted,recipient_label,relationship_label,token_hash,state,expires_at)
values('a4000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','email',repeat('e',64),'cipher','Recipient','Friend',repeat('t',64),'created',now()+interval '30 days');
create temporary table anonymous_report as select public.create_abuse_report(null,repeat('t',64),'unwanted_invitation',true) id;
select isnt((select id from anonymous_report),null,'an email recipient can report without exposing account existence');
select is((select count(*)::integer from public.sender_blocks where blocked_sender_user_id='a1000000-0000-4000-8000-000000000002' and blocker_email_hash=repeat('e',64)),1,'report blocks the exact sender-email relationship');
select is((select reason from public.email_suppressions where recipient_email_hash=repeat('e',64)),'abuse','abuse block suppresses later non-security email');
select throws_ok($$insert into public.invitations(circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,recipient_email_encrypted,recipient_label,relationship_label,token_hash,state,expires_at) values('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','email',repeat('e',64),'cipher2','Recipient','Friend',repeat('u',64),'created',now()+interval '30 days')$$,'42501','invitation unavailable','blocked email relationship cannot be bypassed');

insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,expires_at)
values('a4000000-0000-4000-8000-000000000002','a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','claimable_link',repeat('v',64),'created',now()+interval '7 days');
select public.create_abuse_report('a1000000-0000-4000-8000-000000000003',repeat('v',64),'harassment',true);
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,expires_at)
values('a4000000-0000-4000-8000-000000000003','a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','claimable_link',repeat('w',64),'created',now()+interval '7 days');
select throws_ok($$update public.invitations set state='claimed',accepted_user_id='a1000000-0000-4000-8000-000000000003',acceptance_policy_version='pair-mutual-v1',claimed_at=now() where id='a4000000-0000-4000-8000-000000000003'$$,'42501','invitation unavailable','blocked verified account cannot claim another sender link');
select lives_ok($$select public.review_abuse_report('a1000000-0000-4000-8000-000000000001',(select id from anonymous_report),'actioned','blocked','confirmed unwanted invitation')$$,'allowlisted admin can review report');
select is((select status from public.abuse_reports where id=(select id from anonymous_report)),'actioned','report review status is auditable');
select is((select count(*)::integer from public.admin_audit_events where action='review_abuse_report'),1,'review keeps actor, target, reason, and time');

set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000003',true);
select is((select count(*)::integer from public.abuse_reports),1,'reporter RLS returns only their own report');
reset role;

select is(public.consume_rate_limit('auth_request',repeat('a',64),2,900),1,'rate counter accepts first attempt');
select is(public.consume_rate_limit('auth_request',repeat('a',64),2,900),2,'rate counter accepts boundary attempt');
select throws_ok($$select public.consume_rate_limit('auth_request',repeat('a',64),2,900)$$,'54000','rate limit reached','rate counter rejects excess attempt');
select is((select count(*)::integer from public.rate_limit_counters where subject_hash=repeat('a',64)),1,'only a keyed hash and count are retained');

insert into public.guest_sessions(id,cookie_hash,age_16_confirmed_at,expires_at) values('a9000000-0000-4000-8000-000000000001',repeat('g',64),now()-interval '31 days',now()-interval '1 day');
insert into public.play_runs(id,question_set_id,guest_session_id,entry_type,status,current_position,completed_at) values
 ('a2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','direct','completed',10,now()-interval '30 days');
insert into public.self_responses(play_run_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
values('a2000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','hs01_stranger_caused_v1',1,'direct','A','A','a5000000-0000-4000-8000-000000000001');
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,recipient_email_encrypted,recipient_label,relationship_label,token_hash,state,expires_at,revoked_at)
values('a4000000-0000-4000-8000-000000000004','a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','email',repeat('r',64),'oldcipher','Old','Other',repeat('x',64),'revoked',now()-interval '100 days',now()-interval '91 days');
insert into public.email_events(user_id,message_type,recipient_email_hash,status,created_at) values('a1000000-0000-4000-8000-000000000002','old_notice',repeat('o',64),'sent',now()-interval '91 days');
select lives_ok($$select public.run_retention('a1000000-0000-4000-8000-000000000001','scheduled retention test')$$,'allowlisted retention completes');
select is((select count(*)::integer from public.guest_sessions where id='a9000000-0000-4000-8000-000000000001'),0,'expired unclaimed guest is deleted');
select is((select count(*)::integer from public.self_responses where play_run_id='a2000000-0000-4000-8000-000000000001'),0,'expired guest raw answers are deleted through the protected immutability exception');
select is((select count(*)::integer from public.invitations where id='a4000000-0000-4000-8000-000000000004'),0,'90-day terminal invitation is deleted');
select is((select count(*)::integer from public.email_events where message_type='old_notice'),0,'90-day raw email event is deleted');
select is((select guest_sessions_deleted from public.retention_runs order by created_at desc limit 1),1,'retention run records exact counts');

insert into public.guest_sessions(id,cookie_hash,claimed_by_user_id,claimed_at,expires_at) values
 ('a9000000-0000-4000-8000-000000000005',repeat('d',64),'a1000000-0000-4000-8000-000000000005',now(),now()+interval '1 day');
insert into public.play_runs(id,question_set_id,user_id,guest_session_id,entry_type,status,current_position,completed_at) values
 ('a2000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000005','a9000000-0000-4000-8000-000000000005','direct','completed',10,now());
insert into public.self_responses(play_run_id,user_id,guest_session_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
values('a2000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005','a9000000-0000-4000-8000-000000000005','hs01_stranger_caused_v1',1,'direct','A','A','a5000000-0000-4000-8000-000000000005');
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('a3000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005','Delete Circle');
insert into public.circle_memberships(circle_id,user_id,role,status) values
 ('a3000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005','owner','active');
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at)
values('a4000000-0000-4000-8000-000000000005','a3000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005','claimable_link',repeat('y',64),'started','a1000000-0000-4000-8000-000000000004','pair-mutual-v1',now()+interval '1 day',now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('a3000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000004','a4000000-0000-4000-8000-000000000005','predictor','active');
insert into public.play_runs(id,question_set_id,user_id,entry_type,source_invitation_id,status,current_position) values
 ('a2000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000004','claimable_link','a4000000-0000-4000-8000-000000000005','playing',1);
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
values('a2000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004','hs01_stranger_caused_v1',1,'invited_combined','A','A','a5000000-0000-4000-8000-000000000004');
insert into public.account_deletion_jobs(id,user_id) values('a7000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005');
select lives_ok($$select public.prepare_account_deletion('a1000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000005','verified subject request')$$,'subject application data can be removed');
select ok((select deleted_at is not null and display_name='Deleted player' from public.profiles where user_id='a1000000-0000-4000-8000-000000000005'),'profile is immediately inaccessible and anonymized');
select is((select count(*)::integer from public.play_runs where id='a2000000-0000-4000-8000-000000000005'),0,'deleted subject own raw run is removed');
select is((select count(*)::integer from public.circles where id='a3000000-0000-4000-8000-000000000005'),0,'deleted subject Circle and private invitation graph are removed');
select ok((select source_invitation_id is null from public.play_runs where id='a2000000-0000-4000-8000-000000000004'),'other player own self run survives without deleted-subject linkage');
select lives_ok($$select public.complete_account_deletion('a1000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000005','auth soft deletion verified')$$,'two-phase processor completes only after auth step');
select is((select status::text from public.account_deletion_jobs where id='a7000000-0000-4000-8000-000000000005'),'completed','completed deletion remains auditable');

select * from finish();
rollback;
