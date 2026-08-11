-- Invited play is now a private answer comparison. Friends make only their own
-- choices; neither player's answers are revealed until both exact-ten sets are complete.

select set_config('app.deletion_mode', 'on', true);

drop trigger if exists invited_round_presentations_analytics on public.invited_round_presentations;
drop function if exists app_private.capture_invited_round_analytics();
drop function if exists public.acknowledge_invited_reveal(uuid, uuid);
drop function if exists public.lock_invited_round(uuid, uuid, public.semantic_option, public.semantic_option, public.friend_confidence, uuid);
drop function if exists public.update_invited_round_draft(uuid, uuid, public.semantic_option, public.semantic_option, public.friend_confidence, integer);
drop function if exists public.mark_invited_round_visible(uuid, uuid);
drop function if exists public.prepare_invited_play(uuid, uuid);
drop function if exists public.snapshot_pair_score(uuid, uuid, text);

create temporary table pair_manifests_to_remove on commit drop as
select distinct base_rate_manifest_id as id from public.result_score_snapshots where scope = 'pair';
delete from public.result_score_snapshots where scope = 'pair';
delete from public.base_rate_manifests where scope = 'pair' or id in (select id from pair_manifests_to_remove);

drop table public.friend_prediction_confidence;
drop table public.friend_predictions;

alter table public.invited_round_presentations
  drop column draft_prediction_option,
  drop column first_prediction_option,
  drop column prediction_selection_change_count,
  drop column draft_confidence,
  drop column reveal_acknowledged_at;
drop type public.friend_confidence;
alter type public.answer_source_context rename value 'invited_combined' to 'invited';

drop policy if exists base_rate_manifests_scope_read on public.base_rate_manifests;
drop policy if exists score_snapshots_scope_read on public.result_score_snapshots;
alter table public.base_rate_manifests alter column scope type text using scope::text;
alter table public.result_score_snapshots alter column scope type text using scope::text;
drop type public.manifest_scope;
create type public.manifest_scope as enum ('personal');
alter table public.base_rate_manifests alter column scope type public.manifest_scope using scope::public.manifest_scope;
alter table public.result_score_snapshots alter column scope type public.manifest_scope using scope::public.manifest_scope;
grant usage on type public.manifest_scope to anon, authenticated;
create policy base_rate_manifests_scope_read on public.base_rate_manifests for select to authenticated using (
  scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid())
);
create policy score_snapshots_scope_read on public.result_score_snapshots for select to authenticated using (
  scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid())
);

alter table public.invitations alter column subject_disclosure_policy_version set default 'pair-choices-v1';

-- Preserve every answer already made. A presentation is complete whenever the
-- invited player already owns an exact-version self response, including answers
-- from an earlier independent playthrough.
update public.invited_round_presentations p
set reused_self_response_id = sr.id,
    locked_at = coalesce(p.locked_at, sr.locked_at)
from public.self_responses sr
where sr.user_id = p.predictor_user_id
  and sr.dilemma_id = p.dilemma_id
  and sr.dilemma_version = p.dilemma_version;

create function app_private.ensure_invited_personal_score(p_play_run_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  target_run public.play_runs%rowtype;
  target_manifest public.base_rate_manifests%rowtype;
  target_snapshot public.result_score_snapshots%rowtype;
  component_count integer;
  computed_hash text;
begin
  perform pg_advisory_xact_lock(hashtextextended('invited-personal-score:' || p_play_run_id::text, 0));
  select * into target_run from public.play_runs where id = p_play_run_id and user_id is not null;
  if not found or target_run.status <> 'completed' or
    (select count(*) from public.self_responses where play_run_id = p_play_run_id) <> 10 then
    raise exception 'completed invited exact-ten run required' using errcode = '55000';
  end if;

  select * into target_snapshot from public.result_score_snapshots
    where scope = 'personal' and scope_id = target_run.id and calculation_version = 'personal-score-v1';
  if found then return target_snapshot.id; end if;

  select * into target_manifest from public.base_rate_manifests
    where scope = 'personal' and scope_id = target_run.id order by created_at limit 1;
  if not found then
    drop table if exists pg_temp.invited_selected_rates;
    create temporary table invited_selected_rates on commit drop as
    select qsd.dilemma_id, qsd.dilemma_version,
      case when prod.eligible_count >= 100 then 'production'::public.base_rate_source
        when pilot.id is not null then 'pilot'::public.base_rate_source
        else 'fixture'::public.base_rate_source end as source,
      case when prod.eligible_count >= 100 then 'production-' || prod.refreshed_at::text
        when pilot.id is not null then pilot.pilot_version else fixture.fixture_version end as source_version,
      case when prod.eligible_count >= 100 then prod.option_a_count::numeric / prod.eligible_count
        when pilot.id is not null then pilot.option_a_count::numeric / pilot.eligible_count
        else fixture.option_a_count::numeric / fixture.eligible_count end as option_a_share
    from public.question_set_dilemmas qsd
    left join lateral (
      select pbr.* from public.pilot_base_rates pbr
      where pbr.question_set_id = qsd.question_set_id and pbr.dilemma_id = qsd.dilemma_id
        and pbr.dilemma_version = qsd.dilemma_version and pbr.approved_at is not null
      order by pbr.approved_at desc limit 1
    ) pilot on true
    left join public.aggregate_dilemma_results prod
      on prod.question_set_id = qsd.question_set_id and prod.dilemma_id = qsd.dilemma_id
      and prod.dilemma_version = qsd.dilemma_version and prod.segment_key = 'global' and prod.segment_value = 'all'
    left join lateral (
      select fbr.* from public.fixture_base_rates fbr
      where fbr.question_set_id = qsd.question_set_id and fbr.dilemma_id = qsd.dilemma_id
        and fbr.dilemma_version = qsd.dilemma_version order by fbr.created_at desc limit 1
    ) fixture on true
    where qsd.question_set_id = target_run.question_set_id;

    select count(*)::integer into component_count from invited_selected_rates where option_a_share is not null;
    if component_count <> 10 then raise exception 'exact set base rates are incomplete' using errcode = '23514'; end if;
    select encode(extensions.digest(convert_to(string_agg(
      dilemma_id || ':' || dilemma_version::text || ':' || source::text || ':' || source_version || ':' || option_a_share::text,
      '|' order by dilemma_id), 'UTF8'), 'sha256'), 'hex') into computed_hash from invited_selected_rates;
    insert into public.base_rate_manifests(scope, scope_id, question_set_id, manifest_hash)
      values('personal', target_run.id, target_run.question_set_id, computed_hash) returning * into target_manifest;
    insert into public.base_rate_manifest_components
      (manifest_id,dilemma_id,dilemma_version,source,source_version,option_a_share,majority_option,majority_share,difficulty_class)
    select target_manifest.id,dilemma_id,dilemma_version,source,source_version,option_a_share,
      case when option_a_share >= 0.5 then 'A'::public.semantic_option else 'B'::public.semantic_option end,
      greatest(option_a_share,1-option_a_share),app_private.difficulty_for_share(greatest(option_a_share,1-option_a_share))
    from invited_selected_rates;
  end if;

  insert into public.result_score_snapshots
    (scope,scope_id,question_set_id,base_rate_manifest_id,shared_eligible_dilemma_ids,
     raw_friend_or_human_correct,raw_ai_correct,weighted_friend_or_human_score,weighted_ai_score,winner,calculation_version)
  select 'personal',target_run.id,target_run.question_set_id,target_manifest.id,'{}',null,
    count(*) filter(where ai.eligible and ai.predicted_option=sr.final_option)::integer,null,
    coalesce(sum(case when ai.eligible and ai.predicted_option=sr.final_option
      then 1-case when sr.final_option='A' then rates.option_a_share else 1-rates.option_a_share end else 0 end),0),
    'not_applicable','personal-score-v1'
  from public.self_responses sr
  join public.base_rate_manifest_components rates on rates.manifest_id=target_manifest.id
    and rates.dilemma_id=sr.dilemma_id and rates.dilemma_version=sr.dilemma_version
  left join public.ai_predictions ai on ai.play_run_id=sr.play_run_id
    and ai.dilemma_id=sr.dilemma_id and ai.dilemma_version=sr.dilemma_version
  where sr.play_run_id=target_run.id returning * into target_snapshot;

  insert into public.result_score_components
    (result_score_snapshot_id,dilemma_id,dilemma_version,subject_actual_option,friend_or_human_prediction,ai_prediction,
     friend_or_human_correct,ai_correct,friend_or_human_weight,ai_weight,ai_followed_majority)
  select target_snapshot.id,sr.dilemma_id,sr.dilemma_version,sr.final_option,null,
    case when ai.eligible then ai.predicted_option end,null,
    case when ai.eligible then ai.predicted_option=sr.final_option end,null,
    case when ai.eligible and ai.predicted_option=sr.final_option
      then round((1-case when sr.final_option='A' then rates.option_a_share else 1-rates.option_a_share end)::numeric,6)
      when ai.eligible then 0 end,
    case when ai.eligible then ai.predicted_option=rates.majority_option end
  from public.self_responses sr
  join public.base_rate_manifest_components rates on rates.manifest_id=target_manifest.id
    and rates.dilemma_id=sr.dilemma_id and rates.dilemma_version=sr.dilemma_version
  left join public.ai_predictions ai on ai.play_run_id=sr.play_run_id
    and ai.dilemma_id=sr.dilemma_id and ai.dilemma_version=sr.dilemma_version
  where sr.play_run_id=target_run.id;
  return target_snapshot.id;
end; $$;
revoke all on function app_private.ensure_invited_personal_score(uuid) from public, anon, authenticated;
grant execute on function app_private.ensure_invited_personal_score(uuid) to service_role;

create function public.prepare_invited_play(p_invitation_id uuid,p_user_id uuid)
returns table(play_run_id uuid,presentation_count integer,reused_self_count integer,invitation_completed boolean)
language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; target_circle public.circles%rowtype; target_run public.play_runs%rowtype;
  prepared integer; reused integer; locked_count integer; response_count integer;
begin
  select * into target from public.invitations i where i.id=p_invitation_id and i.accepted_user_id=p_user_id for update;
  if not found or target.state not in ('claimed','started','completed') then raise exception 'accepted invitation required' using errcode='42501'; end if;
  if target.expires_at<=now() and target.state<>'completed' then raise exception 'invitation expired' using errcode='55000'; end if;
  if not exists(select 1 from public.circle_memberships cm where cm.circle_id=target.circle_id and cm.user_id=p_user_id and cm.status='active') then
    raise exception 'active membership required' using errcode='42501'; end if;
  select * into target_circle from public.circles c where c.id=target.circle_id;
  if (select count(*) from public.self_responses sr join public.question_set_dilemmas qsd on qsd.question_set_id=target_circle.question_set_id
      and qsd.dilemma_id=sr.dilemma_id and qsd.dilemma_version=sr.dilemma_version where sr.user_id=target.subject_user_id)<>10 then
    raise exception 'subject exact-set answers are incomplete' using errcode='55000'; end if;
  select * into target_run from public.play_runs pr where pr.user_id=p_user_id and pr.question_set_id=target_circle.question_set_id
    and pr.status<>'abandoned' order by created_at limit 1;
  if not found then
    insert into public.play_runs(question_set_id,user_id,entry_type,source_invitation_id,status,current_position,started_at)
      values(target_circle.question_set_id,p_user_id,case when target.channel='email' then 'email_invitation'::public.play_entry_type
      else 'claimable_link'::public.play_entry_type end,target.id,'playing',0,now()) returning * into target_run;
  end if;
  insert into public.invited_round_presentations(circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,reused_self_response_id,locked_at)
  select target.circle_id,target.id,target.subject_user_id,p_user_id,qsd.dilemma_id,qsd.dilemma_version,sr.id,sr.locked_at
  from public.question_set_dilemmas qsd left join public.self_responses sr on sr.user_id=p_user_id
    and sr.dilemma_id=qsd.dilemma_id and sr.dilemma_version=qsd.dilemma_version
  where qsd.question_set_id=target_circle.question_set_id order by qsd.position
  on conflict(invitation_id,predictor_user_id,dilemma_id,dilemma_version) do nothing;
  update public.invited_round_presentations p set reused_self_response_id=sr.id,locked_at=coalesce(p.locked_at,sr.locked_at)
  from public.self_responses sr where p.invitation_id=target.id and p.predictor_user_id=p_user_id and sr.user_id=p_user_id
    and sr.dilemma_id=p.dilemma_id and sr.dilemma_version=p.dilemma_version;
  select count(*)::integer,count(reused_self_response_id)::integer,count(*) filter(where locked_at is not null)::integer
    into prepared,reused,locked_count from public.invited_round_presentations p where p.invitation_id=target.id and p.predictor_user_id=p_user_id;
  perform public.mark_invitation_started(target.id,p_user_id);
  select count(*)::integer into response_count from public.self_responses sr join public.question_set_dilemmas qsd
    on qsd.question_set_id=target_circle.question_set_id and qsd.dilemma_id=sr.dilemma_id and qsd.dilemma_version=sr.dilemma_version
    where sr.user_id=p_user_id;
  update public.play_runs set current_position=response_count,status=case when response_count=10 then 'completed'::public.play_status else status end,
    completed_at=case when response_count=10 then coalesce(completed_at,now()) else completed_at end where id=target_run.id;
  if locked_count=10 and response_count=10 then
    update public.invitations set state='completed',completed_at=coalesce(completed_at,now()) where id=target.id;
    perform app_private.ensure_invited_personal_score(target_run.id);
  end if;
  return query select target_run.id,prepared,reused,locked_count=10 and response_count=10;
end; $$;

create function public.mark_invited_choice_visible(p_presentation_id uuid,p_user_id uuid)
returns timestamptz language plpgsql security definer set search_path='' as $$
declare visible_at timestamptz;
begin
  update public.invited_round_presentations set first_rendered_at=coalesce(first_rendered_at,now())
    where id=p_presentation_id and predictor_user_id=p_user_id and locked_at is null returning first_rendered_at into visible_at;
  if visible_at is null then raise exception 'invited choice unavailable' using errcode='42501'; end if;
  return visible_at;
end; $$;

create function public.update_invited_choice_draft(p_presentation_id uuid,p_user_id uuid,p_self_option public.semantic_option,p_draft_sequence integer)
returns table(draft_sequence integer,self_option public.semantic_option,stale boolean)
language plpgsql security definer set search_path='' as $$
declare target public.invited_round_presentations%rowtype;
begin
  select * into target from public.invited_round_presentations where id=p_presentation_id and predictor_user_id=p_user_id for update;
  if not found then raise exception 'invited choice unavailable' using errcode='42501'; end if;
  if target.locked_at is not null then raise exception 'choice already locked' using errcode='55000'; end if;
  if p_draft_sequence<=target.draft_sequence then return query select target.draft_sequence,target.draft_self_option,true; return; end if;
  update public.invited_round_presentations set first_self_option=coalesce(first_self_option,p_self_option),
    self_selection_change_count=self_selection_change_count+case when draft_self_option is not null and p_self_option is distinct from draft_self_option then 1 else 0 end,
    draft_self_option=p_self_option,draft_sequence=p_draft_sequence,draft_updated_at=now()
    where id=target.id returning * into target;
  return query select target.draft_sequence,target.draft_self_option,false;
end; $$;

create function public.lock_invited_choice(p_presentation_id uuid,p_user_id uuid,p_self_option public.semantic_option,p_idempotency_key uuid)
returns table(dilemma_position integer,choices_locked integer,invitation_completed boolean,response_ms integer)
language plpgsql security definer set search_path='' as $$
declare target public.invited_round_presentations%rowtype; target_invite public.invitations%rowtype; target_circle public.circles%rowtype;
  target_run public.play_runs%rowtype; locked_count integer; response_count integer; calculated_ms integer; position_value integer;
begin
  select * into target from public.invited_round_presentations where id=p_presentation_id and predictor_user_id=p_user_id for update;
  if not found then raise exception 'invited choice unavailable' using errcode='42501'; end if;
  if target.locked_at is not null then
    if target.lock_idempotency_key=p_idempotency_key then
      select qsd.position into position_value from public.question_set_dilemmas qsd join public.circles c on c.question_set_id=qsd.question_set_id
        where c.id=target.circle_id and qsd.dilemma_id=target.dilemma_id and qsd.dilemma_version=target.dilemma_version;
      select count(*)::integer into locked_count from public.invited_round_presentations where invitation_id=target.invitation_id and locked_at is not null;
      return query select position_value,locked_count,locked_count=10,target.response_ms; return;
    end if;
    raise exception 'choice already locked' using errcode='55000';
  end if;
  select * into target_invite from public.invitations where id=target.invitation_id and accepted_user_id=p_user_id and state='started' for update;
  if not found then raise exception 'started invitation required' using errcode='42501'; end if;
  if target.first_rendered_at is null then raise exception 'choice must be visible before lock' using errcode='55000'; end if;
  if p_self_option is null or target.draft_self_option is distinct from p_self_option then raise exception 'saved choice required' using errcode='55000'; end if;
  select * into target_circle from public.circles where id=target.circle_id;
  select * into target_run from public.play_runs where user_id=p_user_id and question_set_id=target_circle.question_set_id and status<>'abandoned' order by created_at limit 1;
  insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,
    selection_change_count,idempotency_key,first_selection_ms,response_ms)
  values(target_run.id,p_user_id,target.dilemma_id,target.dilemma_version,'invited',target.first_self_option,p_self_option,
    target.self_selection_change_count,p_idempotency_key,null,null);
  calculated_ms:=case when now()-target.first_rendered_at between interval '0 seconds' and interval '24 hours'
    then floor(extract(epoch from(now()-target.first_rendered_at))*1000)::integer else null end;
  update public.invited_round_presentations set locked_at=now(),lock_idempotency_key=p_idempotency_key,response_ms=calculated_ms
    where id=target.id returning * into target;
  select count(*)::integer into locked_count from public.invited_round_presentations where invitation_id=target.invitation_id and locked_at is not null;
  select count(*)::integer into response_count from public.self_responses sr join public.question_set_dilemmas qsd
    on qsd.question_set_id=target_circle.question_set_id and qsd.dilemma_id=sr.dilemma_id and qsd.dilemma_version=sr.dilemma_version where sr.user_id=p_user_id;
  update public.play_runs set current_position=response_count,status=case when response_count=10 then 'completed'::public.play_status else 'playing'::public.play_status end,
    completed_at=case when response_count=10 then coalesce(completed_at,now()) else completed_at end where id=target_run.id;
  if locked_count=10 and response_count=10 then
    update public.invitations set state='completed',completed_at=coalesce(completed_at,now()) where id=target_invite.id;
    perform app_private.ensure_invited_personal_score(target_run.id);
  end if;
  select position into position_value from public.question_set_dilemmas where question_set_id=target_circle.question_set_id
    and dilemma_id=target.dilemma_id and dilemma_version=target.dilemma_version;
  return query select position_value,locked_count,locked_count=10 and response_count=10,target.response_ms;
end; $$;

revoke all on function public.prepare_invited_play(uuid,uuid) from public,anon,authenticated;
revoke all on function public.mark_invited_choice_visible(uuid,uuid) from public,anon,authenticated;
revoke all on function public.update_invited_choice_draft(uuid,uuid,public.semantic_option,integer) from public,anon,authenticated;
revoke all on function public.lock_invited_choice(uuid,uuid,public.semantic_option,uuid) from public,anon,authenticated;
grant execute on function public.prepare_invited_play(uuid,uuid) to service_role;
grant execute on function public.mark_invited_choice_visible(uuid,uuid) to service_role;
grant execute on function public.update_invited_choice_draft(uuid,uuid,public.semantic_option,integer) to service_role;
grant execute on function public.lock_invited_choice(uuid,uuid,public.semantic_option,uuid) to service_role;

delete from public.analytics_events where event_name = 'invited_round_locked';
alter table public.analytics_events drop constraint if exists analytics_events_event_name_check;
alter table public.analytics_events add constraint analytics_events_event_name_check check (event_name in (
  'landing_viewed','mode_selected','age_confirmed','play_started','warmup_answered',
  'prediction_batch_requested','prediction_batch_completed','dilemma_viewed','self_answer_locked',
  'invited_choice_locked','round_reveal_viewed','game_completed','other_mode_offered','other_mode_started',
  'result_tab_viewed','claim_started','claim_completed','invite_created','invite_delivery_updated',
  'invite_share_action_recorded','invite_claimed','invite_started','invite_completed','reminder_sent',
  'recursive_invite_created','consent_changed','account_deletion_requested'
));

create function app_private.capture_invited_choice_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare run_row public.play_runs%rowtype;
begin
  select * into run_row from public.play_runs where source_invitation_id=new.invitation_id and user_id=new.predictor_user_id limit 1;
  if old.locked_at is null and new.locked_at is not null then
    perform public.record_product_event('invited_choice_locked',new.predictor_user_id,run_row.id,run_row.question_set_id,run_row.entry_type,
      jsonb_build_object('dilemma_id',new.dilemma_id,'reused_self',new.reused_self_response_id is not null,
        'selection_change_count',new.self_selection_change_count,'response_ms',new.response_ms,'timing_available',new.response_ms is not null));
  end if;
  return new;
end; $$;
create trigger invited_round_presentations_analytics after update of locked_at on public.invited_round_presentations
for each row execute function app_private.capture_invited_choice_analytics();

drop function if exists public.reserve_result_ready_notification(uuid);
create function public.reserve_result_ready_notification(p_invitation_id uuid)
returns table(notification_invitation_id uuid, recipient_user_id uuid, friend_user_id uuid)
language plpgsql security definer set search_path = '' as $$
declare target public.invitations%rowtype; preference boolean;
begin
  select * into target from public.invitations where id=p_invitation_id and state='completed' for update;
  if not found then raise exception 'completed invitation required' using errcode='55000'; end if;
  if exists(select 1 from public.result_ready_notifications where invitation_id=target.id) then return; end if;
  select transactional_result_emails into preference from public.profiles where user_id=target.subject_user_id and deleted_at is null;
  if preference is distinct from true then return; end if;
  insert into public.result_ready_notifications(invitation_id,recipient_user_id,status) values(target.id,target.subject_user_id,'queued');
  return query select target.id,target.subject_user_id,target.accepted_user_id;
end; $$;
revoke all on function public.reserve_result_ready_notification(uuid) from public,anon,authenticated;
grant execute on function public.reserve_result_ready_notification(uuid) to service_role;

create or replace function public.prepare_account_deletion(p_actor_user_id uuid,p_job_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare job public.account_deletion_jobs%rowtype; owned_circles uuid[]; related_invites uuid[]; owned_runs uuid[]; manifest_ids uuid[]; snapshot_ids uuid[];
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then raise exception 'specific reason required' using errcode='22023'; end if;
  select * into job from public.account_deletion_jobs where id=p_job_id and status in ('requested','processing') for update;
  if not found then raise exception 'deletion job unavailable' using errcode='22023'; end if;
  perform set_config('app.deletion_mode','on',true);
  select coalesce(array_agg(id),'{}') into owned_circles from public.circles where subject_user_id=job.user_id;
  select coalesce(array_agg(id),'{}') into related_invites from public.invitations where subject_user_id=job.user_id or accepted_user_id=job.user_id;
  select coalesce(array_agg(id),'{}') into owned_runs from public.play_runs where user_id=job.user_id;
  update public.play_runs set aggregate_eligible=false where id=any(owned_runs);
  update public.self_responses set aggregate_eligible=false where play_run_id=any(owned_runs);
  select coalesce(array_agg(id),'{}') into snapshot_ids from public.result_score_snapshots where scope='personal' and scope_id=any(owned_runs);
  select coalesce(array_agg(base_rate_manifest_id),'{}') into manifest_ids from public.result_score_snapshots where id=any(snapshot_ids);
  delete from public.result_score_snapshots where id=any(snapshot_ids);
  delete from public.base_rate_manifests where id=any(manifest_ids);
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
  update public.profiles set display_name='Deleted player',transactional_result_emails=false,deleted_at=coalesce(deleted_at,now()) where user_id=job.user_id;
  update public.analytics_events set pseudonymous_user_id=null where pseudonymous_user_id=job.user_id;
  update public.account_deletion_jobs set status='processing',error_code=null where id=job.id;
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason)
    values(p_actor_user_id,'prepare_account_deletion','account_deletion_job',job.id::text,p_reason);
  return jsonb_build_object('ok',true,'job_id',job.id,'user_id',job.user_id);
end; $$;

comment on table public.invited_round_presentations is
  'Private invited-play answer presentations. They store only the invited player own-choice workflow; comparisons unlock after both exact-ten sets are complete.';
