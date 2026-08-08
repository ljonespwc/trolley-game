alter table public.dilemma_presentations
  add column draft_sequence integer not null default 0 check (draft_sequence >= 0),
  add column draft_version text,
  add column render_idempotency_key uuid,
  add column draft_idempotency_key uuid;

create unique index dilemma_presentations_render_idempotency
on public.dilemma_presentations(render_idempotency_key)
where render_idempotency_key is not null;

create unique index dilemma_presentations_draft_idempotency
on public.dilemma_presentations(draft_idempotency_key)
where draft_idempotency_key is not null;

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
    raise exception using errcode = '55000', message = 'locked dilemma presentations are immutable';
  end if;
  return new;
end;
$$;

create trigger dilemma_presentations_locked_guard
before update or delete on public.dilemma_presentations
for each row execute function app_private.prevent_locked_presentation_changes();

create trigger self_responses_immutable
before update or delete on public.self_responses
for each row execute function app_private.prevent_locked_record_changes();

create or replace function public.prepare_direct_play(
  p_guest_session_id uuid,
  p_play_run_id uuid
)
returns table (presentation_count integer)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_run public.play_runs%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_play_run_id::text, 0));

  select * into v_run
  from public.play_runs
  where id = p_play_run_id and guest_session_id = p_guest_session_id
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'run is not available';
  end if;
  if not exists (
    select 1 from public.prediction_profiles pp
    where pp.id = v_run.prediction_profile_id and pp.status = 'completed'
  ) then
    raise exception using errcode = '55000', message = 'warm-up profile is incomplete';
  end if;

  insert into public.dilemma_presentations
    (play_run_id, dilemma_id, dilemma_version, position, option_order_variant)
  select
    v_run.id,
    qsd.dilemma_id,
    qsd.dilemma_version,
    qsd.position,
    case when random() < 0.5 then 'AB' else 'BA' end
  from public.question_set_dilemmas qsd
  where qsd.question_set_id = v_run.question_set_id
  order by qsd.position
  on conflict (play_run_id, dilemma_id, dilemma_version) do nothing;

  if (select count(*) from public.dilemma_presentations where play_run_id = v_run.id) <> 10 then
    raise exception using errcode = '55000', message = 'direct play requires exactly ten dilemmas';
  end if;

  update public.play_runs
  set status = 'playing',
      started_at = coalesce(started_at, now()),
      last_active_at = now()
  where id = v_run.id and status in ('checkpoint', 'playing');

  return query select count(*)::integer
  from public.dilemma_presentations where play_run_id = v_run.id;
end;
$$;

create or replace function public.mark_direct_dilemma_visible(
  p_guest_session_id uuid,
  p_presentation_id uuid,
  p_render_nonce uuid,
  p_idempotency_key uuid
)
returns table (
  canonical_first_rendered_at timestamptz,
  already_marked boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_presentation public.dilemma_presentations%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into v_presentation
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;

  if v_presentation.first_rendered_at is null then
    update public.dilemma_presentations
    set first_rendered_at = now(), render_idempotency_key = p_idempotency_key
    where id = p_presentation_id
    returning * into v_presentation;
    return query select v_presentation.first_rendered_at, false;
  else
    return query select v_presentation.first_rendered_at, true;
  end if;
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
  v_presentation public.dilemma_presentations%rowtype;
  v_now timestamptz := now();
begin
  if p_draft_sequence < 1 or length(p_draft_version) not between 1 and 64 then
    raise exception using errcode = '22023', message = 'invalid draft envelope';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into v_presentation
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;
  if v_presentation.first_rendered_at is null then
    raise exception using errcode = '55000', message = 'presentation is not actionable';
  end if;
  if exists (
    select 1 from public.self_responses sr
    where sr.play_run_id = v_presentation.play_run_id
      and sr.dilemma_id = v_presentation.dilemma_id
      and sr.dilemma_version = v_presentation.dilemma_version
  ) then
    raise exception using errcode = '55000', message = 'answer is already locked';
  end if;

  if v_presentation.draft_idempotency_key = p_idempotency_key
     or p_draft_sequence <= v_presentation.draft_sequence then
    return query select v_presentation.draft_option, v_presentation.draft_sequence,
      v_presentation.selection_change_count, v_presentation.draft_updated_at, true;
    return;
  end if;

  update public.dilemma_presentations as dp
  set first_selected_option = coalesce(dp.first_selected_option, p_provisional_option),
      first_selected_at = coalesce(dp.first_selected_at, v_now),
      selection_change_count = dp.selection_change_count
        + case when dp.draft_option is not null and dp.draft_option <> p_provisional_option then 1 else 0 end,
      draft_option = p_provisional_option,
      draft_sequence = p_draft_sequence,
      draft_version = p_draft_version,
      draft_idempotency_key = p_idempotency_key,
      draft_updated_at = v_now
  where id = p_presentation_id
  returning * into v_presentation;

  return query select v_presentation.draft_option, v_presentation.draft_sequence,
    v_presentation.selection_change_count, v_presentation.draft_updated_at, false;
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
  v_presentation public.dilemma_presentations%rowtype;
  v_run public.play_runs%rowtype;
  v_response public.self_responses%rowtype;
  v_locked_at timestamptz := now();
  v_server_ms integer;
  v_response_ms integer;
  v_first_selection_ms integer;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_presentation_id::text, 0));
  select dp.* into v_presentation
  from public.dilemma_presentations dp
  join public.play_runs pr on pr.id = dp.play_run_id
  where dp.id = p_presentation_id and pr.guest_session_id = p_guest_session_id
  for update of dp;
  if not found then
    raise exception using errcode = '42501', message = 'presentation is not available';
  end if;
  select * into v_run from public.play_runs where id = v_presentation.play_run_id for update;

  select * into v_response from public.self_responses where idempotency_key = p_idempotency_key;
  if found then
    select count(*)::integer into v_count from public.self_responses where play_run_id = v_run.id;
    return query select v_response.id, v_response.locked_at, v_response.final_option,
      v_response.response_ms, v_count, v_count = 10, true;
    return;
  end if;

  select * into v_response
  from public.self_responses
  where play_run_id = v_run.id
    and dilemma_id = v_presentation.dilemma_id
    and dilemma_version = v_presentation.dilemma_version;
  if found then
    select count(*)::integer into v_count from public.self_responses where play_run_id = v_run.id;
    return query select v_response.id, v_response.locked_at, v_response.final_option,
      v_response.response_ms, v_count, v_count = 10, true;
    return;
  end if;

  if v_presentation.first_rendered_at is null or v_presentation.draft_option is null
     or v_presentation.draft_option <> p_final_option then
    raise exception using errcode = '55000', message = 'a matching provisional choice is required';
  end if;

  v_server_ms := greatest(0, floor(extract(epoch from (v_locked_at - v_presentation.first_rendered_at)) * 1000)::integer);
  if p_displayed_first_rendered_at = v_presentation.first_rendered_at
     and p_displayed_response_ms is not null
     and p_displayed_response_ms >= 0
     and abs(p_displayed_response_ms - v_server_ms) <= 5000 then
    v_response_ms := v_server_ms;
  else
    v_response_ms := null;
  end if;
  if v_response_ms is not null and v_presentation.first_selected_at is not null then
    v_first_selection_ms := greatest(0, floor(extract(epoch from (v_presentation.first_selected_at - v_presentation.first_rendered_at)) * 1000)::integer);
  end if;

  insert into public.self_responses
    (play_run_id, guest_session_id, dilemma_id, dilemma_version, source_context,
     initial_option, final_option, selection_change_count, first_selection_ms,
     response_ms, idempotency_key, locked_at, aggregate_eligible)
  values
    (v_run.id, p_guest_session_id, v_presentation.dilemma_id, v_presentation.dilemma_version, 'direct',
     v_presentation.first_selected_option, p_final_option, v_presentation.selection_change_count,
     v_first_selection_ms, v_response_ms, p_idempotency_key, v_locked_at, v_run.aggregate_eligible)
  returning * into v_response;

  select count(*)::integer into v_count from public.self_responses where play_run_id = v_run.id;
  update public.play_runs
  set current_position = v_count,
      status = case when v_count = 10 then 'checkpoint'::public.play_status else 'playing'::public.play_status end,
      last_active_at = v_locked_at
  where id = v_run.id;
  update public.guest_sessions
  set expires_at = greatest(expires_at, v_locked_at + interval '30 days')
  where id = p_guest_session_id;

  return query select v_response.id, v_response.locked_at, v_response.final_option,
    v_response.response_ms, v_count, v_count = 10, false;
end;
$$;

revoke all on function public.prepare_direct_play(uuid, uuid) from public, anon, authenticated;
revoke all on function public.mark_direct_dilemma_visible(uuid, uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.update_direct_answer_draft(uuid, uuid, public.semantic_option, integer, text, uuid) from public, anon, authenticated;
revoke all on function public.lock_direct_self_answer(uuid, uuid, public.semantic_option, timestamptz, integer, uuid) from public, anon, authenticated;
grant execute on function public.prepare_direct_play(uuid, uuid) to service_role;
grant execute on function public.mark_direct_dilemma_visible(uuid, uuid, uuid, uuid) to service_role;
grant execute on function public.update_direct_answer_draft(uuid, uuid, public.semantic_option, integer, text, uuid) to service_role;
grant execute on function public.lock_direct_self_answer(uuid, uuid, public.semantic_option, timestamptz, integer, uuid) to service_role;
