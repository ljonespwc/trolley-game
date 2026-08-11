-- The retention job must follow the v1.14 schema after friend-prediction
-- records were removed. All remaining guest, invitation, and email cleanup
-- behavior is unchanged.

create or replace function public.run_retention(p_actor_user_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  guests uuid[];
  runs uuid[];
  profiles uuid[];
  snapshots uuid[];
  manifests uuid[];
  invites uuid[];
  guest_count integer;
  invite_count integer;
  email_count integer;
begin
  perform app_private.require_admin(p_actor_user_id);
  if char_length(btrim(coalesce(p_reason,'')))<3 then
    raise exception 'specific reason required' using errcode='22023';
  end if;
  perform set_config('app.deletion_mode','on',true);

  select coalesce(array_agg(id),'{}') into guests
  from public.guest_sessions where claimed_by_user_id is null and expires_at<now();
  guest_count=cardinality(guests);
  select coalesce(array_agg(id),'{}') into runs from public.play_runs where guest_session_id=any(guests);
  select coalesce(array_agg(id),'{}') into profiles from public.prediction_profiles where guest_session_id=any(guests);
  select coalesce(array_agg(id),'{}') into snapshots
  from public.result_score_snapshots where scope='personal' and scope_id=any(runs);
  select coalesce(array_agg(base_rate_manifest_id),'{}') into manifests
  from public.result_score_snapshots where id=any(snapshots);
  delete from public.result_score_snapshots where id=any(snapshots);
  delete from public.base_rate_manifests where id=any(manifests);
  delete from public.ai_predictions where play_run_id=any(runs);
  delete from public.ai_prediction_batches where play_run_id=any(runs);
  delete from public.self_responses where play_run_id=any(runs);
  delete from public.dilemma_presentations where play_run_id=any(runs);
  delete from public.play_runs where id=any(runs);
  delete from public.prediction_profiles where id=any(profiles);
  delete from public.guest_sessions where id=any(guests);

  select coalesce(array_agg(id),'{}') into invites
  from public.invitations
  where state in ('declined','revoked','expired')
    and greatest(coalesce(declined_at,'-infinity'),coalesce(revoked_at,'-infinity'),expires_at)<now()-interval '90 days';
  invite_count=cardinality(invites);
  update public.play_runs set source_invitation_id=null where source_invitation_id=any(invites);
  delete from public.invited_round_presentations where invitation_id=any(invites);
  delete from public.result_ready_notifications where invitation_id=any(invites);
  delete from public.invitation_share_actions where invitation_id=any(invites);
  delete from public.email_events where invitation_id=any(invites);
  delete from public.consent_events where invitation_id=any(invites);
  delete from public.circle_memberships where source_invitation_id=any(invites);
  delete from public.invitations where id=any(invites);
  delete from public.email_events where created_at<now()-interval '90 days';
  get diagnostics email_count=row_count;

  insert into public.retention_runs(actor_user_id,guest_sessions_deleted,terminal_invitations_deleted,email_events_deleted,reason)
  values(p_actor_user_id,guest_count,invite_count,email_count,p_reason);
  insert into public.admin_audit_events(actor_user_id,action,target_type,target_id,reason)
  values(p_actor_user_id,'run_retention','retention','expired',p_reason);
  return jsonb_build_object('ok',true,'guest_sessions_deleted',guest_count,'terminal_invitations_deleted',invite_count,'email_events_deleted',email_count);
end; $$;

revoke all on function public.run_retention(uuid,text) from public,anon,authenticated;
grant execute on function public.run_retention(uuid,text) to service_role;
