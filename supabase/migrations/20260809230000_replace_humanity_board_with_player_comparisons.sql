-- Player vote splits now live inside Personal results. Remove the discontinued
-- AI-versus-Humanity forecast contest and retain only exact-set vote aggregates.

drop view if exists public.public_humanity_board;
drop table if exists public.public_board_cards;
drop type if exists public.public_board_outcome;

drop function if exists public.seal_global_ai_forecasts(uuid,text,text,text,text,jsonb);
drop trigger if exists global_ai_forecasts_immutable on public.global_ai_forecasts;
drop table if exists public.global_ai_forecasts;

alter table public.question_sets drop column if exists public_board_enabled;

delete from public.aggregate_dilemma_results
where segment_key <> 'global' or segment_value <> 'all';

create or replace function app_private.refresh_exact_dilemma_aggregate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_run_id uuid := coalesce(new.play_run_id, old.play_run_id);
  target_dilemma_id text := coalesce(new.dilemma_id, old.dilemma_id);
  target_dilemma_version integer := coalesce(new.dilemma_version, old.dilemma_version);
  target_question_set_id uuid;
  count_a integer;
  count_b integer;
  total integer;
  majority_share numeric;
begin
  select pr.question_set_id into target_question_set_id
  from public.play_runs pr where pr.id = target_run_id;

  select count(*) filter (where sr.final_option = 'A')::integer,
         count(*) filter (where sr.final_option = 'B')::integer
    into count_a, count_b
  from public.self_responses sr
  join public.play_runs pr on pr.id = sr.play_run_id
  where pr.question_set_id = target_question_set_id
    and sr.dilemma_id = target_dilemma_id
    and sr.dilemma_version = target_dilemma_version
    and sr.aggregate_eligible;

  total := count_a + count_b;
  majority_share := case when total = 0 then null else greatest(count_a, count_b)::numeric / total end;

  insert into public.aggregate_dilemma_results
    (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value,
     option_a_count,option_b_count,eligible_count,majority_option,majority_share,
     difficulty_class,refreshed_at,suppressed)
  values (
    target_question_set_id,target_dilemma_id,target_dilemma_version,'global','all',
    count_a,count_b,total,
    case when total < 20 or count_a = count_b then null
      when count_a > count_b then 'A'::public.semantic_option else 'B'::public.semantic_option end,
    case when total < 20 then null else majority_share end,
    case when total < 20 then null else app_private.difficulty_for_share(majority_share) end,
    now(),total < 20
  ) on conflict (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value)
  do update set option_a_count=excluded.option_a_count, option_b_count=excluded.option_b_count,
    eligible_count=excluded.eligible_count, majority_option=excluded.majority_option,
    majority_share=excluded.majority_share, difficulty_class=excluded.difficulty_class,
    refreshed_at=excluded.refreshed_at, suppressed=excluded.suppressed;

  return coalesce(new, old);
end;
$$;

delete from public.analytics_events
where event_name in ('humanity_board_viewed','humanity_board_play_clicked','public_card_shared');

alter table public.analytics_events drop constraint if exists analytics_events_event_name_check;
alter table public.analytics_events add constraint analytics_events_event_name_check check (event_name in (
  'landing_viewed','mode_selected','age_confirmed','play_started','warmup_answered',
  'prediction_batch_requested','prediction_batch_completed','dilemma_viewed','self_answer_locked',
  'invited_round_locked','round_reveal_viewed','game_completed','other_mode_offered','other_mode_started',
  'result_tab_viewed','claim_started','claim_completed','invite_created','invite_delivery_updated',
  'invite_share_action_recorded','invite_claimed','invite_started','invite_completed','reminder_sent',
  'circle_threshold_unlocked','recursive_invite_created','consent_changed','account_deletion_requested'
));

drop view if exists public.analytics_acquisition_funnel;
create view public.analytics_acquisition_funnel as
select date_trunc('day',occurred_at) event_day,mode,event_name,count(*) events,
  count(distinct coalesce(pseudonymous_user_id::text,play_run_id::text)) actors
from public.analytics_events
where event_name in ('landing_viewed','mode_selected','play_started','self_answer_locked','game_completed','result_tab_viewed')
group by 1,2,3;
revoke all on public.analytics_acquisition_funnel from anon,authenticated;
grant select on public.analytics_acquisition_funnel to service_role;

create or replace function public.perform_admin_operation(p_actor_user_id uuid,p_action text,p_target_id text,p_parameters jsonb,p_reason text)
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
    if next_status='published' and
      (select count(*) from public.pilot_base_rates p where p.question_set_id=target_set.id and p.approved_at is not null)<>10 then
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

comment on table public.aggregate_dilemma_results is
  'Exact-set player vote aggregates used inside Personal results. V1 stores only global/all rows and suppresses splits below 20 eligible answers.';
