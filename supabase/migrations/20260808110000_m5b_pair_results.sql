create function public.snapshot_pair_score(p_invitation_id uuid,p_user_id uuid,p_calculation_version text default 'pair-score-v1')
returns table(snapshot_id uuid,raw_friend_correct integer,raw_ai_correct integer,weighted_friend_score numeric,weighted_ai_score numeric,winner public.result_winner)
language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; target_circle public.circles%rowtype; subject_run public.play_runs%rowtype;
  source_manifest public.base_rate_manifests%rowtype; pair_manifest public.base_rate_manifests%rowtype; snap public.result_score_snapshots%rowtype;
  predictor_active boolean;
begin
  select * into target from public.invitations i where i.id=p_invitation_id for update;
  if not found or target.state<>'completed' then raise exception 'completed pair required' using errcode='42501'; end if;
  select exists(select 1 from public.circle_memberships cm where cm.circle_id=target.circle_id and cm.user_id=p_user_id and cm.status='active') into predictor_active;
  if p_user_id<>target.subject_user_id and (p_user_id<>target.accepted_user_id or not predictor_active) then raise exception 'pair access denied' using errcode='42501'; end if;
  select * into snap from public.result_score_snapshots s where s.scope='pair' and s.scope_id=target.id and s.calculation_version=p_calculation_version;
  if found then return query select snap.id,snap.raw_friend_or_human_correct,snap.raw_ai_correct,snap.weighted_friend_or_human_score,snap.weighted_ai_score,snap.winner; return; end if;
  select * into target_circle from public.circles where id=target.circle_id;
  select * into subject_run from public.play_runs r where r.user_id=target.subject_user_id and r.question_set_id=target_circle.question_set_id and r.status='completed' and r.aggregate_eligible order by created_at limit 1;
  select * into source_manifest from public.base_rate_manifests m where m.scope='personal' and m.scope_id=subject_run.id order by created_at limit 1;
  if not found then raise exception 'subject personal manifest required' using errcode='55000'; end if;
  insert into public.base_rate_manifests(scope,scope_id,question_set_id,manifest_hash)
    values('pair',target.id,target_circle.question_set_id,encode(extensions.digest(convert_to(source_manifest.manifest_hash||':'||target.id::text,'UTF8'),'sha256'),'hex')) returning * into pair_manifest;
  insert into public.base_rate_manifest_components(manifest_id,dilemma_id,dilemma_version,source,source_version,option_a_share,majority_option,majority_share,difficulty_class)
    select pair_manifest.id,c.dilemma_id,c.dilemma_version,c.source,c.source_version,c.option_a_share,c.majority_option,c.majority_share,c.difficulty_class from public.base_rate_manifest_components c where c.manifest_id=source_manifest.id;
  with scored as (select coalesce(array_agg(sr.dilemma_id order by q.position) filter(where ai.eligible),'{}') shared_ids,
    count(*) filter(where fp.predicted_option=sr.final_option)::integer friend_raw,
    count(*) filter(where ai.eligible and ai.predicted_option=sr.final_option)::integer ai_raw,
    round(coalesce(sum(case when ai.eligible and fp.predicted_option=sr.final_option then 1-case when sr.final_option='A' then br.option_a_share else 1-br.option_a_share end else 0 end),0),6) friend_weighted,
    round(coalesce(sum(case when ai.eligible and ai.predicted_option=sr.final_option then 1-case when sr.final_option='A' then br.option_a_share else 1-br.option_a_share end else 0 end),0),6) ai_weighted
  from public.self_responses sr join public.question_set_dilemmas q on q.question_set_id=target_circle.question_set_id and q.dilemma_id=sr.dilemma_id and q.dilemma_version=sr.dilemma_version
  join public.friend_predictions fp on fp.invitation_id=target.id and fp.dilemma_id=sr.dilemma_id and fp.dilemma_version=sr.dilemma_version
  join public.base_rate_manifest_components br on br.manifest_id=pair_manifest.id and br.dilemma_id=sr.dilemma_id and br.dilemma_version=sr.dilemma_version
  left join public.ai_predictions ai on ai.play_run_id=subject_run.id and ai.dilemma_id=sr.dilemma_id and ai.dilemma_version=sr.dilemma_version
  where sr.user_id=target.subject_user_id)
  insert into public.result_score_snapshots(scope,scope_id,question_set_id,base_rate_manifest_id,shared_eligible_dilemma_ids,
    raw_friend_or_human_correct,raw_ai_correct,weighted_friend_or_human_score,weighted_ai_score,winner,calculation_version)
  select 'pair',target.id,target_circle.question_set_id,pair_manifest.id,shared_ids,friend_raw,ai_raw,friend_weighted,ai_weighted,
    case when cardinality(shared_ids)=0 then 'not_applicable'::public.result_winner when abs(friend_weighted-ai_weighted)<0.05 then 'tie'::public.result_winner
      when friend_weighted>ai_weighted then 'human'::public.result_winner else 'ai'::public.result_winner end,p_calculation_version from scored returning * into snap;
  insert into public.result_score_components(result_score_snapshot_id,dilemma_id,dilemma_version,subject_actual_option,friend_or_human_prediction,ai_prediction,
    friend_or_human_correct,ai_correct,friend_or_human_weight,ai_weight,ai_followed_majority)
  select snap.id,sr.dilemma_id,sr.dilemma_version,sr.final_option,fp.predicted_option,case when ai.eligible then ai.predicted_option end,
    fp.predicted_option=sr.final_option,case when ai.eligible then ai.predicted_option=sr.final_option end,
    case when ai.eligible then case when fp.predicted_option=sr.final_option then round((1-case when sr.final_option='A' then br.option_a_share else 1-br.option_a_share end)::numeric,6) else 0 end end,
    case when ai.eligible then case when ai.predicted_option=sr.final_option then round((1-case when sr.final_option='A' then br.option_a_share else 1-br.option_a_share end)::numeric,6) else 0 end end,
    case when ai.eligible then ai.predicted_option=br.majority_option end
  from public.self_responses sr join public.question_set_dilemmas q on q.question_set_id=target_circle.question_set_id and q.dilemma_id=sr.dilemma_id and q.dilemma_version=sr.dilemma_version
  join public.friend_predictions fp on fp.invitation_id=target.id and fp.dilemma_id=sr.dilemma_id and fp.dilemma_version=sr.dilemma_version
  join public.base_rate_manifest_components br on br.manifest_id=pair_manifest.id and br.dilemma_id=sr.dilemma_id and br.dilemma_version=sr.dilemma_version
  left join public.ai_predictions ai on ai.play_run_id=subject_run.id and ai.dilemma_id=sr.dilemma_id and ai.dilemma_version=sr.dilemma_version
  where sr.user_id=target.subject_user_id order by q.position;
  return query select snap.id,snap.raw_friend_or_human_correct,snap.raw_ai_correct,snap.weighted_friend_or_human_score,snap.weighted_ai_score,snap.winner;
end; $$;

revoke all on function public.snapshot_pair_score(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.snapshot_pair_score(uuid,uuid,text) to service_role;
