create table public.ai_prediction_batches (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id) on delete cascade,
  checkpoint public.prediction_checkpoint not null,
  provider text not null check (provider in ('openai', 'gemini')),
  model_id text not null,
  prompt_version text not null,
  request_id text,
  sealed_payload_hash text not null check (sealed_payload_hash ~ '^[0-9a-f]{64}$'),
  status text not null check (status in ('succeeded', 'failed')),
  attempt_count integer not null check (attempt_count between 1 and 3),
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  failure_code text,
  sealed_at timestamptz not null default now(),
  unique (play_run_id, checkpoint, prompt_version),
  check ((status = 'succeeded' and failure_code is null) or (status = 'failed' and failure_code is not null))
);

alter table public.ai_prediction_batches enable row level security;
revoke all on public.ai_prediction_batches from public, anon, authenticated;
grant all on public.ai_prediction_batches to service_role;

create trigger ai_prediction_batches_immutable
before update or delete on public.ai_prediction_batches
for each row execute function app_private.prevent_locked_record_changes();

create trigger ai_predictions_immutable
before update or delete on public.ai_predictions
for each row execute function app_private.prevent_locked_record_changes();

create or replace function public.seal_ai_prediction_batch(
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
  p_predictions jsonb
)
returns table (batch_id uuid, prediction_count integer, sealed_at timestamptz, already_sealed boolean)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_run public.play_runs%rowtype;
  v_batch public.ai_prediction_batches%rowtype;
  v_expected integer;
  v_inserted integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_play_run_id::text || ':' || p_checkpoint::text, 0));
  select * into v_run from public.play_runs
  where id = p_play_run_id and guest_session_id = p_guest_session_id
  for update;
  if not found then raise exception using errcode = '42501', message = 'run is not available'; end if;

  select * into v_batch from public.ai_prediction_batches
  where play_run_id = p_play_run_id and checkpoint = p_checkpoint and prompt_version = p_prompt_version;
  if found then
    select count(*)::integer into v_inserted from public.ai_predictions
    where play_run_id = p_play_run_id and checkpoint = p_checkpoint and prompt_version = p_prompt_version;
    return query select v_batch.id, v_inserted, v_batch.sealed_at, true;
    return;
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

  return query select v_batch.id, v_inserted, v_batch.sealed_at, false;
end;
$$;

revoke all on function public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb) from public, anon, authenticated;
grant execute on function public.seal_ai_prediction_batch(uuid,uuid,public.prediction_checkpoint,text,text,text,text,text,text,integer,integer,integer,integer,text,jsonb) to service_role;

create trigger global_ai_forecasts_immutable
before update or delete on public.global_ai_forecasts
for each row execute function app_private.prevent_locked_record_changes();

create or replace function public.seal_global_ai_forecasts(
  p_question_set_id uuid,
  p_model_id text,
  p_prompt_version text,
  p_request_id text,
  p_payload_hash text,
  p_forecasts jsonb
)
returns table (forecast_count integer, sealed_at timestamptz, already_sealed boolean)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_sealed_at timestamptz := now();
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_question_set_id::text || ':global:' || p_prompt_version, 0));
  select count(*)::integer into v_count from public.global_ai_forecasts
  where question_set_id = p_question_set_id and prompt_version = p_prompt_version;
  if v_count = 10 then
    return query select v_count, min(gaf.sealed_at), true
    from public.global_ai_forecasts gaf
    where gaf.question_set_id = p_question_set_id and gaf.prompt_version = p_prompt_version;
    return;
  end if;
  if v_count <> 0 or p_payload_hash !~ '^[0-9a-f]{64}$'
     or jsonb_typeof(p_forecasts) <> 'array' or jsonb_array_length(p_forecasts) <> 10 then
    raise exception using errcode = '22023', message = 'invalid global forecast envelope';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_forecasts) as x(dilemma_id text, dilemma_version integer)
    left join public.question_set_dilemmas qsd
      on qsd.question_set_id = p_question_set_id
     and qsd.dilemma_id = x.dilemma_id and qsd.dilemma_version = x.dilemma_version
    where qsd.dilemma_id is null
  ) or (select count(distinct x.dilemma_id)::integer from jsonb_to_recordset(p_forecasts) as x(dilemma_id text)) <> 10 then
    raise exception using errcode = '22023', message = 'global forecast targets do not match question set';
  end if;

  insert into public.global_ai_forecasts
    (question_set_id, dilemma_id, dilemma_version, predicted_a_share, reason_codes,
     model_id, prompt_version, sealed_payload_hash, sealed_at, status)
  select p_question_set_id, x.dilemma_id, x.dilemma_version, x.predicted_a_share,
    coalesce(x.reason_codes, '{}'::text[]), p_model_id, p_prompt_version,
    p_payload_hash, v_sealed_at, 'active'
  from jsonb_to_recordset(p_forecasts) as x(
    dilemma_id text, dilemma_version integer, predicted_a_share numeric, reason_codes text[]
  );
  get diagnostics v_count = row_count;
  return query select v_count, v_sealed_at, false;
end;
$$;

revoke all on function public.seal_global_ai_forecasts(uuid,text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.seal_global_ai_forecasts(uuid,text,text,text,text,jsonb) to service_role;
