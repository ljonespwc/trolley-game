alter table public.dilemma_presentations
  add column reveal_acknowledged_at timestamptz;

create or replace function app_private.prevent_locked_presentation_changes()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if exists (
    select 1 from public.self_responses sr
    where sr.play_run_id = old.play_run_id
      and sr.dilemma_id = old.dilemma_id
      and sr.dilemma_version = old.dilemma_version
  ) then
    if tg_op = 'UPDATE'
      and old.reveal_acknowledged_at is null
      and new.reveal_acknowledged_at is not null
      and (to_jsonb(new) - 'reveal_acknowledged_at') = (to_jsonb(old) - 'reveal_acknowledged_at')
    then return new;
    end if;
    raise exception using errcode = '55000', message = 'locked dilemma presentations are immutable';
  end if;
  return new;
end;
$$;

create function public.acknowledge_direct_reveal(
  p_guest_session_id uuid,
  p_presentation_id uuid
)
returns table (acknowledged_at timestamptz, current_position integer, run_finished boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.dilemma_presentations%rowtype;
  run_row public.play_runs%rowtype;
begin
  select dp.* into target from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then raise exception using errcode = '42501', message = 'reveal not available'; end if;
  select * into run_row from public.play_runs where id = target.play_run_id;
  if not exists (
    select 1 from public.self_responses sr where sr.play_run_id = target.play_run_id
      and sr.dilemma_id = target.dilemma_id and sr.dilemma_version = target.dilemma_version
  ) then raise exception using errcode = '55000', message = 'answer must lock before reveal'; end if;
  if target.reveal_acknowledged_at is null then
    update public.dilemma_presentations
      set reveal_acknowledged_at = now()
      where id = p_presentation_id returning reveal_acknowledged_at into target.reveal_acknowledged_at;
  end if;
  return query select target.reveal_acknowledged_at, run_row.current_position, run_row.current_position = 10;
end;
$$;

revoke all on function public.acknowledge_direct_reveal(uuid,uuid) from public, anon, authenticated;
grant execute on function public.acknowledge_direct_reveal(uuid,uuid) to service_role;

create function app_private.refresh_exact_dilemma_aggregate()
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
  segment record;
  segment_a integer;
  segment_b integer;
  segment_total integer;
  segment_majority numeric;
begin
  select pr.question_set_id into target_question_set_id from public.play_runs pr where pr.id = target_run_id;
  select count(*) filter (where sr.final_option = 'A')::integer,
         count(*) filter (where sr.final_option = 'B')::integer
    into count_a, count_b
  from public.self_responses sr
  join public.play_runs pr on pr.id = sr.play_run_id
  where pr.question_set_id = target_question_set_id
    and sr.dilemma_id = target_dilemma_id and sr.dilemma_version = target_dilemma_version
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

  for segment in
    select pr.profile_question_id, pr.profile_question_version, pr.semantic_option
    from public.profile_responses pr
    join public.play_runs run on run.prediction_profile_id = pr.prediction_profile_id
    where run.id = target_run_id
  loop
    select count(*) filter (where sr.final_option = 'A')::integer,
           count(*) filter (where sr.final_option = 'B')::integer
      into segment_a, segment_b
    from public.self_responses sr
    join public.play_runs run on run.id = sr.play_run_id
    join public.profile_responses profile on profile.prediction_profile_id = run.prediction_profile_id
      and profile.profile_question_id = segment.profile_question_id
      and profile.profile_question_version = segment.profile_question_version
      and profile.semantic_option = segment.semantic_option
    where run.question_set_id = target_question_set_id
      and sr.dilemma_id = target_dilemma_id and sr.dilemma_version = target_dilemma_version
      and sr.aggregate_eligible;
    segment_total := segment_a + segment_b;
    segment_majority := case when segment_total = 0 then null else greatest(segment_a, segment_b)::numeric / segment_total end;
    insert into public.aggregate_dilemma_results
      (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value,
       option_a_count,option_b_count,eligible_count,majority_option,majority_share,
       difficulty_class,refreshed_at,suppressed)
    values (
      target_question_set_id,target_dilemma_id,target_dilemma_version,
      segment.profile_question_id,segment.semantic_option::text,
      segment_a,segment_b,segment_total,
      case when segment_total < 100 or segment_a < 20 or segment_b < 20 or segment_a = segment_b then null
        when segment_a > segment_b then 'A'::public.semantic_option else 'B'::public.semantic_option end,
      case when segment_total < 100 or segment_a < 20 or segment_b < 20 then null else segment_majority end,
      case when segment_total < 100 or segment_a < 20 or segment_b < 20 then null
        else app_private.difficulty_for_share(segment_majority) end,
      now(),segment_total < 100 or segment_a < 20 or segment_b < 20
    ) on conflict (question_set_id,dilemma_id,dilemma_version,segment_key,segment_value)
    do update set option_a_count=excluded.option_a_count, option_b_count=excluded.option_b_count,
      eligible_count=excluded.eligible_count, majority_option=excluded.majority_option,
      majority_share=excluded.majority_share, difficulty_class=excluded.difficulty_class,
      refreshed_at=excluded.refreshed_at, suppressed=excluded.suppressed;
  end loop;
  return coalesce(new, old);
end;
$$;

create trigger self_responses_refresh_exact_aggregate
after insert or update of aggregate_eligible, final_option or delete on public.self_responses
for each row execute function app_private.refresh_exact_dilemma_aggregate();
