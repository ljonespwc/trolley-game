-- Invited players use the complete Personal experience: shared warm-ups,
-- sealed AI predictions, direct-style reveals, and a Personal result before
-- the private Pair comparison. Friend prediction remains removed.

drop trigger if exists invited_round_presentations_analytics on public.invited_round_presentations;
drop function if exists app_private.capture_invited_choice_analytics();
drop function if exists public.lock_invited_choice(uuid,uuid,public.semantic_option,uuid);
drop function if exists public.update_invited_choice_draft(uuid,uuid,public.semantic_option,integer);
drop function if exists public.mark_invited_choice_visible(uuid,uuid);
drop function if exists public.prepare_invited_play(uuid,uuid);

create function public.prepare_invited_play(p_invitation_id uuid,p_user_id uuid)
returns table(play_run_id uuid,presentation_count integer,reused_self_count integer,invitation_completed boolean)
language plpgsql security definer set search_path='' as $$
declare
  target public.invitations%rowtype;
  target_circle public.circles%rowtype;
  completed_run public.play_runs%rowtype;
  prepared integer;
  reused integer;
  response_count integer;
begin
  select * into target from public.invitations i
  where i.id=p_invitation_id and i.accepted_user_id=p_user_id for update;
  if not found or target.state not in ('claimed','started','completed') then
    raise exception 'accepted invitation required' using errcode='42501';
  end if;
  if target.expires_at<=now() and target.state<>'completed' then
    raise exception 'invitation expired' using errcode='55000';
  end if;
  if not exists(
    select 1 from public.circle_memberships cm
    where cm.circle_id=target.circle_id and cm.user_id=p_user_id and cm.status='active'
  ) then
    raise exception 'active membership required' using errcode='42501';
  end if;

  select * into target_circle from public.circles c where c.id=target.circle_id;
  if (
    select count(*) from public.self_responses sr
    join public.question_set_dilemmas qsd
      on qsd.question_set_id=target_circle.question_set_id
      and qsd.dilemma_id=sr.dilemma_id
      and qsd.dilemma_version=sr.dilemma_version
    where sr.user_id=target.subject_user_id
  )<>10 then
    raise exception 'subject exact-set answers are incomplete' using errcode='55000';
  end if;

  insert into public.invited_round_presentations(
    circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,reused_self_response_id,locked_at
  )
  select target.circle_id,target.id,target.subject_user_id,p_user_id,qsd.dilemma_id,qsd.dilemma_version,sr.id,sr.locked_at
  from public.question_set_dilemmas qsd
  left join public.self_responses sr
    on sr.user_id=p_user_id and sr.dilemma_id=qsd.dilemma_id and sr.dilemma_version=qsd.dilemma_version
  where qsd.question_set_id=target_circle.question_set_id
  order by qsd.position
  on conflict(invitation_id,predictor_user_id,dilemma_id,dilemma_version) do nothing;

  update public.invited_round_presentations p
  set reused_self_response_id=sr.id,
      locked_at=coalesce(p.locked_at,sr.locked_at)
  from public.self_responses sr
  where p.invitation_id=target.id
    and p.predictor_user_id=p_user_id
    and sr.user_id=p_user_id
    and sr.dilemma_id=p.dilemma_id
    and sr.dilemma_version=p.dilemma_version;

  select count(*)::integer,count(reused_self_response_id)::integer
  into prepared,reused
  from public.invited_round_presentations p
  where p.invitation_id=target.id and p.predictor_user_id=p_user_id;

  perform public.mark_invitation_started(target.id,p_user_id);
  select count(*)::integer into response_count
  from public.self_responses sr
  join public.question_set_dilemmas qsd
    on qsd.question_set_id=target_circle.question_set_id
    and qsd.dilemma_id=sr.dilemma_id
    and qsd.dilemma_version=sr.dilemma_version
  where sr.user_id=p_user_id;

  if response_count=10 then
    select pr.* into completed_run
    from public.play_runs pr
    where pr.user_id=p_user_id
      and pr.question_set_id=target_circle.question_set_id
      and pr.status='completed'
      and (
        select count(*) from public.self_responses sr where sr.play_run_id=pr.id
      )=10
    order by pr.created_at
    limit 1;
  end if;

  if completed_run.id is not null then
    update public.invitations
    set state='completed',completed_at=coalesce(completed_at,now())
    where id=target.id;
    perform app_private.ensure_invited_personal_score(completed_run.id);
  end if;

  return query select completed_run.id,prepared,reused,completed_run.id is not null;
end; $$;

revoke all on function public.prepare_invited_play(uuid,uuid) from public,anon,authenticated;
grant execute on function public.prepare_invited_play(uuid,uuid) to service_role;

delete from public.analytics_events where event_name='invited_choice_locked';
alter table public.analytics_events drop constraint if exists analytics_events_event_name_check;
alter table public.analytics_events add constraint analytics_events_event_name_check check (event_name in (
  'landing_viewed','mode_selected','age_confirmed','play_started','warmup_answered',
  'prediction_batch_requested','prediction_batch_completed','dilemma_viewed','self_answer_locked',
  'round_reveal_viewed','game_completed','other_mode_offered','other_mode_started',
  'result_tab_viewed','claim_started','claim_completed','invite_created','invite_delivery_updated',
  'invite_share_action_recorded','invite_claimed','invite_started','invite_completed','reminder_sent',
  'recursive_invite_created','consent_changed','account_deletion_requested'
));

comment on table public.invited_round_presentations is
  'Invitation-bound exact-set completion records. Invited gameplay itself uses the full Personal warm-up, AI, dilemma, reveal, and result pipeline.';
