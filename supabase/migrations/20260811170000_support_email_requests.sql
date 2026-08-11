alter table public.rate_limit_counters
  drop constraint rate_limit_counters_action_check;

alter table public.rate_limit_counters
  add constraint rate_limit_counters_action_check
  check (action in ('guest_create','auth_request','auth_confirm','invite_preview','invite_accept','answer_write','ai_checkpoint','support_request'));
