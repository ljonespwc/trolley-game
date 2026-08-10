-- Keep Circles as private invitation-management containers, but remove the
-- discontinued aggregate Circle Insights/result model.

select set_config('app.deletion_mode', 'on', true);

create temporary table circle_manifests_to_remove on commit drop as
select distinct base_rate_manifest_id as id
from public.result_score_snapshots
where scope = 'circle';

drop function if exists public.refresh_circle_score(uuid, uuid);
drop function if exists public.set_circle_named_sharing(uuid, uuid, boolean, text);
drop function if exists public.leave_circle(uuid, uuid);
drop table if exists public.circle_score_components;

delete from public.result_score_snapshots where scope = 'circle';
delete from public.base_rate_manifests
where scope = 'circle' or id in (select id from circle_manifests_to_remove);

drop view if exists public.analytics_circle_depth;

delete from public.analytics_events where event_name = 'circle_threshold_unlocked';
alter table public.analytics_events drop constraint if exists analytics_events_event_name_check;
alter table public.analytics_events add constraint analytics_events_event_name_check check (event_name in (
  'landing_viewed','mode_selected','age_confirmed','play_started','warmup_answered',
  'prediction_batch_requested','prediction_batch_completed','dilemma_viewed','self_answer_locked',
  'invited_round_locked','round_reveal_viewed','game_completed','other_mode_offered','other_mode_started',
  'result_tab_viewed','claim_started','claim_completed','invite_created','invite_delivery_updated',
  'invite_share_action_recorded','invite_claimed','invite_started','invite_completed','reminder_sent',
  'recursive_invite_created','consent_changed','account_deletion_requested'
));

drop function if exists public.reserve_result_ready_notification(uuid);
alter table public.result_ready_notifications drop column if exists milestone;
create function public.reserve_result_ready_notification(p_invitation_id uuid)
returns table(notification_invitation_id uuid, recipient_user_id uuid, predictor_user_id uuid)
language plpgsql security definer set search_path = '' as $$
declare target public.invitations%rowtype; preference boolean;
begin
  select * into target from public.invitations i
    where i.id = p_invitation_id and i.state = 'completed' for update;
  if not found then raise exception 'completed invitation required' using errcode = '55000'; end if;
  if exists(select 1 from public.result_ready_notifications n where n.invitation_id = target.id) then return; end if;
  select transactional_result_emails into preference from public.profiles
    where user_id = target.subject_user_id and deleted_at is null;
  if preference is distinct from true then return; end if;
  insert into public.result_ready_notifications(invitation_id, recipient_user_id, status)
  values(target.id, target.subject_user_id, 'queued');
  return query select target.id, target.subject_user_id, target.accepted_user_id;
end; $$;
revoke all on function public.reserve_result_ready_notification(uuid) from public, anon, authenticated;
grant execute on function public.reserve_result_ready_notification(uuid) to service_role;

delete from public.consent_events where scope = 'circle_named_sharing';
alter table public.consent_events drop constraint if exists consent_events_scope_check;
alter table public.consent_events add constraint consent_events_scope_check
  check (scope in ('age_16', 'pair_mutual_visibility', 'email_preference'));

alter table public.circle_memberships drop constraint if exists circle_memberships_check;
alter table public.circle_memberships
  drop column if exists named_sharing_consent,
  drop column if exists consent_version,
  drop column if exists consented_at;
alter table public.profiles drop column if exists named_circle_sharing_default;

create or replace function public.remove_circle_member(p_circle_id uuid, p_owner_user_id uuid, p_member_user_id uuid)
returns public.membership_status language plpgsql security definer set search_path = '' as $$
begin
  if not exists(
    select 1 from public.circles c
    where c.id = p_circle_id and c.owner_user_id = p_owner_user_id and c.status = 'active'
  ) then raise exception 'circle owner required' using errcode = '42501'; end if;
  update public.circle_memberships set status = 'removed', left_at = now()
    where circle_id = p_circle_id and user_id = p_member_user_id and role = 'predictor' and status = 'active';
  if not found then raise exception 'active predictor required' using errcode = '42501'; end if;
  return 'removed';
end; $$;
revoke all on function public.remove_circle_member(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.remove_circle_member(uuid, uuid, uuid) to service_role;

drop policy if exists base_rate_manifests_scope_read on public.base_rate_manifests;
drop policy if exists score_snapshots_scope_read on public.result_score_snapshots;

alter table public.base_rate_manifests alter column scope type text using scope::text;
alter table public.result_score_snapshots alter column scope type text using scope::text;
drop type public.manifest_scope;
create type public.manifest_scope as enum ('personal', 'pair');
alter table public.base_rate_manifests alter column scope type public.manifest_scope using scope::public.manifest_scope;
alter table public.result_score_snapshots alter column scope type public.manifest_scope using scope::public.manifest_scope;
grant usage on type public.manifest_scope to anon, authenticated;

create policy base_rate_manifests_scope_read on public.base_rate_manifests for select to authenticated using (
  scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid())
);
create policy score_snapshots_scope_read on public.result_score_snapshots for select to authenticated using (
  scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid())
);

create or replace function public.prepare_account_deletion(p_actor_user_id uuid, p_job_id uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare job public.account_deletion_jobs%rowtype; owned_circles uuid[]; related_invites uuid[]; owned_runs uuid[]; manifest_ids uuid[]; snapshot_ids uuid[];
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason, ''))) < 3 then raise exception 'specific reason required' using errcode = '22023'; end if;
  select * into job from public.account_deletion_jobs j where j.id = p_job_id and j.status in ('requested', 'processing') for update;
  if not found then raise exception 'deletion job unavailable' using errcode = '22023'; end if;
  perform set_config('app.deletion_mode', 'on', true);
  select coalesce(array_agg(id), '{}') into owned_circles from public.circles where subject_user_id = job.user_id;
  select coalesce(array_agg(id), '{}') into related_invites from public.invitations where subject_user_id = job.user_id or accepted_user_id = job.user_id;
  select coalesce(array_agg(id), '{}') into owned_runs from public.play_runs where user_id = job.user_id;
  update public.play_runs set aggregate_eligible = false where id = any(owned_runs);
  update public.self_responses set aggregate_eligible = false where play_run_id = any(owned_runs);
  select coalesce(array_agg(id), '{}') into snapshot_ids from public.result_score_snapshots
    where (scope = 'personal' and scope_id = any(owned_runs)) or (scope = 'pair' and scope_id = any(related_invites));
  select coalesce(array_agg(base_rate_manifest_id), '{}') into manifest_ids from public.result_score_snapshots where id = any(snapshot_ids);
  delete from public.result_score_snapshots where id = any(snapshot_ids);
  delete from public.base_rate_manifests where id = any(manifest_ids);
  delete from public.friend_predictions where subject_user_id = job.user_id or predictor_user_id = job.user_id or invitation_id = any(related_invites);
  delete from public.invited_round_presentations where subject_user_id = job.user_id or predictor_user_id = job.user_id or invitation_id = any(related_invites);
  update public.play_runs set source_invitation_id = null where source_invitation_id = any(related_invites);
  update public.invitations set state = 'revoked', revoked_at = now() where accepted_user_id = job.user_id and state in ('created', 'claimed', 'started');
  delete from public.result_ready_notifications where invitation_id = any(related_invites);
  delete from public.invitation_share_actions where invitation_id = any(related_invites);
  delete from public.email_events where invitation_id = any(related_invites);
  delete from public.consent_events where invitation_id = any(related_invites) or circle_id = any(owned_circles);
  delete from public.circle_memberships where user_id = job.user_id or circle_id = any(owned_circles);
  delete from public.invitations where circle_id = any(owned_circles);
  delete from public.circles where id = any(owned_circles);
  delete from public.ai_predictions where play_run_id = any(owned_runs);
  delete from public.ai_prediction_batches where play_run_id = any(owned_runs);
  delete from public.self_responses where play_run_id = any(owned_runs);
  delete from public.dilemma_presentations where play_run_id = any(owned_runs);
  delete from public.play_runs where id = any(owned_runs);
  delete from public.guest_claims where user_id = job.user_id;
  delete from public.prediction_profiles where user_id = job.user_id or guest_session_id in (
    select id from public.guest_sessions where claimed_by_user_id = job.user_id
  );
  delete from public.guest_sessions where claimed_by_user_id = job.user_id;
  update public.profiles set display_name = 'Deleted player', transactional_result_emails = false,
    deleted_at = coalesce(deleted_at, now()) where user_id = job.user_id;
  update public.analytics_events set pseudonymous_user_id = null where pseudonymous_user_id = job.user_id;
  update public.account_deletion_jobs set status = 'processing', error_code = null where id = job.id;
  insert into public.admin_audit_events(actor_user_id, action, target_type, target_id, reason)
    values(p_actor_user_id, 'prepare_account_deletion', 'account_deletion_job', job.id::text, p_reason);
  return jsonb_build_object('ok', true, 'job_id', job.id, 'user_id', job.user_id);
end; $$;

comment on table public.circles is
  'Private exact-set containers for one-person invitations and their independent Pair results. Circles do not produce aggregate results.';
