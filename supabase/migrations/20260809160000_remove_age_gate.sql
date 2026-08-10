create or replace function public.start_guest_play(
  p_guest_session_id uuid,
  p_question_set_id uuid,
  p_warmup_bank_version text,
  p_assignment_hash text,
  p_assignments jsonb
)
returns table (
  play_run_id uuid,
  prediction_profile_id uuid,
  profile_reused boolean,
  warmups_completed boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_profile public.prediction_profiles%rowtype;
  target_run public.play_runs%rowtype;
  assignment_count integer;
  anchor_count integer;
  oblique_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_guest_session_id::text || ':' || p_question_set_id::text, 0));

  if not exists (
    select 1 from public.guest_sessions gs
    where gs.id = p_guest_session_id
      and gs.claimed_by_user_id is null
      and gs.expires_at > now()
  ) then
    raise exception 'guest session is not eligible' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.question_sets qs
    where qs.id = p_question_set_id and qs.warmup_bank_version = p_warmup_bank_version
  ) then
    raise exception 'question set and warm-up bank do not match' using errcode = '22023';
  end if;

  select * into target_profile
  from public.prediction_profiles pp
  where pp.guest_session_id = p_guest_session_id
    and pp.warmup_bank_version = p_warmup_bank_version
    and pp.status in ('assigned', 'completed')
  for update;

  if target_profile.id is null then
    if p_assignment_hash !~ '^[0-9a-f]{64}$' then
      raise exception 'invalid assignment hash' using errcode = '22023';
    end if;

    select count(*)::integer,
      count(*) filter (where pq.question_type = 'anchor')::integer,
      count(*) filter (where pq.question_type = 'oblique')::integer
    into assignment_count, anchor_count, oblique_count
    from jsonb_to_recordset(p_assignments) as item(question_id text, question_version integer, position integer, option_order_variant text)
    join public.profile_questions pq on pq.id = item.question_id and pq.version = item.question_version;

    if assignment_count <> 4 or anchor_count <> 1 or oblique_count <> 3 then
      raise exception 'assignment must contain one anchor and three oblique questions' using errcode = '22023';
    end if;

    insert into public.prediction_profiles (warmup_bank_version, guest_session_id, assignment_hash)
    values (p_warmup_bank_version, p_guest_session_id, p_assignment_hash)
    returning * into target_profile;

    insert into public.prediction_profile_assignments
      (prediction_profile_id, profile_question_id, profile_question_version, position, option_order_variant)
    select target_profile.id, item.question_id, item.question_version, item.position, item.option_order_variant
    from jsonb_to_recordset(p_assignments) as item(question_id text, question_version integer, position integer, option_order_variant text);
  end if;

  select * into target_run
  from public.play_runs pr
  where pr.guest_session_id = p_guest_session_id
    and pr.question_set_id = p_question_set_id
    and pr.status <> 'abandoned'
  for update;

  if target_run.id is null then
    insert into public.play_runs
      (question_set_id, prediction_profile_id, guest_session_id, entry_type, status, started_at)
    values
      (p_question_set_id, target_profile.id, p_guest_session_id, 'direct',
       case when target_profile.status = 'completed' then 'checkpoint'::public.play_status else 'warmup'::public.play_status end,
       now())
    returning * into target_run;
  elsif target_run.prediction_profile_id is null then
    update public.play_runs set prediction_profile_id = target_profile.id
    where id = target_run.id returning * into target_run;
  end if;

  update public.guest_sessions
  set last_seen_at = now(), expires_at = now() + interval '30 days'
  where id = p_guest_session_id;

  return query select target_run.id, target_profile.id,
    target_profile.status = 'completed', target_profile.status = 'completed';
end;
$$;

revoke all on function public.start_guest_play(uuid, uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.start_guest_play(uuid, uuid, text, text, jsonb) to service_role;
