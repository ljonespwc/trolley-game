alter table public.dilemma_presentations
  add column timer_paused_ms bigint not null default 0
    check (timer_paused_ms >= 0),
  add column timer_paused_at timestamptz,
  add column first_selection_active_ms integer
    check (first_selection_active_ms is null or first_selection_active_ms >= 0);

drop function public.mark_direct_dilemma_visible(uuid,uuid,uuid,uuid);

create function public.mark_direct_dilemma_visible(
  p_guest_session_id uuid,
  p_presentation_id uuid,
  p_render_nonce uuid,
  p_idempotency_key uuid
)
returns table (
  canonical_first_rendered_at timestamptz,
  active_elapsed_ms integer,
  already_marked boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.dilemma_presentations%rowtype;
  v_now timestamptz := clock_timestamp();
  was_marked boolean;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into target
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;

  was_marked := target.first_rendered_at is not null;
  if target.first_rendered_at is null then
    update public.dilemma_presentations
    set first_rendered_at = v_now,
        render_idempotency_key = p_idempotency_key
    where id = p_presentation_id
    returning * into target;
  elsif target.timer_paused_at is not null then
    update public.dilemma_presentations
    set timer_paused_ms = timer_paused_ms
          + greatest(0, floor(extract(epoch from (v_now - timer_paused_at)) * 1000)::bigint),
        timer_paused_at = null
    where id = p_presentation_id
    returning * into target;
  end if;

  return query select
    target.first_rendered_at,
    least(
      2147483647,
      greatest(
        0,
        floor(extract(epoch from (v_now - target.first_rendered_at)) * 1000)::bigint
          - target.timer_paused_ms
      )
    )::integer,
    was_marked;
end;
$$;

create or replace function public.set_direct_dilemma_timer_visibility(
  p_guest_session_id uuid,
  p_presentation_id uuid,
  p_visible boolean
)
returns table (active_elapsed_ms integer)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.dilemma_presentations%rowtype;
  v_now timestamptz := clock_timestamp();
  current_pause_ms bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into target
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found or target.first_rendered_at is null then
    raise exception using errcode = '42501', message = 'presentation timer is not available';
  end if;

  if p_visible and target.timer_paused_at is not null then
    update public.dilemma_presentations
    set timer_paused_ms = timer_paused_ms
          + greatest(0, floor(extract(epoch from (v_now - timer_paused_at)) * 1000)::bigint),
        timer_paused_at = null
    where id = p_presentation_id
    returning * into target;
  elsif not p_visible and target.timer_paused_at is null then
    update public.dilemma_presentations
    set timer_paused_at = v_now
    where id = p_presentation_id
    returning * into target;
  end if;

  current_pause_ms := target.timer_paused_ms + case
    when target.timer_paused_at is null then 0
    else greatest(0, floor(extract(epoch from (v_now - target.timer_paused_at)) * 1000)::bigint)
  end;

  return query select least(
    2147483647,
    greatest(
      0,
      floor(extract(epoch from (v_now - target.first_rendered_at)) * 1000)::bigint
        - current_pause_ms
    )
  )::integer;
end;
$$;

create or replace function public.update_direct_answer_draft(
  p_guest_session_id uuid,
  p_presentation_id uuid,
  p_provisional_option public.semantic_option,
  p_draft_sequence integer,
  p_draft_version text,
  p_idempotency_key uuid
)
returns table (
  canonical_option public.semantic_option,
  canonical_draft_sequence integer,
  selection_change_count integer,
  draft_updated_at timestamptz,
  stale boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.dilemma_presentations%rowtype;
  v_now timestamptz := clock_timestamp();
  paused_at_selection_ms bigint;
begin
  if p_draft_sequence < 1 or length(p_draft_version) not between 1 and 64 then
    raise exception using errcode = '22023', message = 'invalid draft envelope';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into target
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;
  if target.first_rendered_at is null then
    raise exception using errcode = '55000', message = 'presentation is not actionable';
  end if;
  if exists (
    select 1 from public.self_responses sr
    where sr.play_run_id = target.play_run_id
      and sr.dilemma_id = target.dilemma_id
      and sr.dilemma_version = target.dilemma_version
  ) then
    raise exception using errcode = '55000', message = 'answer is already locked';
  end if;

  if target.draft_idempotency_key = p_idempotency_key
     or p_draft_sequence <= target.draft_sequence then
    return query select target.draft_option, target.draft_sequence,
      target.selection_change_count, target.draft_updated_at, true;
    return;
  end if;

  paused_at_selection_ms := target.timer_paused_ms + case
    when target.timer_paused_at is null then 0
    else greatest(0, floor(extract(epoch from (v_now - target.timer_paused_at)) * 1000)::bigint)
  end;

  update public.dilemma_presentations as dp
  set first_selected_option = coalesce(dp.first_selected_option, p_provisional_option),
      first_selected_at = coalesce(dp.first_selected_at, v_now),
      first_selection_active_ms = coalesce(
        dp.first_selection_active_ms,
        least(
          2147483647,
          greatest(
            0,
            floor(extract(epoch from (v_now - dp.first_rendered_at)) * 1000)::bigint
              - paused_at_selection_ms
          )
        )::integer
      ),
      selection_change_count = dp.selection_change_count
        + case when dp.draft_option is not null and dp.draft_option <> p_provisional_option then 1 else 0 end,
      draft_option = p_provisional_option,
      draft_sequence = p_draft_sequence,
      draft_version = p_draft_version,
      draft_idempotency_key = p_idempotency_key,
      draft_updated_at = v_now
  where id = p_presentation_id
  returning * into target;

  return query select target.draft_option, target.draft_sequence,
    target.selection_change_count, target.draft_updated_at, false;
end;
$$;

create or replace function public.lock_direct_self_answer(
  p_guest_session_id uuid,
  p_presentation_id uuid,
  p_final_option public.semantic_option,
  p_displayed_first_rendered_at timestamptz,
  p_displayed_response_ms integer,
  p_idempotency_key uuid
)
returns table (
  response_id uuid,
  locked_at timestamptz,
  final_option public.semantic_option,
  response_ms integer,
  current_position integer,
  run_finished boolean,
  already_locked boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.dilemma_presentations%rowtype;
  target_run public.play_runs%rowtype;
  target_response public.self_responses%rowtype;
  locked_time timestamptz := clock_timestamp();
  effective_paused_ms bigint;
  server_active_ms integer;
  stored_response_ms integer;
  response_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into target
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;
  select * into target_run from public.play_runs where id = target.play_run_id for update;

  select * into target_response from public.self_responses where idempotency_key = p_idempotency_key;
  if found then
    select count(*)::integer into response_count from public.self_responses where play_run_id = target_run.id;
    return query select target_response.id, target_response.locked_at, target_response.final_option,
      target_response.response_ms, response_count, response_count = 10, true;
    return;
  end if;

  select * into target_response
  from public.self_responses
  where play_run_id = target_run.id
    and dilemma_id = target.dilemma_id
    and dilemma_version = target.dilemma_version;
  if found then
    select count(*)::integer into response_count from public.self_responses where play_run_id = target_run.id;
    return query select target_response.id, target_response.locked_at, target_response.final_option,
      target_response.response_ms, response_count, response_count = 10, true;
    return;
  end if;

  if target.first_rendered_at is null or target.draft_option is null
     or target.draft_option <> p_final_option then
    raise exception using errcode = '55000', message = 'a matching provisional choice is required';
  end if;

  effective_paused_ms := target.timer_paused_ms + case
    when target.timer_paused_at is null then 0
    else greatest(0, floor(extract(epoch from (locked_time - target.timer_paused_at)) * 1000)::bigint)
  end;
  server_active_ms := least(
    2147483647,
    greatest(
      0,
      floor(extract(epoch from (locked_time - target.first_rendered_at)) * 1000)::bigint
        - effective_paused_ms
    )
  )::integer;

  if p_displayed_first_rendered_at = target.first_rendered_at
     and p_displayed_response_ms is not null
     and p_displayed_response_ms >= 0
     and abs(p_displayed_response_ms - server_active_ms) <= 5000 then
    stored_response_ms := server_active_ms;
  else
    stored_response_ms := null;
  end if;

  insert into public.self_responses
    (play_run_id, guest_session_id, dilemma_id, dilemma_version, source_context,
     initial_option, final_option, selection_change_count, first_selection_ms,
     response_ms, idempotency_key, locked_at, aggregate_eligible)
  values
    (target_run.id, p_guest_session_id, target.dilemma_id, target.dilemma_version, 'direct',
     target.first_selected_option, p_final_option, target.selection_change_count,
     target.first_selection_active_ms, stored_response_ms, p_idempotency_key, locked_time,
     target_run.aggregate_eligible)
  returning * into target_response;

  select count(*)::integer into response_count from public.self_responses where play_run_id = target_run.id;
  update public.play_runs
  set current_position = response_count,
      status = case when response_count = 10 then 'checkpoint'::public.play_status else 'playing'::public.play_status end,
      last_active_at = locked_time
  where id = target_run.id;
  update public.guest_sessions
  set expires_at = greatest(expires_at, locked_time + interval '30 days')
  where id = p_guest_session_id;

  return query select target_response.id, target_response.locked_at, target_response.final_option,
    target_response.response_ms, response_count, response_count = 10, false;
end;
$$;

revoke all on function public.mark_direct_dilemma_visible(uuid,uuid,uuid,uuid) from public, anon, authenticated;
revoke all on function public.set_direct_dilemma_timer_visibility(uuid,uuid,boolean) from public, anon, authenticated;
grant execute on function public.mark_direct_dilemma_visible(uuid,uuid,uuid,uuid) to service_role;
grant execute on function public.set_direct_dilemma_timer_visibility(uuid,uuid,boolean) to service_role;

comment on column public.dilemma_presentations.timer_paused_ms is
  'Accumulated time that the decision screen was hidden. Excluded from active decision timing.';
comment on column public.dilemma_presentations.timer_paused_at is
  'Start of the current hidden-tab pause, or null while the decision screen is active.';
