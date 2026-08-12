create table public.ai_prediction_reservations (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id) on delete cascade,
  checkpoint public.prediction_checkpoint not null,
  prompt_version text not null,
  status text not null check (status in ('generating', 'succeeded', 'failed')),
  owner_token uuid,
  lease_expires_at timestamptz,
  generation integer not null default 1 check (generation > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (play_run_id, checkpoint, prompt_version),
  check (
    (status = 'generating' and owner_token is not null and lease_expires_at is not null and completed_at is null)
    or (status in ('succeeded', 'failed') and owner_token is null and lease_expires_at is null and completed_at is not null)
  )
);

alter table public.ai_prediction_reservations enable row level security;
revoke all on public.ai_prediction_reservations from public, anon, authenticated;
grant all on public.ai_prediction_reservations to service_role;

create trigger ai_prediction_reservations_set_updated_at
before update on public.ai_prediction_reservations
for each row execute function app_private.set_updated_at();

insert into public.ai_prediction_reservations
  (play_run_id, checkpoint, prompt_version, status, owner_token, lease_expires_at, generation, completed_at)
select play_run_id, checkpoint, prompt_version, status, null, null, 1, sealed_at
from public.ai_prediction_batches
on conflict (play_run_id, checkpoint, prompt_version) do nothing;

create or replace function public.reserve_ai_prediction_checkpoint(
  p_guest_session_id uuid,
  p_play_run_id uuid,
  p_checkpoint public.prediction_checkpoint,
  p_prompt_version text,
  p_owner_token uuid
)
returns table (status text, owns_reservation boolean, generation integer, reclaimed boolean)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_batch public.ai_prediction_batches%rowtype;
  v_reservation public.ai_prediction_reservations%rowtype;
begin
  if p_prompt_version is null or btrim(p_prompt_version) = '' or p_owner_token is null then
    raise exception using errcode = '22023', message = 'invalid prediction checkpoint reservation';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(
    p_play_run_id::text || ':' || p_checkpoint::text || ':' || p_prompt_version,
    0
  ));

  if not exists (
    select 1 from public.play_runs
    where id = p_play_run_id and guest_session_id = p_guest_session_id
  ) then
    raise exception using errcode = '42501', message = 'run is not available';
  end if;

  select * into v_batch
  from public.ai_prediction_batches
  where play_run_id = p_play_run_id
    and checkpoint = p_checkpoint
    and prompt_version = p_prompt_version;

  if found then
    insert into public.ai_prediction_reservations
      (play_run_id, checkpoint, prompt_version, status, owner_token, lease_expires_at, generation, completed_at)
    values
      (p_play_run_id, p_checkpoint, p_prompt_version, v_batch.status, null, null, 1, v_batch.sealed_at)
    on conflict (play_run_id, checkpoint, prompt_version) do update
      set status = excluded.status,
          owner_token = null,
          lease_expires_at = null,
          completed_at = excluded.completed_at;
    return query select v_batch.status, false, 1, false;
    return;
  end if;

  select * into v_reservation
  from public.ai_prediction_reservations
  where play_run_id = p_play_run_id
    and checkpoint = p_checkpoint
    and prompt_version = p_prompt_version
  for update;

  if not found then
    insert into public.ai_prediction_reservations
      (play_run_id, checkpoint, prompt_version, status, owner_token, lease_expires_at)
    values
      (p_play_run_id, p_checkpoint, p_prompt_version, 'generating', p_owner_token, now() + interval '90 seconds')
    returning * into v_reservation;
    return query select v_reservation.status, true, v_reservation.generation, false;
    return;
  end if;

  if v_reservation.status in ('succeeded', 'failed') then
    return query select v_reservation.status, false, v_reservation.generation, false;
    return;
  end if;

  if v_reservation.owner_token = p_owner_token then
    return query select v_reservation.status, true, v_reservation.generation, false;
    return;
  end if;

  if v_reservation.lease_expires_at <= now() then
    update public.ai_prediction_reservations
    set owner_token = p_owner_token,
        lease_expires_at = now() + interval '90 seconds',
        generation = ai_prediction_reservations.generation + 1
    where id = v_reservation.id
    returning * into v_reservation;
    return query select v_reservation.status, true, v_reservation.generation, true;
    return;
  end if;

  return query select v_reservation.status, false, v_reservation.generation, false;
end;
$$;

revoke all on function public.reserve_ai_prediction_checkpoint(uuid,uuid,public.prediction_checkpoint,text,uuid) from public, anon, authenticated;
grant execute on function public.reserve_ai_prediction_checkpoint(uuid,uuid,public.prediction_checkpoint,text,uuid) to service_role;

drop function public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb);

create function public.seal_ai_prediction_batch(
  p_guest_session_id uuid,
  p_play_run_id uuid,
  p_checkpoint public.prediction_checkpoint,
  p_provider text,
  p_model_id text,
  p_prompt_version text,
  p_request_id text,
  p_payload_hash text,
  p_status text,
  p_attempt_count integer,
  p_latency_ms integer,
  p_input_tokens integer,
  p_output_tokens integer,
  p_failure_code text,
  p_predictions jsonb,
  p_owner_token uuid
)
returns table (batch_id uuid, prediction_count integer, sealed_at timestamptz, already_sealed boolean)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_run public.play_runs%rowtype;
  v_batch public.ai_prediction_batches%rowtype;
  v_reservation public.ai_prediction_reservations%rowtype;
  v_expected integer;
  v_inserted integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(
    p_play_run_id::text || ':' || p_checkpoint::text || ':' || p_prompt_version,
    0
  ));
  select * into v_run from public.play_runs
  where id = p_play_run_id and guest_session_id = p_guest_session_id
  for update;
  if not found then raise exception using errcode = '42501', message = 'run is not available'; end if;

  select * into v_batch from public.ai_prediction_batches
  where play_run_id = p_play_run_id and checkpoint = p_checkpoint and prompt_version = p_prompt_version;
  if found then
    insert into public.ai_prediction_reservations
      (play_run_id, checkpoint, prompt_version, status, owner_token, lease_expires_at, generation, completed_at)
    values
      (p_play_run_id, p_checkpoint, p_prompt_version, v_batch.status, null, null, 1, v_batch.sealed_at)
    on conflict (play_run_id, checkpoint, prompt_version) do update
      set status = excluded.status,
          owner_token = null,
          lease_expires_at = null,
          completed_at = excluded.completed_at;
    select count(*)::integer into v_inserted from public.ai_predictions
    where play_run_id = p_play_run_id and checkpoint = p_checkpoint and prompt_version = p_prompt_version;
    return query select v_batch.id, v_inserted, v_batch.sealed_at, true;
    return;
  end if;

  select * into v_reservation
  from public.ai_prediction_reservations
  where play_run_id = p_play_run_id
    and checkpoint = p_checkpoint
    and prompt_version = p_prompt_version
  for update;
  if not found or v_reservation.status <> 'generating' or v_reservation.owner_token is distinct from p_owner_token then
    raise exception using errcode = '55000', message = 'prediction checkpoint reservation is not owned';
  end if;

  if p_provider not in ('openai', 'gemini') or p_status not in ('succeeded', 'failed')
     or p_payload_hash !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_predictions) <> 'array'
     or jsonb_array_length(p_predictions) <> 5 then
    raise exception using errcode = '22023', message = 'invalid prediction batch envelope';
  end if;

  select count(*)::integer into v_expected
  from public.question_set_dilemmas qsd
  where qsd.question_set_id = v_run.question_set_id and qsd.checkpoint = p_checkpoint;
  if v_expected <> 5 then raise exception using errcode = '55000', message = 'checkpoint must contain five dilemmas'; end if;

  if exists (
    select 1
    from public.dilemma_presentations dp
    join public.question_set_dilemmas qsd
      on qsd.question_set_id = v_run.question_set_id
     and qsd.dilemma_id = dp.dilemma_id
     and qsd.dilemma_version = dp.dilemma_version
    where dp.play_run_id = p_play_run_id and qsd.checkpoint = p_checkpoint
      and dp.first_rendered_at is not null
  ) then
    raise exception using errcode = '55000', message = 'prediction checkpoint already rendered';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_predictions) as x(dilemma_id text, dilemma_version integer)
    left join public.question_set_dilemmas qsd
      on qsd.question_set_id = v_run.question_set_id
     and qsd.checkpoint = p_checkpoint
     and qsd.dilemma_id = x.dilemma_id
     and qsd.dilemma_version = x.dilemma_version
    where qsd.dilemma_id is null
  ) or (
    select count(distinct x.dilemma_id)::integer
    from jsonb_to_recordset(p_predictions) as x(dilemma_id text)
  ) <> 5 then
    raise exception using errcode = '22023', message = 'prediction targets do not match checkpoint';
  end if;

  insert into public.ai_prediction_batches
    (play_run_id, checkpoint, provider, model_id, prompt_version, request_id,
     sealed_payload_hash, status, attempt_count, latency_ms, input_tokens, output_tokens, failure_code)
  values
    (p_play_run_id, p_checkpoint, p_provider, p_model_id, p_prompt_version, p_request_id,
     p_payload_hash, p_status, p_attempt_count, p_latency_ms, p_input_tokens, p_output_tokens, p_failure_code)
  returning * into v_batch;

  insert into public.ai_predictions
    (play_run_id, subject_guest_session_id, dilemma_id, dilemma_version, checkpoint,
     predicted_option, confidence, reason_codes, model_id, prompt_version, request_id,
     sealed_payload_hash, sealed_at, eligible, failure_code)
  select
    p_play_run_id, p_guest_session_id, x.dilemma_id, x.dilemma_version, p_checkpoint,
    x.predicted_option::public.semantic_option,
    x.confidence::public.prediction_confidence,
    coalesce(x.reason_codes, '{}'::text[]), p_model_id, p_prompt_version, p_request_id,
    p_payload_hash, v_batch.sealed_at, x.eligible, x.failure_code
  from jsonb_to_recordset(p_predictions) as x(
    dilemma_id text, dilemma_version integer, predicted_option text, confidence text,
    reason_codes text[], eligible boolean, failure_code text
  );
  get diagnostics v_inserted = row_count;

  update public.ai_prediction_reservations
  set status = p_status,
      owner_token = null,
      lease_expires_at = null,
      completed_at = v_batch.sealed_at
  where id = v_reservation.id;

  return query select v_batch.id, v_inserted, v_batch.sealed_at, false;
end;
$$;

revoke all on function public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb,uuid) to service_role;
