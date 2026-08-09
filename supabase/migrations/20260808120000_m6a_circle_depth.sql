create table public.circle_score_components (
  result_score_snapshot_id uuid not null references public.result_score_snapshots(id) on delete cascade,
  dilemma_id text not null,
  dilemma_version integer not null,
  predictor_count integer not null check (predictor_count >= 3),
  option_a_count integer not null check (option_a_count >= 0),
  option_b_count integer not null check (option_b_count >= 0),
  consensus_option public.semantic_option,
  subject_actual_option public.semantic_option not null,
  ai_prediction public.semantic_option,
  human_correct boolean,
  ai_correct boolean,
  correct_predictor_count integer not null check (correct_predictor_count >= 0),
  created_at timestamptz not null default now(),
  primary key (result_score_snapshot_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (option_a_count + option_b_count = predictor_count),
  check ((consensus_option is null and human_correct is null) or consensus_option is not null),
  check (correct_predictor_count <= predictor_count)
);

create trigger circle_score_components_immutable
before update or delete on public.circle_score_components
for each row execute function app_private.prevent_locked_record_changes();

alter table public.circle_score_components enable row level security;
revoke all on public.circle_score_components from anon, authenticated;
grant all on public.circle_score_components to service_role;

create function public.refresh_circle_score(p_circle_id uuid,p_user_id uuid)
returns table(
  snapshot_id uuid,
  completed_predictors integer,
  calculation_version text,
  raw_human_correct integer,
  raw_ai_correct integer,
  human_consensus_count integer,
  shared_eligible_count integer,
  weighted_human_score numeric,
  weighted_ai_score numeric,
  winner public.result_winner
)
language plpgsql security definer set search_path='' as $$
declare
  target public.circles%rowtype;
  subject_run public.play_runs%rowtype;
  source_manifest public.base_rate_manifests%rowtype;
  circle_manifest public.base_rate_manifests%rowtype;
  snap public.result_score_snapshots%rowtype;
  predictor_total integer;
  member_signature text;
  version text;
  consensus_total integer;
begin
  select * into target from public.circles c where c.id=p_circle_id and c.status='active';
  if not found then raise exception 'circle unavailable' using errcode='42501'; end if;
  if p_user_id<>target.owner_user_id and not exists(
    select 1 from public.circle_memberships cm
    join public.invitations i on i.id=cm.source_invitation_id and i.state='completed' and i.accepted_user_id=cm.user_id
    where cm.circle_id=target.id and cm.user_id=p_user_id and cm.status='active'
  ) then raise exception 'circle access denied' using errcode='42501'; end if;

  select count(*)::integer,
    coalesce(string_agg(cm.user_id::text||':'||i.id::text||':'||coalesce(i.completed_at::text,''),',' order by cm.user_id::text),'')
  into predictor_total,member_signature
  from public.circle_memberships cm
  join public.invitations i on i.id=cm.source_invitation_id and i.circle_id=cm.circle_id
    and i.accepted_user_id=cm.user_id and i.state='completed'
  where cm.circle_id=target.id and cm.role='predictor' and cm.status='active';
  version='circle-score-v1:'||substr(encode(extensions.digest(convert_to(member_signature,'UTF8'),'sha256'),'hex'),1,24);
  if predictor_total<3 then
    return query select null::uuid,predictor_total,version,null::integer,null::integer,null::integer,null::integer,
      null::numeric,null::numeric,'not_applicable'::public.result_winner;
    return;
  end if;

  select * into snap from public.result_score_snapshots s
    where s.scope='circle' and s.scope_id=target.id and s.calculation_version=version;
  if found then
    select count(*)::integer into consensus_total from public.circle_score_components c
      where c.result_score_snapshot_id=snap.id and c.consensus_option is not null;
    return query select snap.id,predictor_total,version,snap.raw_friend_or_human_correct,snap.raw_ai_correct,consensus_total,
      cardinality(snap.shared_eligible_dilemma_ids),snap.weighted_friend_or_human_score,snap.weighted_ai_score,snap.winner;
    return;
  end if;

  select * into subject_run from public.play_runs r where r.user_id=target.subject_user_id
    and r.question_set_id=target.question_set_id and r.status='completed' and r.aggregate_eligible
    order by r.created_at limit 1;
  if not found then raise exception 'subject run unavailable' using errcode='55000'; end if;
  select * into source_manifest from public.base_rate_manifests m where m.scope='personal' and m.scope_id=subject_run.id
    order by m.created_at limit 1;
  if not found then raise exception 'subject personal manifest required' using errcode='55000'; end if;

  insert into public.base_rate_manifests(scope,scope_id,question_set_id,manifest_hash)
  values('circle',target.id,target.question_set_id,
    encode(extensions.digest(convert_to(source_manifest.manifest_hash||':'||target.id::text||':'||version,'UTF8'),'sha256'),'hex'))
  returning * into circle_manifest;
  insert into public.base_rate_manifest_components(manifest_id,dilemma_id,dilemma_version,source,source_version,
    option_a_share,majority_option,majority_share,difficulty_class)
  select circle_manifest.id,c.dilemma_id,c.dilemma_version,c.source,c.source_version,c.option_a_share,
    c.majority_option,c.majority_share,c.difficulty_class
  from public.base_rate_manifest_components c where c.manifest_id=source_manifest.id;

  with prediction_counts as (
    select fp.dilemma_id,fp.dilemma_version,
      count(*)::integer predictor_count,
      count(*) filter(where fp.predicted_option='A')::integer option_a_count,
      count(*) filter(where fp.predicted_option='B')::integer option_b_count,
      count(*) filter(where fp.predicted_option=sr.final_option)::integer correct_predictor_count
    from public.friend_predictions fp
    join public.circle_memberships cm on cm.circle_id=fp.circle_id and cm.user_id=fp.predictor_user_id
      and cm.role='predictor' and cm.status='active'
    join public.invitations i on i.id=fp.invitation_id and i.state='completed'
      and i.accepted_user_id=fp.predictor_user_id and i.circle_id=target.id
    join public.self_responses sr on sr.user_id=target.subject_user_id and sr.dilemma_id=fp.dilemma_id
      and sr.dilemma_version=fp.dilemma_version
    where fp.circle_id=target.id
    group by fp.dilemma_id,fp.dilemma_version
  ), scored as (
    select pc.*,
      case when pc.option_a_count>pc.option_b_count then 'A'::public.semantic_option
        when pc.option_b_count>pc.option_a_count then 'B'::public.semantic_option end consensus_option,
      sr.final_option subject_actual_option,ai.predicted_option ai_prediction,ai.eligible ai_eligible,
      br.option_a_share,br.majority_option
    from prediction_counts pc
    join public.self_responses sr on sr.user_id=target.subject_user_id and sr.dilemma_id=pc.dilemma_id
      and sr.dilemma_version=pc.dilemma_version
    join public.base_rate_manifest_components br on br.manifest_id=circle_manifest.id and br.dilemma_id=pc.dilemma_id
      and br.dilemma_version=pc.dilemma_version
    left join public.ai_predictions ai on ai.play_run_id=subject_run.id and ai.dilemma_id=pc.dilemma_id
      and ai.dilemma_version=pc.dilemma_version
  ), totals as (
    select
      coalesce(array_agg(dilemma_id order by dilemma_id) filter(where consensus_option is not null and ai_eligible),'{}') shared_ids,
      count(*) filter(where consensus_option=subject_actual_option)::integer human_raw,
      count(*) filter(where consensus_option is not null)::integer consensus_count,
      count(*) filter(where consensus_option is not null and ai_eligible and ai_prediction=subject_actual_option)::integer ai_raw,
      round(coalesce(sum(case when consensus_option is not null and ai_eligible and consensus_option=subject_actual_option
        then 1-case when subject_actual_option='A' then option_a_share else 1-option_a_share end else 0 end),0),6) human_weighted,
      round(coalesce(sum(case when consensus_option is not null and ai_eligible and ai_prediction=subject_actual_option
        then 1-case when subject_actual_option='A' then option_a_share else 1-option_a_share end else 0 end),0),6) ai_weighted
    from scored
  )
  insert into public.result_score_snapshots(scope,scope_id,question_set_id,base_rate_manifest_id,shared_eligible_dilemma_ids,
    raw_friend_or_human_correct,raw_ai_correct,weighted_friend_or_human_score,weighted_ai_score,winner,calculation_version)
  select 'circle',target.id,target.question_set_id,circle_manifest.id,shared_ids,human_raw,ai_raw,human_weighted,ai_weighted,
    case when cardinality(shared_ids)=0 then 'not_applicable'::public.result_winner
      when abs(human_weighted-ai_weighted)<0.05 then 'tie'::public.result_winner
      when human_weighted>ai_weighted then 'human'::public.result_winner else 'ai'::public.result_winner end,version
  from totals returning * into snap;

  with prediction_counts as (
    select fp.dilemma_id,fp.dilemma_version,
      count(*)::integer predictor_count,
      count(*) filter(where fp.predicted_option='A')::integer option_a_count,
      count(*) filter(where fp.predicted_option='B')::integer option_b_count,
      count(*) filter(where fp.predicted_option=sr.final_option)::integer correct_predictor_count
    from public.friend_predictions fp
    join public.circle_memberships cm on cm.circle_id=fp.circle_id and cm.user_id=fp.predictor_user_id
      and cm.role='predictor' and cm.status='active'
    join public.invitations i on i.id=fp.invitation_id and i.state='completed'
      and i.accepted_user_id=fp.predictor_user_id and i.circle_id=target.id
    join public.self_responses sr on sr.user_id=target.subject_user_id and sr.dilemma_id=fp.dilemma_id
      and sr.dilemma_version=fp.dilemma_version
    where fp.circle_id=target.id
    group by fp.dilemma_id,fp.dilemma_version
  ), scored as (
    select pc.*,
      case when pc.option_a_count>pc.option_b_count then 'A'::public.semantic_option
        when pc.option_b_count>pc.option_a_count then 'B'::public.semantic_option end consensus_option,
      sr.final_option subject_actual_option,case when ai.eligible then ai.predicted_option end ai_prediction,
      ai.eligible ai_eligible,br.option_a_share,br.majority_option
    from prediction_counts pc
    join public.self_responses sr on sr.user_id=target.subject_user_id and sr.dilemma_id=pc.dilemma_id
      and sr.dilemma_version=pc.dilemma_version
    join public.base_rate_manifest_components br on br.manifest_id=circle_manifest.id and br.dilemma_id=pc.dilemma_id
      and br.dilemma_version=pc.dilemma_version
    left join public.ai_predictions ai on ai.play_run_id=subject_run.id and ai.dilemma_id=pc.dilemma_id
      and ai.dilemma_version=pc.dilemma_version
  )
  insert into public.circle_score_components(result_score_snapshot_id,dilemma_id,dilemma_version,predictor_count,
    option_a_count,option_b_count,consensus_option,subject_actual_option,ai_prediction,human_correct,ai_correct,correct_predictor_count)
  select snap.id,dilemma_id,dilemma_version,predictor_count,option_a_count,option_b_count,consensus_option,
    subject_actual_option,ai_prediction,
    case when consensus_option is not null then consensus_option=subject_actual_option end,
    case when consensus_option is not null and ai_eligible then ai_prediction=subject_actual_option end,
    correct_predictor_count
  from scored;

  insert into public.result_score_components(result_score_snapshot_id,dilemma_id,dilemma_version,subject_actual_option,
    friend_or_human_prediction,ai_prediction,friend_or_human_correct,ai_correct,friend_or_human_weight,ai_weight,ai_followed_majority)
  select snap.id,c.dilemma_id,c.dilemma_version,c.subject_actual_option,c.consensus_option,c.ai_prediction,c.human_correct,c.ai_correct,
    case when c.consensus_option is not null and c.ai_prediction is not null then case when c.human_correct
      then round((1-case when c.subject_actual_option='A' then br.option_a_share else 1-br.option_a_share end)::numeric,6) else 0 end end,
    case when c.consensus_option is not null and c.ai_prediction is not null then case when c.ai_correct
      then round((1-case when c.subject_actual_option='A' then br.option_a_share else 1-br.option_a_share end)::numeric,6) else 0 end end,
    case when c.consensus_option is not null and c.ai_prediction is not null then c.ai_prediction=br.majority_option end
  from public.circle_score_components c
  join public.base_rate_manifest_components br on br.manifest_id=circle_manifest.id and br.dilemma_id=c.dilemma_id
    and br.dilemma_version=c.dilemma_version
  where c.result_score_snapshot_id=snap.id;

  select count(*)::integer into consensus_total from public.circle_score_components c
    where c.result_score_snapshot_id=snap.id and c.consensus_option is not null;
  return query select snap.id,predictor_total,version,snap.raw_friend_or_human_correct,snap.raw_ai_correct,consensus_total,
    cardinality(snap.shared_eligible_dilemma_ids),snap.weighted_friend_or_human_score,snap.weighted_ai_score,snap.winner;
end; $$;

create function public.set_circle_named_sharing(p_circle_id uuid,p_user_id uuid,p_value boolean,p_policy_version text)
returns boolean language plpgsql security definer set search_path='' as $$
declare membership public.circle_memberships%rowtype;
begin
  if char_length(btrim(p_policy_version))<1 then raise exception 'policy version required' using errcode='22023'; end if;
  select * into membership from public.circle_memberships cm where cm.circle_id=p_circle_id and cm.user_id=p_user_id
    and cm.role='predictor' and cm.status='active' for update;
  if not found then raise exception 'active predictor required' using errcode='42501'; end if;
  update public.circle_memberships set named_sharing_consent=p_value,consent_version=p_policy_version,consented_at=now()
    where id=membership.id;
  insert into public.consent_events(user_id,scope,circle_id,value,policy_version)
    values(p_user_id,'circle_named_sharing',p_circle_id,p_value,p_policy_version);
  return p_value;
end; $$;

create function public.leave_circle(p_circle_id uuid,p_user_id uuid)
returns public.membership_status language plpgsql security definer set search_path='' as $$
begin
  update public.circle_memberships set status='left',left_at=now(),named_sharing_consent=false
    where circle_id=p_circle_id and user_id=p_user_id and role='predictor' and status='active';
  if not found then raise exception 'active predictor required' using errcode='42501'; end if;
  return 'left';
end; $$;

create function public.remove_circle_member(p_circle_id uuid,p_owner_user_id uuid,p_member_user_id uuid)
returns public.membership_status language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.circles c where c.id=p_circle_id and c.owner_user_id=p_owner_user_id and c.status='active')
    then raise exception 'circle owner required' using errcode='42501'; end if;
  update public.circle_memberships set status='removed',left_at=now(),named_sharing_consent=false
    where circle_id=p_circle_id and user_id=p_member_user_id and role='predictor' and status='active';
  if not found then raise exception 'active predictor required' using errcode='42501'; end if;
  return 'removed';
end; $$;

revoke all on function public.refresh_circle_score(uuid,uuid) from public,anon,authenticated;
revoke all on function public.set_circle_named_sharing(uuid,uuid,boolean,text) from public,anon,authenticated;
revoke all on function public.leave_circle(uuid,uuid) from public,anon,authenticated;
revoke all on function public.remove_circle_member(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.refresh_circle_score(uuid,uuid) to service_role;
grant execute on function public.set_circle_named_sharing(uuid,uuid,boolean,text) to service_role;
grant execute on function public.leave_circle(uuid,uuid) to service_role;
grant execute on function public.remove_circle_member(uuid,uuid,uuid) to service_role;
