begin;
select plan(37);

select ok(not has_function_privilege('authenticated','public.create_invitation(uuid,uuid,public.invitation_channel,text,text,text,uuid,text)','EXECUTE'),'browser cannot create invitations directly');
select ok(has_function_privilege('service_role','public.accept_invitation(text,uuid,text,text)','EXECUTE'),'service mediates acceptance');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='invitations' and column_name='recipient_label'),0,'recipient label is absent from the invitation schema');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='invitations' and column_name='relationship_label'),0,'relationship label is absent from the invitation schema');
select is((select count(*)::integer from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='relationship_label'),0,'relationship label enum is removed');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('b1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject@local',now(),now(),now()),
 ('b1000000-0000-4000-8000-000000000002','authenticated','authenticated','first@local',now(),now(),now()),
 ('b1000000-0000-4000-8000-000000000003','authenticated','authenticated','second@local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('b1000000-0000-4000-8000-000000000001','Subject'),('b1000000-0000-4000-8000-000000000002','First'),('b1000000-0000-4000-8000-000000000003','Second');
insert into public.play_runs(id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('b2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','direct','completed',10,now());

create temporary table link_one as select * from public.create_invitation(
 'b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,repeat('1',64),'b3000000-0000-4000-8000-000000000001','pair-mutual-v1');
select ok((select not already_created from link_one),'first link is newly created');
select is((select count(*)::integer from public.circles),1,'first invitation creates exact-set Personal Circle');
select is((select role::text from public.circle_memberships where user_id='b1000000-0000-4000-8000-000000000001'),'owner','subject gets owner membership');
select is((select token_hash from public.invitations where id=(select invitation_id from link_one)),repeat('1',64),'only supplied token hash is persisted');
select is((select state::text from public.invitations where id=(select invitation_id from link_one)),'created','link begins created, not shared or claimed');
select ok((select expires_at between now()+interval '6 days 23 hours' and now()+interval '7 days 1 hour' from public.invitations where id=(select invitation_id from link_one)),'claimable link expires in seven days');
select is((select count(*)::integer from public.consent_events where invitation_id=(select invitation_id from link_one) and scope='pair_mutual_visibility' and value),1,'creation records subject mutual-visibility acceptance');

create temporary table link_retry as select * from public.create_invitation(
 'b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,repeat('1',64),'b3000000-0000-4000-8000-000000000001','pair-mutual-v1');
select ok((select already_created from link_retry),'creation idempotency returns original invitation');
select is((select invitation_id from link_retry),(select invitation_id from link_one),'idempotent retry returns exact row');

create temporary table link_two as select * from public.create_invitation('b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,repeat('2',64),'b3000000-0000-4000-8000-000000000002','pair-mutual-v1');
create temporary table link_three as select * from public.create_invitation('b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,repeat('3',64),'b3000000-0000-4000-8000-000000000003','pair-mutual-v1');
select throws_ok($$select * from public.create_invitation('b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,repeat('4',64),gen_random_uuid(),'pair-mutual-v1')$$,'54000','three live claimable links already exist','three-live unclaimed-link cap is transactional');
select throws_ok($$select * from public.accept_invitation(repeat('3',64),'b1000000-0000-4000-8000-000000000001',repeat('s',64),'pair-mutual-v1')$$,'42501','subject cannot claim own invitation','subject cannot claim own link');

create temporary table accepted_link as select * from public.accept_invitation(repeat('1',64),'b1000000-0000-4000-8000-000000000002',repeat('f',64),'pair-mutual-v1');
select is((select invitation_state::text from accepted_link),'claimed','verified first acceptance advances to claimed');
select is((select role::text from public.circle_memberships where user_id='b1000000-0000-4000-8000-000000000002'),'predictor','acceptance creates predictor membership atomically');
select is((select count(*)::integer from public.consent_events where user_id='b1000000-0000-4000-8000-000000000002' and scope='pair_mutual_visibility' and value),1,'recipient separately accepts mutual visibility');
select ok((select already_accepted from public.accept_invitation(repeat('1',64),'b1000000-0000-4000-8000-000000000002',repeat('f',64),'pair-mutual-v1')),'same account reopening is idempotent');
select throws_ok($$select * from public.accept_invitation(repeat('1',64),'b1000000-0000-4000-8000-000000000003',repeat('e',64),'pair-mutual-v1')$$,'55000','challenge already claimed','later claimable-link racer loses safely');

select public.record_invitation_share_action((select invitation_id from link_one),'b1000000-0000-4000-8000-000000000001','link_copied','test');
select is((select state::text from public.invitations where id=(select invitation_id from link_one)),'claimed','local copy receipt never changes lifecycle');
select is((select count(*)::integer from public.invitation_share_actions where invitation_id=(select invitation_id from link_one)),1,'copy receipt stores only directly observed action');

create temporary table email_one as select * from public.create_invitation(
 'b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','email',repeat('e',64),'cipher.one',repeat('5',64),'b3000000-0000-4000-8000-000000000005','pair-mutual-v1');
select ok((select expires_at between now()+interval '29 days 23 hours' and now()+interval '30 days 1 hour' from public.invitations where id=(select invitation_id from email_one)),'email invitation expires in thirty days');
select is((select status::text from public.email_events where invitation_id=(select invitation_id from email_one)),'queued','email delivery evidence begins separately queued');
select throws_ok($$select * from public.accept_invitation(repeat('5',64),'b1000000-0000-4000-8000-000000000003',repeat('x',64),'pair-mutual-v1')$$,'42501','use the invited email address','forwarded email with wrong verified identity reveals no subject data');
select is((select invitation_state::text from public.accept_invitation(repeat('5',64),'b1000000-0000-4000-8000-000000000003',repeat('e',64),'pair-mutual-v1')),'claimed','matching normalized email hash accepts');
select is(public.decline_invitation(repeat('5',64),'b1000000-0000-4000-8000-000000000003',repeat('e',64))::text,'declined','bound recipient can decline terminally');
select is((select status::text from public.circle_memberships where user_id='b1000000-0000-4000-8000-000000000003'),'left','decline closes only recipient membership');
select is(public.revoke_invitation((select invitation_id from link_one),'b1000000-0000-4000-8000-000000000001')::text,'revoked','owner can revoke claimed link');
select is((select status::text from public.circle_memberships where user_id='b1000000-0000-4000-8000-000000000002'),'removed','revoke removes social access without deleting self data');

update public.invitations set created_at=now()-interval '49 hours' where id=(select invitation_id from email_one);
select throws_ok($$select public.reserve_invitation_reminder((select invitation_id from email_one),'b1000000-0000-4000-8000-000000000001')$$,'55000','reminder is not eligible','declined invitation cannot receive reminder');
update public.invitations set expires_at=now()-interval '1 minute' where id=(select invitation_id from link_two);
select is(public.expire_due_invitations(),1,'expiry reconciliation transitions one due invitation');
select is((select state::text from public.invitations where id=(select invitation_id from link_two)),'expired','expired state is canonical and terminal');

select public.record_email_provider_event((select invitation_id from email_one),'provider-1','bounced',1);
select is((select reason from public.email_suppressions where recipient_email_hash=repeat('e',64)),'bounced','permanent bounce suppresses later non-security sends');
select is((select state::text from public.invitations where id=(select invitation_id from email_one)),'declined','delivery event never rewrites invitation lifecycle');

insert into public.invitations(circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,recipient_email_encrypted,token_hash,state,expires_at,creation_idempotency_key)
select (select circle_id from link_one),'b1000000-0000-4000-8000-000000000001','b1000000-0000-4000-8000-000000000001','email',md5(n::text),'cipher.'||n,encode(extensions.digest(convert_to('rate'||n,'UTF8'),'sha256'),'hex'),'created',now()+interval '30 days',gen_random_uuid()
from generate_series(1,17)n;
select throws_ok($$select * from public.create_invitation('b1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','email',repeat('z',64),'cipher.z',repeat('z',64),gen_random_uuid(),'pair-mutual-v1')$$,'54000','invitation rate limit reached','rolling 24-hour limit rejects invitation 21');

select * from finish(); rollback;
