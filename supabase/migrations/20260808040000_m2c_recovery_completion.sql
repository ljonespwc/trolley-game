create or replace function public.complete_direct_run_without_ai(
  p_guest_session_id uuid,
  p_play_run_id uuid
)
returns table (
  response_count integer,
  completed_at timestamptz,
  already_completed boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_run public.play_runs%rowtype;
  v_count integer;
  v_was_completed boolean;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_play_run_id::text, 0));
  select * into v_run
  from public.play_runs
  where id = p_play_run_id and guest_session_id = p_guest_session_id
  for update;
  if not found then
    raise exception using errcode = '42501', message = 'run is not available';
  end if;

  select count(*)::integer into v_count
  from public.self_responses
  where play_run_id = p_play_run_id;
  if v_count <> 10 then
    raise exception using errcode = '55000', message = 'ten locked answers are required';
  end if;
  v_was_completed := v_run.status = 'completed';

  update public.play_runs as pr
  set status = 'completed',
      current_position = 10,
      completed_at = coalesce(pr.completed_at, now()),
      last_active_at = now()
  where id = p_play_run_id
  returning * into v_run;

  update public.guest_sessions
  set expires_at = greatest(expires_at, now() + interval '30 days')
  where id = p_guest_session_id;

  return query select v_count, v_run.completed_at, v_was_completed;
end;
$$;

revoke all on function public.complete_direct_run_without_ai(uuid, uuid) from public, anon, authenticated;
grant execute on function public.complete_direct_run_without_ai(uuid, uuid) to service_role;
