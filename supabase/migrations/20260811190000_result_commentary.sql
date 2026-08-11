create table public.personal_result_commentaries (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id) on delete cascade,
  prompt_version text not null,
  provider text not null default 'gemini' check (provider = 'gemini'),
  model_id text not null,
  status text not null check (status in ('generating','ready','unavailable')),
  content jsonb,
  request_id text,
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  failure_code text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (play_run_id, prompt_version),
  check (
    (status = 'ready' and content is not null and jsonb_typeof(content) = 'object' and completed_at is not null and failure_code is null)
    or (status = 'unavailable' and content is null and completed_at is not null and failure_code is not null)
    or (status = 'generating' and content is null and completed_at is null and failure_code is null)
  )
);

comment on table public.personal_result_commentaries is
  'One optional, persisted Gemini post-game commentary per completed run and prompt version. Service-mediated only.';

alter table public.personal_result_commentaries enable row level security;
revoke all on public.personal_result_commentaries from anon, authenticated;
grant all on public.personal_result_commentaries to service_role;

alter table public.rate_limit_counters
  drop constraint rate_limit_counters_action_check;

alter table public.rate_limit_counters
  add constraint rate_limit_counters_action_check
  check (action in ('guest_create','auth_request','auth_confirm','invite_preview','invite_accept','answer_write','ai_checkpoint','support_request','result_commentary'));
