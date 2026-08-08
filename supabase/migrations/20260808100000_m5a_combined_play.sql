alter table public.invited_round_presentations
  add column draft_sequence integer not null default 0 check(draft_sequence>=0),
  add column lock_idempotency_key uuid unique,
  add column reveal_acknowledged_at timestamptz;

create function public.prepare_invited_play(p_invitation_id uuid,p_user_id uuid)
returns table(play_run_id uuid,presentation_count integer,reused_self_count integer)
language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; target_circle public.circles%rowtype; target_run public.play_runs%rowtype;
  prepared integer; reused integer;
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
  select * into target_run from public.play_runs pr where pr.user_id=p_user_id and pr.question_set_id=target_circle.question_set_id and pr.status<>'abandoned' order by created_at limit 1;
  if not found then
    insert into public.play_runs(question_set_id,user_id,entry_type,source_invitation_id,status,current_position,started_at)
      values(target_circle.question_set_id,p_user_id,case when target.channel='email' then 'email_invitation'::public.play_entry_type else 'claimable_link'::public.play_entry_type end,target.id,'playing',0,now()) returning * into target_run;
  end if;
  insert into public.invited_round_presentations(circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,reused_self_response_id)
  select target.circle_id,target.id,target.subject_user_id,p_user_id,qsd.dilemma_id,qsd.dilemma_version,sr.id
  from public.question_set_dilemmas qsd left join public.self_responses sr on sr.user_id=p_user_id and sr.dilemma_id=qsd.dilemma_id and sr.dilemma_version=qsd.dilemma_version
  where qsd.question_set_id=target_circle.question_set_id order by qsd.position on conflict(invitation_id,predictor_user_id,dilemma_id,dilemma_version) do nothing;
  select count(*)::integer,count(reused_self_response_id)::integer into prepared,reused from public.invited_round_presentations p where p.invitation_id=target.id and p.predictor_user_id=p_user_id;
  perform public.mark_invitation_started(target.id,p_user_id);
  return query select target_run.id,prepared,reused;
end; $$;

create function public.mark_invited_round_visible(p_presentation_id uuid,p_user_id uuid)
returns timestamptz language plpgsql security definer set search_path='' as $$
declare visible_at timestamptz;
begin
  update public.invited_round_presentations p set first_rendered_at=coalesce(first_rendered_at,now())
    where p.id=p_presentation_id and p.predictor_user_id=p_user_id and p.locked_at is null returning first_rendered_at into visible_at;
  if visible_at is null then raise exception 'invited round unavailable' using errcode='42501'; end if; return visible_at;
end; $$;

create function public.update_invited_round_draft(p_presentation_id uuid,p_user_id uuid,p_self_option public.semantic_option,
  p_prediction_option public.semantic_option,p_confidence public.friend_confidence,p_draft_sequence integer)
returns table(draft_sequence integer,self_option public.semantic_option,prediction_option public.semantic_option,confidence public.friend_confidence,stale boolean)
language plpgsql security definer set search_path='' as $$
declare target public.invited_round_presentations%rowtype;
begin
  select * into target from public.invited_round_presentations p where p.id=p_presentation_id and p.predictor_user_id=p_user_id for update;
  if not found then raise exception 'invited round unavailable' using errcode='42501'; end if;
  if target.locked_at is not null then raise exception 'round already locked' using errcode='55000'; end if;
  if target.reused_self_response_id is not null and p_self_option is not null then raise exception 'reused self answer is read only' using errcode='55000'; end if;
  if p_draft_sequence<=target.draft_sequence then return query select target.draft_sequence,target.draft_self_option,target.draft_prediction_option,target.draft_confidence,true; return; end if;
  update public.invited_round_presentations set
    first_self_option=case when reused_self_response_id is null then coalesce(first_self_option,p_self_option) else null end,
    self_selection_change_count=self_selection_change_count+case when draft_self_option is not null and p_self_option is distinct from draft_self_option then 1 else 0 end,
    draft_self_option=case when reused_self_response_id is null then p_self_option else null end,
    first_prediction_option=coalesce(first_prediction_option,p_prediction_option),
    prediction_selection_change_count=prediction_selection_change_count+case when draft_prediction_option is not null and p_prediction_option is distinct from draft_prediction_option then 1 else 0 end,
    draft_prediction_option=p_prediction_option,draft_confidence=p_confidence,draft_sequence=p_draft_sequence,draft_updated_at=now()
    where id=target.id returning * into target;
  return query select target.draft_sequence,target.draft_self_option,target.draft_prediction_option,target.draft_confidence,false;
end; $$;

create function public.lock_invited_round(p_presentation_id uuid,p_user_id uuid,p_self_option public.semantic_option,
  p_prediction_option public.semantic_option,p_confidence public.friend_confidence,p_idempotency_key uuid)
returns table(dilemma_position integer,rounds_locked integer,invitation_completed boolean,response_ms integer)
language plpgsql security definer set search_path='' as $$
declare target public.invited_round_presentations%rowtype; target_invite public.invitations%rowtype; target_circle public.circles%rowtype;
  target_run public.play_runs%rowtype; existing_response public.self_responses%rowtype; locked_count integer; response_count integer; calculated_ms integer;
begin
  select * into target from public.invited_round_presentations p where p.id=p_presentation_id and p.predictor_user_id=p_user_id for update;
  if not found then raise exception 'invited round unavailable' using errcode='42501'; end if;
  if target.locked_at is not null then
    if target.lock_idempotency_key=p_idempotency_key then
      select qsd.position into response_count from public.question_set_dilemmas qsd join public.circles c on c.question_set_id=qsd.question_set_id
        where c.id=target.circle_id and qsd.dilemma_id=target.dilemma_id and qsd.dilemma_version=target.dilemma_version;
      select count(*)::integer into locked_count from public.invited_round_presentations p where p.invitation_id=target.invitation_id and p.locked_at is not null;
      return query select response_count,locked_count,locked_count=10,target.response_ms; return;
    end if;
    raise exception 'round already locked' using errcode='55000';
  end if;
  select * into target_invite from public.invitations i where i.id=target.invitation_id and i.accepted_user_id=p_user_id and i.state='started' for update;
  if not found then raise exception 'started invitation required' using errcode='42501'; end if;
  if target.first_rendered_at is null then raise exception 'round must be visible before lock' using errcode='55000'; end if;
  if p_prediction_option is null or target.draft_prediction_option is distinct from p_prediction_option then raise exception 'saved prediction required' using errcode='55000'; end if;
  if target.reused_self_response_id is null and (p_self_option is null or target.draft_self_option is distinct from p_self_option) then raise exception 'saved self answer required' using errcode='55000'; end if;
  select * into target_circle from public.circles where id=target.circle_id;
  select * into target_run from public.play_runs pr where pr.user_id=p_user_id and pr.question_set_id=target_circle.question_set_id and pr.status<>'abandoned' order by created_at limit 1;
  if target.reused_self_response_id is null then
    insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,
      selection_change_count,idempotency_key,first_selection_ms,response_ms)
    values(target_run.id,p_user_id,target.dilemma_id,target.dilemma_version,'invited_combined',target.first_self_option,p_self_option,
      target.self_selection_change_count,p_idempotency_key,null,null) returning * into existing_response;
  else select * into existing_response from public.self_responses where id=target.reused_self_response_id; end if;
  insert into public.friend_predictions(circle_id,invitation_id,subject_user_id,predictor_user_id,dilemma_id,dilemma_version,initial_option,predicted_option,selection_change_count,idempotency_key)
    values(target.circle_id,target.invitation_id,target.subject_user_id,p_user_id,target.dilemma_id,target.dilemma_version,target.first_prediction_option,p_prediction_option,target.prediction_selection_change_count,p_idempotency_key);
  if p_confidence is not null then insert into public.friend_prediction_confidence(friend_prediction_id,value)
    select id,p_confidence from public.friend_predictions where invitation_id=target.invitation_id and predictor_user_id=p_user_id and dilemma_id=target.dilemma_id and dilemma_version=target.dilemma_version; end if;
  calculated_ms:=case when now()-target.first_rendered_at between interval '0 seconds' and interval '24 hours' then floor(extract(epoch from(now()-target.first_rendered_at))*1000)::integer else null end;
  update public.invited_round_presentations set locked_at=now(),lock_idempotency_key=p_idempotency_key,response_ms=calculated_ms where id=target.id returning * into target;
  select count(*)::integer into locked_count from public.invited_round_presentations p where p.invitation_id=target.invitation_id and p.locked_at is not null;
  select count(*)::integer into response_count from public.self_responses sr join public.question_set_dilemmas qsd on qsd.question_set_id=target_circle.question_set_id and qsd.dilemma_id=sr.dilemma_id and qsd.dilemma_version=sr.dilemma_version where sr.user_id=p_user_id;
  update public.play_runs set current_position=response_count,status=case when response_count=10 then 'completed'::public.play_status else 'playing'::public.play_status end,
    completed_at=case when response_count=10 then coalesce(completed_at,now()) else completed_at end where id=target_run.id;
  if locked_count=10 and response_count=10 then update public.invitations set state='completed',completed_at=now() where id=target_invite.id; end if;
  select qsd.position into response_count from public.question_set_dilemmas qsd where qsd.question_set_id=target_circle.question_set_id and qsd.dilemma_id=target.dilemma_id and qsd.dilemma_version=target.dilemma_version;
  return query select response_count,locked_count,locked_count=10,target.response_ms;
end; $$;

create function public.acknowledge_invited_reveal(p_presentation_id uuid,p_user_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare finished boolean;
begin
  update public.invited_round_presentations p set reveal_acknowledged_at=coalesce(reveal_acknowledged_at,now())
    where p.id=p_presentation_id and p.predictor_user_id=p_user_id and p.locked_at is not null;
  if not found then raise exception 'locked reveal unavailable' using errcode='42501'; end if;
  select count(*)=10 into finished from public.invited_round_presentations p where p.invitation_id=(select invitation_id from public.invited_round_presentations where id=p_presentation_id) and p.locked_at is not null;
  return finished;
end; $$;

revoke all on function public.prepare_invited_play(uuid,uuid) from public,anon,authenticated;
revoke all on function public.mark_invited_round_visible(uuid,uuid) from public,anon,authenticated;
revoke all on function public.update_invited_round_draft(uuid,uuid,public.semantic_option,public.semantic_option,public.friend_confidence,integer) from public,anon,authenticated;
revoke all on function public.lock_invited_round(uuid,uuid,public.semantic_option,public.semantic_option,public.friend_confidence,uuid) from public,anon,authenticated;
revoke all on function public.acknowledge_invited_reveal(uuid,uuid) from public,anon,authenticated;
grant execute on function public.prepare_invited_play(uuid,uuid) to service_role;
grant execute on function public.mark_invited_round_visible(uuid,uuid) to service_role;
grant execute on function public.update_invited_round_draft(uuid,uuid,public.semantic_option,public.semantic_option,public.friend_confidence,integer) to service_role;
grant execute on function public.lock_invited_round(uuid,uuid,public.semantic_option,public.semantic_option,public.friend_confidence,uuid) to service_role;
grant execute on function public.acknowledge_invited_reveal(uuid,uuid) to service_role;
