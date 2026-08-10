create or replace function public.start_guest_play_with_account_profile(
  p_guest_session_id uuid,
  p_user_id uuid,
  p_question_set_id uuid,
  p_warmup_bank_version text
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
  replaced_profile_id uuid;
begin
  perform pg_advisory_xact_lock(
    hashtextextended(p_guest_session_id::text || ':' || p_question_set_id::text, 0)
  );

  if not exists (
    select 1
    from public.guest_sessions gs
    where gs.id = p_guest_session_id
      and gs.claimed_by_user_id is null
      and gs.expires_at > now()
  ) then
    raise exception 'guest session is not eligible' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from auth.users u
    where u.id = p_user_id
      and u.email_confirmed_at is not null
  ) then
    raise exception 'verified user required' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.question_sets qs
    where qs.id = p_question_set_id
      and qs.warmup_bank_version = p_warmup_bank_version
  ) then
    raise exception 'question set and warm-up bank do not match' using errcode = '22023';
  end if;

  select * into target_profile
  from public.prediction_profiles pp
  where pp.user_id = p_user_id
    and pp.warmup_bank_version = p_warmup_bank_version
    and pp.status = 'completed'
  for update;

  if target_profile.id is null then
    return;
  end if;

  select * into target_run
  from public.play_runs pr
  where pr.guest_session_id = p_guest_session_id
    and pr.question_set_id = p_question_set_id
    and pr.status <> 'abandoned'
  for update;

  if target_run.id is null then
    insert into public.play_runs (
      question_set_id,
      prediction_profile_id,
      guest_session_id,
      entry_type,
      status,
      started_at
    ) values (
      p_question_set_id,
      target_profile.id,
      p_guest_session_id,
      'direct',
      'checkpoint',
      now()
    )
    returning * into target_run;
  elsif target_run.status = 'warmup' and target_run.current_position = 0 then
    replaced_profile_id := target_run.prediction_profile_id;
    update public.play_runs
    set prediction_profile_id = target_profile.id,
        status = 'checkpoint',
        last_active_at = now()
    where id = target_run.id
    returning * into target_run;

    if replaced_profile_id is distinct from target_profile.id then
      update public.prediction_profiles pp
      set status = 'superseded'
      where pp.id = replaced_profile_id
        and pp.guest_session_id = p_guest_session_id
        and pp.status in ('assigned', 'completed')
        and not exists (
          select 1 from public.play_runs pr where pr.prediction_profile_id = pp.id
        );
    end if;
  elsif target_run.prediction_profile_id is distinct from target_profile.id then
    return;
  end if;

  update public.guest_sessions
  set last_seen_at = now(),
      expires_at = now() + interval '30 days'
  where id = p_guest_session_id;

  return query select target_run.id, target_profile.id, true, true;
end;
$$;

revoke all on function public.start_guest_play_with_account_profile(uuid, uuid, uuid, text)
from public, anon, authenticated;
grant execute on function public.start_guest_play_with_account_profile(uuid, uuid, uuid, text)
to service_role;
