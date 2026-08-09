create table public.result_ready_notifications (
  invitation_id uuid primary key references public.invitations(id),
  recipient_user_id uuid not null references auth.users(id),
  milestone integer check (milestone in (3,5)),
  status text not null check (status in ('queued','sent','failed','suppressed')),
  provider_message_id text,
  reserved_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.result_ready_notifications enable row level security;
revoke all on public.result_ready_notifications from anon, authenticated;
grant all on public.result_ready_notifications to service_role;

create function public.reserve_result_ready_notification(p_invitation_id uuid)
returns table(notification_invitation_id uuid,recipient_user_id uuid,predictor_user_id uuid,milestone integer)
language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; completed_count integer; preference boolean;
begin
  select * into target from public.invitations i where i.id=p_invitation_id and i.state='completed' for update;
  if not found then raise exception 'completed invitation required' using errcode='55000'; end if;
  if exists(select 1 from public.result_ready_notifications n where n.invitation_id=target.id) then return; end if;
  select transactional_result_emails into preference from public.profiles where user_id=target.subject_user_id and deleted_at is null;
  if preference is distinct from true then return; end if;
  select count(*)::integer into completed_count from public.circle_memberships cm
    join public.invitations i on i.id=cm.source_invitation_id and i.state='completed' and i.accepted_user_id=cm.user_id
    where cm.circle_id=target.circle_id and cm.role='predictor' and cm.status='active';
  insert into public.result_ready_notifications(invitation_id,recipient_user_id,milestone,status)
  values(target.id,target.subject_user_id,case when completed_count in (3,5) then completed_count end,'queued');
  return query select target.id,target.subject_user_id,target.accepted_user_id,
    case when completed_count in (3,5) then completed_count end;
end; $$;

create function public.complete_result_ready_notification(p_invitation_id uuid,p_status text,p_provider_message_id text,p_recipient_email_hash text)
returns void language plpgsql security definer set search_path='' as $$
declare target public.result_ready_notifications%rowtype;
begin
  if p_status not in ('sent','failed','suppressed') then raise exception 'invalid notification status' using errcode='22023'; end if;
  select * into target from public.result_ready_notifications n where n.invitation_id=p_invitation_id for update;
  if not found then raise exception 'notification reservation required' using errcode='55000'; end if;
  if target.status<>'queued' then return; end if;
  update public.result_ready_notifications set status=p_status,provider_message_id=p_provider_message_id,completed_at=now()
    where invitation_id=p_invitation_id;
  if p_status<>'suppressed' then
    insert into public.email_events(user_id,invitation_id,message_type,provider_message_id,recipient_email_hash,status,attempt,sent_at,failed_at)
    values(target.recipient_user_id,p_invitation_id,'pair_result_ready',p_provider_message_id,p_recipient_email_hash,
      case when p_status='sent' then 'sent'::public.email_status else 'failed'::public.email_status end,1,
      case when p_status='sent' then now() end,case when p_status='failed' then now() end);
  end if;
end; $$;

revoke all on function public.reserve_result_ready_notification(uuid) from public,anon,authenticated;
revoke all on function public.complete_result_ready_notification(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.reserve_result_ready_notification(uuid) to service_role;
grant execute on function public.complete_result_ready_notification(uuid,text,text,text) to service_role;

create table public.analytics_events (
  id bigint generated always as identity primary key,
  event_name text not null check (event_name in (
    'landing_viewed','mode_selected','humanity_board_viewed','humanity_board_play_clicked','age_confirmed','play_started',
    'warmup_answered','prediction_batch_requested','prediction_batch_completed','dilemma_viewed','self_answer_locked',
    'invited_round_locked','round_reveal_viewed','game_completed','other_mode_offered','other_mode_started','result_tab_viewed',
    'claim_started','claim_completed','invite_created','invite_delivery_updated','invite_share_action_recorded','invite_claimed',
    'invite_started','invite_completed','reminder_sent','circle_threshold_unlocked','recursive_invite_created','public_card_shared',
    'consent_changed','account_deletion_requested'
  )),
  pseudonymous_user_id uuid references auth.users(id) on delete set null,
  pseudonymous_session_id uuid,
  play_run_id uuid references public.play_runs(id) on delete set null,
  question_set_id uuid references public.question_sets(id),
  mode public.trolley_mode,
  question_set_version integer,
  entry_type public.play_entry_type,
  properties jsonb not null default '{}',
  occurred_at timestamptz not null default now(),
  check (jsonb_typeof(properties)='object'),
  check (octet_length(properties::text)<=8192),
  check (properties::text !~* '"(email|invite_token|auth_token|token|display_name|raw_name|open_text|raw_text)"[[:space:]]*:')
);
alter table public.analytics_events enable row level security;
revoke all on public.analytics_events from anon, authenticated;
grant all on public.analytics_events to service_role;
create index analytics_events_name_time_idx on public.analytics_events(event_name,occurred_at);
create index analytics_events_mode_time_idx on public.analytics_events(mode,occurred_at);

create function public.record_product_event(
  p_event_name text,p_user_id uuid,p_play_run_id uuid,p_question_set_id uuid,p_entry_type public.play_entry_type,p_properties jsonb
)
returns bigint language plpgsql security definer set search_path='' as $$
declare event_id bigint; set_row public.question_sets%rowtype;
begin
  if p_question_set_id is not null then select * into set_row from public.question_sets q where q.id=p_question_set_id; end if;
  insert into public.analytics_events(event_name,pseudonymous_user_id,play_run_id,question_set_id,mode,question_set_version,entry_type,properties)
  values(p_event_name,p_user_id,p_play_run_id,p_question_set_id,set_row.mode,set_row.version,p_entry_type,coalesce(p_properties,'{}')) returning id into event_id;
  return event_id;
end; $$;
revoke all on function public.record_product_event(text,uuid,uuid,uuid,public.play_entry_type,jsonb) from public,anon,authenticated;
grant execute on function public.record_product_event(text,uuid,uuid,uuid,public.play_entry_type,jsonb) to service_role;

create function app_private.capture_play_run_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='INSERT' then perform public.record_product_event('play_started',new.user_id,new.id,new.question_set_id,new.entry_type,jsonb_build_object('state',new.status)); end if;
  if tg_op='UPDATE' and old.status is distinct from new.status and new.status='completed' then
    perform public.record_product_event('game_completed',new.user_id,new.id,new.question_set_id,new.entry_type,jsonb_build_object('current_position',new.current_position));
  end if;
  return new;
end; $$;
create trigger play_runs_analytics after insert or update of status on public.play_runs
for each row execute function app_private.capture_play_run_analytics();

create function app_private.capture_response_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare run_row public.play_runs%rowtype;
begin
  select * into run_row from public.play_runs r where r.id=new.play_run_id;
  perform public.record_product_event('self_answer_locked',new.user_id,new.play_run_id,run_row.question_set_id,run_row.entry_type,
    jsonb_build_object('dilemma_id',new.dilemma_id,'dilemma_version',new.dilemma_version,'semantic_option',new.final_option,
      'selection_change_count',new.selection_change_count,'first_selection_ms',new.first_selection_ms,'response_ms',new.response_ms,
      'timing_available',new.response_ms is not null));
  return new;
end; $$;
create trigger self_responses_analytics after insert on public.self_responses
for each row execute function app_private.capture_response_analytics();

create function app_private.capture_direct_view_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare run_row public.play_runs%rowtype;
begin
  if old.first_rendered_at is null and new.first_rendered_at is not null then
    select * into run_row from public.play_runs r where r.id=new.play_run_id;
    perform public.record_product_event('dilemma_viewed',run_row.user_id,new.play_run_id,run_row.question_set_id,run_row.entry_type,
      jsonb_build_object('dilemma_id',new.dilemma_id,'dilemma_version',new.dilemma_version,'position',new.position,
        'option_order_variant',new.option_order_variant,'timer_start_success',true));
  end if;
  if old.reveal_acknowledged_at is null and new.reveal_acknowledged_at is not null then
    select * into run_row from public.play_runs r where r.id=new.play_run_id;
    perform public.record_product_event('round_reveal_viewed',run_row.user_id,new.play_run_id,run_row.question_set_id,run_row.entry_type,
      jsonb_build_object('context','direct','dilemma_id',new.dilemma_id));
  end if;
  return new;
end; $$;
create trigger dilemma_presentations_analytics after update of first_rendered_at,reveal_acknowledged_at on public.dilemma_presentations
for each row execute function app_private.capture_direct_view_analytics();

create function app_private.capture_invited_round_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare run_row public.play_runs%rowtype;
begin
  select * into run_row from public.play_runs r where r.source_invitation_id=new.invitation_id and r.user_id=new.predictor_user_id limit 1;
  if old.locked_at is null and new.locked_at is not null then
    perform public.record_product_event('invited_round_locked',new.predictor_user_id,run_row.id,run_row.question_set_id,run_row.entry_type,
      jsonb_build_object('dilemma_id',new.dilemma_id,'reused_self',new.reused_self_response_id is not null,
        'self_selection_change_count',new.self_selection_change_count,'prediction_selection_change_count',new.prediction_selection_change_count,
        'confidence',new.draft_confidence,'combined_response_ms',new.response_ms,'timing_available',new.response_ms is not null));
  end if;
  if old.reveal_acknowledged_at is null and new.reveal_acknowledged_at is not null then
    perform public.record_product_event('round_reveal_viewed',new.predictor_user_id,run_row.id,run_row.question_set_id,run_row.entry_type,
      jsonb_build_object('context','invited','dilemma_id',new.dilemma_id));
  end if;
  return new;
end; $$;
create trigger invited_round_presentations_analytics after update of locked_at,reveal_acknowledged_at on public.invited_round_presentations
for each row execute function app_private.capture_invited_round_analytics();

create function app_private.capture_ai_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare run_row public.play_runs%rowtype;
begin
  select * into run_row from public.play_runs r where r.id=new.play_run_id;
  perform public.record_product_event('prediction_batch_completed',run_row.user_id,new.play_run_id,run_row.question_set_id,run_row.entry_type,
    jsonb_build_object('checkpoint',new.checkpoint,'model_config_version',new.prompt_version,'model_id',new.model_id,
      'latency_ms',new.latency_ms,'success',new.status='succeeded','count',(select count(*) from public.ai_predictions p where p.play_run_id=new.play_run_id and p.checkpoint=new.checkpoint)));
  return new;
end; $$;
create trigger ai_prediction_batches_analytics after insert on public.ai_prediction_batches
for each row execute function app_private.capture_ai_analytics();

create function app_private.capture_invitation_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare circle_row public.circles%rowtype; event text;
begin
  select * into circle_row from public.circles c where c.id=new.circle_id;
  if tg_op='INSERT' then
    perform public.record_product_event('invite_created',new.subject_user_id,null,circle_row.question_set_id,null,
      jsonb_build_object('channel',new.channel,'relationship_label',new.relationship_label));
    if exists(select 1 from public.play_runs r where r.user_id=new.subject_user_id and r.question_set_id=circle_row.question_set_id
      and r.source_invitation_id is not null and r.status='completed') then
      perform public.record_product_event('recursive_invite_created',new.subject_user_id,null,circle_row.question_set_id,null,
        jsonb_build_object('channel',new.channel));
    end if;
  elsif old.state is distinct from new.state then
    event=case new.state when 'claimed' then 'invite_claimed' when 'started' then 'invite_started' when 'completed' then 'invite_completed' end;
    if event is not null then perform public.record_product_event(event,new.accepted_user_id,null,circle_row.question_set_id,null,
      jsonb_build_object('channel',new.channel,'age_seconds',extract(epoch from now()-new.created_at)::integer)); end if;
  end if;
  return new;
end; $$;
create trigger invitations_analytics after insert or update of state on public.invitations
for each row execute function app_private.capture_invitation_analytics();

create function app_private.capture_operational_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare invitation_row public.invitations%rowtype; circle_row public.circles%rowtype;
begin
  if tg_table_name='invitation_share_actions' then
    select * into invitation_row from public.invitations i where i.id=new.invitation_id;
    select * into circle_row from public.circles c where c.id=invitation_row.circle_id;
    perform public.record_product_event('invite_share_action_recorded',new.actor_user_id,null,circle_row.question_set_id,null,jsonb_build_object('action',new.action,'channel',invitation_row.channel));
  elsif tg_table_name='email_events' and new.invitation_id is not null then
    select * into invitation_row from public.invitations i where i.id=new.invitation_id;
    select * into circle_row from public.circles c where c.id=invitation_row.circle_id;
    perform public.record_product_event('invite_delivery_updated',new.user_id,null,circle_row.question_set_id,null,jsonb_build_object('status',new.status,'message_type',new.message_type));
  elsif tg_table_name='consent_events' then
    perform public.record_product_event('consent_changed',new.user_id,null,null,null,jsonb_build_object('scope',new.scope,'enabled',new.value));
  elsif tg_table_name='account_deletion_jobs' then
    perform public.record_product_event('account_deletion_requested',new.user_id,null,null,null,'{}');
  end if;
  return new;
end; $$;
create trigger invitation_share_actions_analytics after insert on public.invitation_share_actions for each row execute function app_private.capture_operational_analytics();
create trigger email_events_analytics after insert on public.email_events for each row execute function app_private.capture_operational_analytics();
create trigger consent_events_analytics after insert on public.consent_events for each row execute function app_private.capture_operational_analytics();
create trigger account_deletion_jobs_analytics after insert on public.account_deletion_jobs for each row execute function app_private.capture_operational_analytics();

create view public.analytics_acquisition_funnel as
select date_trunc('day',occurred_at) event_day,mode,event_name,count(*) events,count(distinct coalesce(pseudonymous_user_id::text,play_run_id::text)) actors
from public.analytics_events where event_name in ('landing_viewed','humanity_board_viewed','mode_selected','play_started','self_answer_locked','game_completed','result_tab_viewed')
group by 1,2,3;
create view public.analytics_social_loop as
select date_trunc('day',occurred_at) event_day,mode,properties->>'channel' channel,event_name,count(*) events
from public.analytics_events where event_name in ('invite_created','invite_delivery_updated','invite_share_action_recorded','invite_claimed','invite_started','invite_completed','recursive_invite_created')
group by 1,2,3,4;
create view public.analytics_ai_health as
select q.mode,b.checkpoint,b.provider,b.model_id,b.prompt_version,count(*) batches,count(*) filter(where b.status='succeeded') succeeded,
  round(avg(b.latency_ms)) average_latency_ms,sum(coalesce(b.input_tokens,0)+coalesce(b.output_tokens,0)) tokens
from public.ai_prediction_batches b join public.play_runs r on r.id=b.play_run_id join public.question_sets q on q.id=r.question_set_id
group by 1,2,3,4,5;
create view public.analytics_timing_quality as
select q.mode,r.entry_type,count(*) responses,count(*) filter(where sr.response_ms is not null) timing_valid,
  round(avg(sr.response_ms)) average_response_ms,round(avg(sr.selection_change_count),2) average_changes
from public.self_responses sr join public.play_runs r on r.id=sr.play_run_id join public.question_sets q on q.id=r.question_set_id group by 1,2;
create view public.analytics_circle_depth as
select q.mode,c.id circle_id,count(*) filter(where cm.role='predictor' and cm.status='active' and i.state='completed') completed_predictors
from public.circles c join public.question_sets q on q.id=c.question_set_id left join public.circle_memberships cm on cm.circle_id=c.id
left join public.invitations i on i.id=cm.source_invitation_id group by 1,2;
create view public.analytics_trust_safety as
select 'email_'||status::text metric,count(*) total from public.email_events group by status
union all select 'deletion_'||status::text,count(*) from public.account_deletion_jobs group by status;

do $$ declare view_name text; begin foreach view_name in array array['analytics_acquisition_funnel','analytics_social_loop','analytics_ai_health','analytics_timing_quality','analytics_circle_depth','analytics_trust_safety'] loop
  execute format('revoke all on public.%I from anon,authenticated',view_name);
  execute format('grant select on public.%I to service_role',view_name);
end loop; end $$;

create table public.feature_controls (
  key text primary key check (key in ('new_play','ai_calls','invitations')),
  enabled boolean not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id),
  reason text not null
);
insert into public.feature_controls(key,enabled,reason) values('new_play',true,'Initial local default'),('ai_calls',true,'Initial local default'),('invitations',true,'Initial local default');
create table public.admin_operators(user_id uuid primary key references auth.users(id),active boolean not null default true,created_at timestamptz not null default now());
alter table public.feature_controls enable row level security;
alter table public.admin_operators enable row level security;
revoke all on public.feature_controls,public.admin_operators from anon,authenticated;
grant all on public.feature_controls,public.admin_operators to service_role;

create function app_private.require_admin(p_actor_user_id uuid)
returns void language plpgsql security definer set search_path='' as $$ begin
  if not exists(select 1 from public.admin_operators a where a.user_id=p_actor_user_id and a.active) then
    raise exception 'active admin operator required' using errcode='42501'; end if;
end; $$;

create function public.perform_admin_operation(p_actor_user_id uuid,p_action text,p_target_id text,p_parameters jsonb,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare control_key text; enabled_value boolean; target_set public.question_sets%rowtype; next_status public.content_status;
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'specific reason required' using errcode='22023'; end if;
  if p_action='set_feature_control' then
    control_key=p_target_id; enabled_value=(p_parameters->>'enabled')::boolean;
    update public.feature_controls set enabled=enabled_value,updated_at=now(),updated_by=p_actor_user_id,reason=p_reason where key=control_key;
    if not found then raise exception 'unknown feature control' using errcode='22023'; end if;
  elsif p_action='set_run_eligibility' then
    enabled_value=(p_parameters->>'eligible')::boolean;
    update public.play_runs set aggregate_eligible=enabled_value where id=p_target_id::uuid;
    if not found then raise exception 'run unavailable' using errcode='22023'; end if;
    update public.self_responses set aggregate_eligible=enabled_value where play_run_id=p_target_id::uuid;
  elsif p_action='set_content_status' then
    select * into target_set from public.question_sets q where q.id=p_target_id::uuid for update;
    if not found then raise exception 'question set unavailable' using errcode='22023'; end if;
    next_status=(p_parameters->>'status')::public.content_status;
    if not ((target_set.status='draft' and next_status='pilot') or (target_set.status='pilot' and next_status='published') or (target_set.status='published' and next_status='retired')) then
      raise exception 'invalid content transition' using errcode='55000'; end if;
    if next_status='published' and ((select count(*) from public.pilot_base_rates p where p.question_set_id=target_set.id and p.approved_at is not null)<>10
      or (select count(*) from public.global_ai_forecasts f where f.question_set_id=target_set.id and f.status='active')<>10) then
      raise exception 'publication gates incomplete' using errcode='55000'; end if;
    if next_status='retired' and (exists(select 1 from public.play_runs r where r.question_set_id=target_set.id and r.status<>'completed')
      or exists(select 1 from public.invitations i join public.circles c on c.id=i.circle_id where c.question_set_id=target_set.id and i.state in ('created','claimed','started'))) then
      raise exception 'active play or invitation blocks retirement' using errcode='55000'; end if;
    update public.question_sets set status=next_status,published_at=case when next_status='published' then now() else published_at end,
      retired_at=case when next_status='retired' then now() else retired_at end where id=target_set.id;
  elsif p_action='refresh_aggregates' then
    update public.self_responses set aggregate_eligible=aggregate_eligible;
  else raise exception 'unsupported admin operation' using errcode='22023'; end if;
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason)
  values(p_actor_user_id,p_action,case when p_action='set_feature_control' then 'feature_control' when p_action='set_run_eligibility' then 'play_run' when p_action='set_content_status' then 'question_set' else 'aggregates' end,p_target_id,p_reason);
  return jsonb_build_object('ok',true,'action',p_action,'target_id',p_target_id);
end; $$;
revoke all on function public.perform_admin_operation(uuid,text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.perform_admin_operation(uuid,text,text,jsonb,text) to service_role;

create function app_private.block_disabled_invitations()
returns trigger language plpgsql set search_path='' as $$ begin
  if not coalesce((select enabled from public.feature_controls where key='invitations'),false) then
    raise exception 'new invitations are temporarily disabled' using errcode='55000'; end if;
  return new;
end; $$;
create trigger invitations_feature_control before insert on public.invitations for each row execute function app_private.block_disabled_invitations();
