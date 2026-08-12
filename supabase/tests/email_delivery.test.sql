begin;
select plan(33);

select has_table('public', 'email_provider_events', 'provider webhook receipts have a durable deduplication table');
select ok(not has_table_privilege('authenticated', 'public.email_provider_events', 'SELECT'), 'browser roles cannot read provider events');
select ok(not has_function_privilege('authenticated', 'public.begin_email_delivery(uuid,text)', 'EXECUTE'), 'browser roles cannot claim email delivery');
select ok(has_function_privilege('service_role', 'public.record_email_webhook_event(text,text,text,timestamptz)', 'EXECUTE'), 'service role can record verified provider events');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('71000000-0000-4000-8000-000000000001','authenticated','authenticated','owner@email.local',now(),now(),now()),
 ('71000000-0000-4000-8000-000000000002','authenticated','authenticated','friend@email.local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('71000000-0000-4000-8000-000000000001','Owner'),
 ('71000000-0000-4000-8000-000000000002','Friend');
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('72000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','Email Circle');
insert into public.invitations
  (id,circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,recipient_email_encrypted,token_hash,state,expires_at,created_at,creation_idempotency_key)
values
  ('73000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','email',repeat('a',64),'cipher',repeat('b',64),'created',now()+interval '30 days',now()-interval '49 hours','74000000-0000-4000-8000-000000000001');
insert into public.email_events(user_id,invitation_id,message_type,recipient_email_hash,status,attempt)
values('71000000-0000-4000-8000-000000000001','73000000-0000-4000-8000-000000000001','invitation',repeat('a',64),'queued',1);

create temporary table first_claim as
select * from public.begin_email_delivery(
  (select id from public.email_events where invitation_id='73000000-0000-4000-8000-000000000001' and message_type='invitation'),
  repeat('a',64)
);
select is((select delivery_attempt from first_claim), 1, 'the queued invitation is claimed once');
select is((select idempotency_key from first_claim), 'trolley/invitation/73000000-0000-4000-8000-000000000001/1', 'delivery derives a stable business idempotency key');
select is((select status::text from public.email_events where invitation_id='73000000-0000-4000-8000-000000000001'), 'sending', 'claim moves the existing row to sending');
select is((select count(*)::integer from public.begin_email_delivery((select email_event_id from first_claim),repeat('a',64))), 0, 'a concurrent claimant cannot send the same attempt');

select public.complete_email_delivery((select email_event_id from first_claim),'failed',null,repeat('a',64));
select is((select status::text from public.email_events where invitation_id='73000000-0000-4000-8000-000000000001'), 'failed', 'transport failure is durable and truthful');
create temporary table invitation_retry as
select * from public.reserve_invitation_email_retry(
  '73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',repeat('c',64)
);
select is((select delivery_attempt from invitation_retry), 2, 'a failed invitation receives one new attempt');
select is((select token_hash from public.invitations where id='73000000-0000-4000-8000-000000000001'), repeat('c',64), 'invitation retry safely rotates the unsent token');
select is((select count(*)::integer from public.email_events where invitation_id='73000000-0000-4000-8000-000000000001' and message_type='invitation'), 2, 'retry preserves one row per attempt');
select * from public.begin_email_delivery((select email_event_id from invitation_retry),repeat('a',64));
select public.complete_email_delivery((select email_event_id from invitation_retry),'sent','resend-invitation-2',repeat('a',64));
select ok((select sent_at is not null from public.invitations where id='73000000-0000-4000-8000-000000000001'), 'successful transport marks the invitation sent');
select is((select count(*)::integer from public.reserve_invitation_email_retry('73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001',repeat('d',64))), 0, 'a successful invitation cannot be retried');

create temporary table reminder_one as
select * from public.reserve_invitation_reminder('73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001');
select is((select delivery_attempt from reminder_one), 1, 'eligible reminder reserves attempt one');
select * from public.begin_email_delivery((select email_event_id from reminder_one),repeat('a',64));
select public.complete_email_delivery((select email_event_id from reminder_one),'failed',null,repeat('a',64));
create temporary table reminder_two as
select * from public.reserve_invitation_reminder('73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001');
select is((select delivery_attempt from reminder_two), 2, 'a failed reminder receives the bounded second attempt');
select is((select email_event_id from public.reserve_invitation_reminder('73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001')),(select email_event_id from reminder_two),'duplicate reminder requests reuse the queued retry');
select * from public.begin_email_delivery((select email_event_id from reminder_two),repeat('a',64));
select public.complete_email_delivery((select email_event_id from reminder_two),'sent','resend-reminder-2',repeat('a',64));
select ok((select reminder_sent_at is not null from public.invitations where id='73000000-0000-4000-8000-000000000001'), 'successful reminder becomes terminal');
select throws_ok(
  $$select * from public.reserve_invitation_reminder('73000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001')$$,
  '55000','reminder is not eligible','a successful reminder cannot be sent twice'
);

select ok(public.record_email_webhook_event('webhook-delivered','resend-invitation-2','email.delivered',now()), 'delivered webhook advances the matching send');
select is((select status::text from public.email_events where provider_message_id='resend-invitation-2'), 'delivered', 'provider delivery is stored on the existing attempt');
select ok(not public.record_email_webhook_event('webhook-delivered','resend-invitation-2','email.delivered',now()), 'duplicate provider event is ignored');
select is((select count(*)::integer from public.email_provider_events where provider_event_id='webhook-delivered'), 1, 'duplicate provider event has one receipt');
select ok(not public.record_email_webhook_event('webhook-old-sent','resend-invitation-2','email.sent',now()-interval '1 minute'), 'out-of-order weaker status is ignored');
select is((select status::text from public.email_events where provider_message_id='resend-invitation-2'), 'delivered', 'out-of-order event cannot regress delivery');
select ok(public.record_email_webhook_event('webhook-complaint','resend-invitation-2','email.complained',now()+interval '1 second'), 'complaint advances a delivered email terminally');
select is((select reason from public.email_suppressions where recipient_email_hash=repeat('a',64)), 'complained', 'complaint suppresses later non-security email');
select ok(not public.record_email_webhook_event('webhook-unknown','unknown-message','email.failed',now()), 'unknown provider message is recorded without mutating delivery');

insert into public.invitations
  (id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at)
values
  ('73000000-0000-4000-8000-000000000002','72000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','71000000-0000-4000-8000-000000000001','claimable_link',repeat('e',64),'completed','71000000-0000-4000-8000-000000000002','pair-choices-v1',now()+interval '1 day',now(),now(),now());
create temporary table result_one as select * from public.reserve_result_ready_notification('73000000-0000-4000-8000-000000000002');
select public.complete_result_ready_notification('73000000-0000-4000-8000-000000000002','failed',null,repeat('f',64));
create temporary table result_two as select * from public.reserve_result_ready_notification('73000000-0000-4000-8000-000000000002');
select is((select delivery_attempt from result_two), 2, 'failed result-ready email reserves a new attempt');
select public.complete_result_ready_notification('73000000-0000-4000-8000-000000000002','sent','resend-result-2',repeat('f',64));
select is((select count(*)::integer from public.reserve_result_ready_notification('73000000-0000-4000-8000-000000000002')), 0, 'successful result-ready email cannot be duplicated');
select ok(public.record_email_webhook_event('webhook-result-failed','resend-result-2','email.failed',now()), 'a later provider failure updates the result-ready delivery');
select is((select status from public.result_ready_notifications where invitation_id='73000000-0000-4000-8000-000000000002'), 'failed', 'provider failure makes the coarse notification reservation retryable');
select is((select delivery_attempt from public.reserve_result_ready_notification('73000000-0000-4000-8000-000000000002')), 3, 'result-ready provider failure receives only the remaining bounded attempt');

select * from finish();
rollback;
