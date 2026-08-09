create table public.abuse_reports (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references public.invitations(id),
  reporter_user_id uuid references auth.users(id) on delete set null,
  reported_user_id uuid references auth.users(id) on delete set null,
  category text not null check (category in ('unwanted_invitation','harassment','impersonation','privacy','automation','other')),
  block_requested boolean not null default false,
  status text not null default 'open' check (status in ('open','reviewed','actioned','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  resolution_code text check (resolution_code is null or resolution_code in ('warned','blocked','removed','no_violation','duplicate')),
  check (invitation_id is not null or reporter_user_id is not null)
);

create table public.sender_blocks (
  id uuid primary key default gen_random_uuid(),
  blocked_sender_user_id uuid not null references auth.users(id),
  blocker_user_id uuid references auth.users(id) on delete cascade,
  blocker_email_hash text,
  source_report_id uuid not null references public.abuse_reports(id),
  created_at timestamptz not null default now(),
  check (num_nonnulls(blocker_user_id,blocker_email_hash)>=1)
);
create unique index sender_blocks_user_unique on public.sender_blocks(blocked_sender_user_id,blocker_user_id) where blocker_user_id is not null;
create unique index sender_blocks_email_unique on public.sender_blocks(blocked_sender_user_id,blocker_email_hash) where blocker_email_hash is not null;

create table public.rate_limit_counters (
  action text not null check (action in ('guest_create','auth_request','auth_confirm','invite_preview','invite_accept','answer_write','ai_checkpoint')),
  subject_hash text not null check (char_length(subject_hash)=64),
  window_started_at timestamptz not null,
  attempts integer not null check (attempts>0),
  primary key(action,subject_hash,window_started_at)
);

create table public.retention_runs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id),
  guest_sessions_deleted integer not null,
  terminal_invitations_deleted integer not null,
  email_events_deleted integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.abuse_reports enable row level security;
alter table public.sender_blocks enable row level security;
alter table public.rate_limit_counters enable row level security;
alter table public.retention_runs enable row level security;
revoke all on public.abuse_reports,public.sender_blocks,public.rate_limit_counters,public.retention_runs from anon,authenticated;
grant select on public.abuse_reports to authenticated;
grant all on public.abuse_reports,public.sender_blocks,public.rate_limit_counters,public.retention_runs to service_role;
create policy abuse_reports_own on public.abuse_reports for select to authenticated using (reporter_user_id=auth.uid());

create function public.consume_rate_limit(p_action text,p_subject_hash text,p_limit integer,p_window_seconds integer)
returns integer language plpgsql security definer set search_path='' as $$
declare bucket timestamptz; current_attempts integer;
begin
  if p_limit<1 or p_window_seconds<1 or char_length(p_subject_hash)<>64 then raise exception 'invalid rate limit' using errcode='22023'; end if;
  bucket=to_timestamp(floor(extract(epoch from now())/p_window_seconds)*p_window_seconds);
  perform pg_advisory_xact_lock(hashtextextended(p_action||':'||p_subject_hash||':'||bucket::text,0));
  insert into public.rate_limit_counters(action,subject_hash,window_started_at,attempts) values(p_action,p_subject_hash,bucket,1)
  on conflict(action,subject_hash,window_started_at) do update set attempts=public.rate_limit_counters.attempts+1
  returning attempts into current_attempts;
  if current_attempts>p_limit then raise exception 'rate limit reached' using errcode='54000'; end if;
  delete from public.rate_limit_counters where window_started_at<now()-interval '2 days';
  return current_attempts;
end; $$;
revoke all on function public.consume_rate_limit(text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,text,integer,integer) to service_role;

create function public.create_abuse_report(p_reporter_user_id uuid,p_invitation_token_hash text,p_category text,p_block_sender boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; report_id uuid; blocker_hash text;
begin
  if p_category not in ('unwanted_invitation','harassment','impersonation','privacy','automation','other') then raise exception 'invalid report category' using errcode='22023'; end if;
  if p_invitation_token_hash is not null then select * into target from public.invitations i where i.token_hash=p_invitation_token_hash; end if;
  if p_invitation_token_hash is not null and not found then raise exception 'invitation unavailable' using errcode='22023'; end if;
  if target.id is null and p_reporter_user_id is null then raise exception 'report identity required' using errcode='42501'; end if;
  if p_reporter_user_id is not null and not exists(select 1 from auth.users u where u.id=p_reporter_user_id) then raise exception 'reporter unavailable' using errcode='42501'; end if;
  insert into public.abuse_reports(invitation_id,reporter_user_id,reported_user_id,category,block_requested)
  values(target.id,p_reporter_user_id,target.subject_user_id,p_category,p_block_sender) returning id into report_id;
  if p_block_sender and target.id is not null then
    blocker_hash=case when target.channel='email' then target.recipient_email_hash end;
    if p_reporter_user_id is not null or blocker_hash is not null then
      insert into public.sender_blocks(blocked_sender_user_id,blocker_user_id,blocker_email_hash,source_report_id)
      values(target.subject_user_id,p_reporter_user_id,blocker_hash,report_id)
      on conflict do nothing;
      insert into public.email_suppressions(recipient_email_hash,reason,source_invitation_id)
      select blocker_hash,'abuse',target.id where blocker_hash is not null on conflict(recipient_email_hash) do nothing;
    end if;
  end if;
  return report_id;
end; $$;
revoke all on function public.create_abuse_report(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.create_abuse_report(uuid,text,text,boolean) to service_role;

create function app_private.enforce_sender_block()
returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='INSERT' and new.channel='email' and exists(select 1 from public.sender_blocks b where b.blocked_sender_user_id=new.subject_user_id and b.blocker_email_hash=new.recipient_email_hash) then
    raise exception 'invitation unavailable' using errcode='42501';
  end if;
  if tg_op='UPDATE' and old.accepted_user_id is null and new.accepted_user_id is not null and exists(select 1 from public.sender_blocks b where b.blocked_sender_user_id=new.subject_user_id and b.blocker_user_id=new.accepted_user_id) then
    raise exception 'invitation unavailable' using errcode='42501';
  end if;
  return new;
end; $$;
create trigger invitations_sender_block before insert or update of accepted_user_id on public.invitations for each row execute function app_private.enforce_sender_block();

create function public.review_abuse_report(p_actor_user_id uuid,p_report_id uuid,p_status text,p_resolution_code text,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform app_private.require_admin(p_actor_user_id);
  if p_status not in ('reviewed','actioned','dismissed') or char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'invalid abuse review' using errcode='22023'; end if;
  update public.abuse_reports set status=p_status,reviewed_at=now(),reviewed_by=p_actor_user_id,resolution_code=p_resolution_code where id=p_report_id;
  if not found then raise exception 'report unavailable' using errcode='22023'; end if;
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason) values(p_actor_user_id,'review_abuse_report','abuse_report',p_report_id::text,p_reason);
  return jsonb_build_object('ok',true,'report_id',p_report_id,'status',p_status);
end; $$;
revoke all on function public.review_abuse_report(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.review_abuse_report(uuid,uuid,text,text,text) to service_role;

create function app_private.deletion_mode()
returns boolean language sql stable set search_path='' as $$ select coalesce(current_setting('app.deletion_mode',true),'')='on' $$;

create or replace function app_private.prevent_locked_record_changes()
returns trigger language plpgsql set search_path='' as $$
begin
  if app_private.deletion_mode() and tg_op='DELETE' then return old; end if;
  raise exception 'locked response records are immutable' using errcode='55000';
end; $$;
create or replace function app_private.prevent_prediction_assignment_changes()
returns trigger language plpgsql set search_path='' as $$
begin
  if app_private.deletion_mode() and tg_op='DELETE' then return old; end if;
  raise exception 'locked response records are immutable' using errcode='55000';
end; $$;
create or replace function app_private.prevent_self_response_answer_changes()
returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='DELETE' then
    if app_private.deletion_mode() then return old; end if;
    raise exception 'locked response records are immutable' using errcode='55000';
  end if;
  if (to_jsonb(new)-array['user_id','aggregate_eligible'])<>(to_jsonb(old)-array['user_id','aggregate_eligible'])
    or (old.user_id is not null and new.user_id is distinct from old.user_id) then raise exception 'locked response records are immutable' using errcode='55000'; end if;
  return new;
end; $$;
create or replace function app_private.prevent_ai_prediction_content_changes()
returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='DELETE' then
    if app_private.deletion_mode() then return old; end if;
    raise exception 'locked response records are immutable' using errcode='55000';
  end if;
  if (to_jsonb(new)-'subject_user_id')<>(to_jsonb(old)-'subject_user_id')
    or (old.subject_user_id is not null and new.subject_user_id is distinct from old.subject_user_id) then raise exception 'locked response records are immutable' using errcode='55000'; end if;
  return new;
end; $$;

create function public.prepare_account_deletion(p_actor_user_id uuid,p_job_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare job public.account_deletion_jobs%rowtype; owned_circles uuid[]; related_invites uuid[]; owned_runs uuid[]; manifest_ids uuid[]; snapshot_ids uuid[];
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'specific reason required' using errcode='22023'; end if;
  select * into job from public.account_deletion_jobs j where j.id=p_job_id and j.status in ('requested','processing') for update;
  if not found then raise exception 'deletion job unavailable' using errcode='22023'; end if;
  perform set_config('app.deletion_mode','on',true);
  select coalesce(array_agg(id),'{}') into owned_circles from public.circles where subject_user_id=job.user_id;
  select coalesce(array_agg(id),'{}') into related_invites from public.invitations where subject_user_id=job.user_id or accepted_user_id=job.user_id;
  select coalesce(array_agg(id),'{}') into owned_runs from public.play_runs where user_id=job.user_id;
  update public.play_runs set aggregate_eligible=false where id=any(owned_runs);
  update public.self_responses set aggregate_eligible=false where play_run_id=any(owned_runs);
  select coalesce(array_agg(id),'{}') into snapshot_ids from public.result_score_snapshots where (scope='personal' and scope_id=any(owned_runs)) or (scope='pair' and scope_id=any(related_invites)) or (scope='circle' and scope_id=any(owned_circles));
  select coalesce(array_agg(base_rate_manifest_id),'{}') into manifest_ids from public.result_score_snapshots where id=any(snapshot_ids);
  delete from public.result_score_snapshots where id=any(snapshot_ids);
  delete from public.base_rate_manifests where id=any(manifest_ids);
  delete from public.friend_predictions where subject_user_id=job.user_id or predictor_user_id=job.user_id or invitation_id=any(related_invites);
  delete from public.invited_round_presentations where subject_user_id=job.user_id or predictor_user_id=job.user_id or invitation_id=any(related_invites);
  update public.play_runs set source_invitation_id=null where source_invitation_id=any(related_invites);
  update public.invitations set state='revoked',revoked_at=now() where accepted_user_id=job.user_id and state in ('created','claimed','started');
  delete from public.result_ready_notifications where invitation_id=any(related_invites);
  delete from public.invitation_share_actions where invitation_id=any(related_invites);
  delete from public.email_events where invitation_id=any(related_invites);
  delete from public.consent_events where invitation_id=any(related_invites) or circle_id=any(owned_circles);
  delete from public.circle_memberships where user_id=job.user_id or circle_id=any(owned_circles);
  delete from public.invitations where circle_id=any(owned_circles);
  delete from public.circles where id=any(owned_circles);
  delete from public.ai_predictions where play_run_id=any(owned_runs);
  delete from public.ai_prediction_batches where play_run_id=any(owned_runs);
  delete from public.self_responses where play_run_id=any(owned_runs);
  delete from public.dilemma_presentations where play_run_id=any(owned_runs);
  delete from public.play_runs where id=any(owned_runs);
  delete from public.guest_claims where user_id=job.user_id;
  delete from public.prediction_profiles where user_id=job.user_id or guest_session_id in (select id from public.guest_sessions where claimed_by_user_id=job.user_id);
  delete from public.guest_sessions where claimed_by_user_id=job.user_id;
  update public.profiles set display_name='Deleted player',transactional_result_emails=false,named_circle_sharing_default=false,deleted_at=coalesce(deleted_at,now()) where user_id=job.user_id;
  update public.analytics_events set pseudonymous_user_id=null where pseudonymous_user_id=job.user_id;
  update public.account_deletion_jobs set status='processing',error_code=null where id=job.id;
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason) values(p_actor_user_id,'prepare_account_deletion','account_deletion_job',job.id::text,p_reason);
  return jsonb_build_object('ok',true,'job_id',job.id,'user_id',job.user_id);
end; $$;

create function public.complete_account_deletion(p_actor_user_id uuid,p_job_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'specific reason required' using errcode='22023'; end if;
  update public.account_deletion_jobs set status='completed',completed_at=now(),error_code=null where id=p_job_id and status='processing';
  if not found then raise exception 'processing deletion job required' using errcode='55000'; end if;
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason) values(p_actor_user_id,'complete_account_deletion','account_deletion_job',p_job_id::text,p_reason);
  return jsonb_build_object('ok',true,'job_id',p_job_id);
end; $$;

create function public.run_retention(p_actor_user_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare guests uuid[]; runs uuid[]; profiles uuid[]; snapshots uuid[]; manifests uuid[]; invites uuid[]; guest_count integer; invite_count integer; email_count integer; run_id uuid;
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'specific reason required' using errcode='22023'; end if;
  perform set_config('app.deletion_mode','on',true);
  select coalesce(array_agg(id),'{}') into guests from public.guest_sessions where claimed_by_user_id is null and expires_at<now();
  guest_count=cardinality(guests);
  select coalesce(array_agg(id),'{}') into runs from public.play_runs where guest_session_id=any(guests);
  select coalesce(array_agg(id),'{}') into profiles from public.prediction_profiles where guest_session_id=any(guests);
  select coalesce(array_agg(id),'{}') into snapshots from public.result_score_snapshots where scope='personal' and scope_id=any(runs);
  select coalesce(array_agg(base_rate_manifest_id),'{}') into manifests from public.result_score_snapshots where id=any(snapshots);
  delete from public.result_score_snapshots where id=any(snapshots);
  delete from public.base_rate_manifests where id=any(manifests);
  delete from public.ai_predictions where play_run_id=any(runs);
  delete from public.ai_prediction_batches where play_run_id=any(runs);
  delete from public.self_responses where play_run_id=any(runs);
  delete from public.dilemma_presentations where play_run_id=any(runs);
  delete from public.play_runs where id=any(runs);
  delete from public.prediction_profiles where id=any(profiles);
  delete from public.guest_sessions where id=any(guests);
  select coalesce(array_agg(id),'{}') into invites from public.invitations where state in ('declined','revoked','expired') and greatest(coalesce(declined_at,'-infinity'),coalesce(revoked_at,'-infinity'),expires_at)<now()-interval '90 days';
  invite_count=cardinality(invites);
  update public.play_runs set source_invitation_id=null where source_invitation_id=any(invites);
  delete from public.friend_predictions where invitation_id=any(invites);
  delete from public.invited_round_presentations where invitation_id=any(invites);
  delete from public.result_ready_notifications where invitation_id=any(invites);
  delete from public.invitation_share_actions where invitation_id=any(invites);
  delete from public.email_events where invitation_id=any(invites);
  delete from public.consent_events where invitation_id=any(invites);
  delete from public.circle_memberships where source_invitation_id=any(invites);
  delete from public.invitations where id=any(invites);
  delete from public.email_events where created_at<now()-interval '90 days'; get diagnostics email_count=row_count;
  insert into public.retention_runs(actor_user_id,guest_sessions_deleted,terminal_invitations_deleted,email_events_deleted,reason)
  values(p_actor_user_id,guest_count,invite_count,email_count,p_reason);
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason) values(p_actor_user_id,'run_retention','retention','expired',p_reason);
  return jsonb_build_object('ok',true,'guest_sessions_deleted',guest_count,'terminal_invitations_deleted',invite_count,'email_events_deleted',email_count);
end; $$;

do $$ declare signature text; begin foreach signature in array array[
  'public.prepare_account_deletion(uuid,uuid,text)','public.complete_account_deletion(uuid,uuid,text)','public.run_retention(uuid,text)'
] loop execute format('revoke all on function %s from public,anon,authenticated',signature); execute format('grant execute on function %s to service_role',signature); end loop; end $$;

create or replace function app_private.capture_operational_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare invitation_row public.invitations%rowtype; circle_row public.circles%rowtype;
begin
  if tg_table_name='invitation_share_actions' then
    select * into invitation_row from public.invitations i where i.id=new.invitation_id;
    select * into circle_row from public.circles c where c.id=invitation_row.circle_id;
    perform public.record_product_event('invite_share_action_recorded',new.actor_user_id,null,circle_row.question_set_id,null,jsonb_build_object('action',new.action,'channel',invitation_row.channel));
  elsif tg_table_name='email_events' then
    if new.invitation_id is not null then
      select * into invitation_row from public.invitations i where i.id=new.invitation_id;
      select * into circle_row from public.circles c where c.id=invitation_row.circle_id;
      perform public.record_product_event('invite_delivery_updated',new.user_id,null,circle_row.question_set_id,null,jsonb_build_object('status',new.status,'message_type',new.message_type));
    end if;
  elsif tg_table_name='consent_events' then
    perform public.record_product_event('consent_changed',new.user_id,null,null,null,jsonb_build_object('scope',new.scope,'enabled',new.value));
  elsif tg_table_name='account_deletion_jobs' then
    perform public.record_product_event('account_deletion_requested',new.user_id,null,null,null,'{}');
  end if;
  return new;
end; $$;
