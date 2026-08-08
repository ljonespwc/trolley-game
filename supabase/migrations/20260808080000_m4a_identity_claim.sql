alter table public.play_runs
  add column claimed_duplicate_of_play_run_id uuid references public.play_runs(id);

create table public.guest_claims (
  id uuid primary key default gen_random_uuid(),
  guest_session_id uuid not null unique references public.guest_sessions(id),
  user_id uuid not null references auth.users(id),
  idempotency_key uuid not null unique,
  claimed_run_count integer not null check (claimed_run_count >= 0),
  duplicate_run_count integer not null check (duplicate_run_count >= 0),
  created_at timestamptz not null default now()
);

alter table public.guest_claims enable row level security;
revoke all on public.guest_claims from anon, authenticated;
grant all on public.guest_claims to service_role;

drop trigger self_responses_immutable on public.self_responses;
create function app_private.prevent_self_response_answer_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'locked response records are immutable' using errcode = '55000';
  end if;
  if (to_jsonb(new) - array['user_id','aggregate_eligible'])
      <> (to_jsonb(old) - array['user_id','aggregate_eligible'])
    or (old.user_id is not null and new.user_id is distinct from old.user_id)
  then raise exception 'locked response records are immutable' using errcode = '55000';
  end if;
  return new;
end;
$$;
create trigger self_responses_immutable
before update or delete on public.self_responses
for each row execute function app_private.prevent_self_response_answer_changes();

drop trigger ai_predictions_immutable on public.ai_predictions;
create function app_private.prevent_ai_prediction_content_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then raise exception 'locked response records are immutable' using errcode = '55000'; end if;
  if (to_jsonb(new) - 'subject_user_id') <> (to_jsonb(old) - 'subject_user_id')
    or (old.subject_user_id is not null and new.subject_user_id is distinct from old.subject_user_id)
  then raise exception 'locked response records are immutable' using errcode = '55000';
  end if;
  return new;
end;
$$;
create trigger ai_predictions_immutable
before update or delete on public.ai_predictions
for each row execute function app_private.prevent_ai_prediction_content_changes();

drop trigger prediction_profile_assignments_immutable on public.prediction_profile_assignments;
create function app_private.prevent_prediction_assignment_changes()
returns trigger
language plpgsql
set search_path = ''
as $$ begin raise exception 'locked response records are immutable' using errcode = '55000'; end; $$;
create trigger prediction_profile_assignments_immutable
before update or delete on public.prediction_profile_assignments
for each row execute function app_private.prevent_prediction_assignment_changes();

create function public.claim_guest_session(
  p_guest_session_id uuid,
  p_user_id uuid,
  p_display_name text,
  p_idempotency_key uuid
)
returns table (claim_id uuid, claimed_run_count integer, duplicate_run_count integer, already_claimed boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  guest public.guest_sessions%rowtype;
  prior public.guest_claims%rowtype;
  guest_run public.play_runs%rowtype;
  canonical_run public.play_runs%rowtype;
  claimed_count integer := 0;
  duplicate_count integer := 0;
  created_claim public.guest_claims%rowtype;
begin
  if char_length(btrim(p_display_name)) not between 1 and 40 then
    raise exception using errcode = '22023', message = 'display name must be 1 to 40 characters';
  end if;
  if not exists (
    select 1 from auth.users u where u.id = p_user_id and u.email_confirmed_at is not null
  ) then raise exception using errcode = '42501', message = 'verified user required'; end if;

  perform pg_advisory_xact_lock(hashtextextended('guest-claim:' || p_guest_session_id::text, 0));
  select * into guest from public.guest_sessions gs where gs.id = p_guest_session_id for update;
  if not found then raise exception using errcode = '42501', message = 'guest session not found'; end if;
  select * into prior from public.guest_claims gc where gc.guest_session_id = p_guest_session_id;
  if found then
    if prior.user_id <> p_user_id then raise exception using errcode = '42501', message = 'guest session already claimed'; end if;
    return query select prior.id, prior.claimed_run_count, prior.duplicate_run_count, true;
    return;
  end if;
  if guest.claimed_by_user_id is not null and guest.claimed_by_user_id <> p_user_id then
    raise exception using errcode = '42501', message = 'guest session already claimed';
  end if;

  insert into public.profiles (user_id,display_name,age_16_confirmed_at)
  values (p_user_id,btrim(p_display_name),guest.age_16_confirmed_at)
  on conflict (user_id) do update set
    age_16_confirmed_at = coalesce(public.profiles.age_16_confirmed_at,excluded.age_16_confirmed_at);

  for guest_run in select * from public.play_runs pr where pr.guest_session_id = p_guest_session_id order by pr.created_at
  loop
    select * into canonical_run from public.play_runs pr
    where pr.user_id = p_user_id and pr.question_set_id = guest_run.question_set_id
      and pr.status <> 'abandoned' and pr.id <> guest_run.id
    order by pr.created_at limit 1;
    if found then
      update public.play_runs set aggregate_eligible = false,
        claimed_duplicate_of_play_run_id = canonical_run.id
      where id = guest_run.id;
      update public.self_responses set aggregate_eligible = false where play_run_id = guest_run.id;
      duplicate_count := duplicate_count + 1;
    else
      update public.play_runs set user_id = p_user_id where id = guest_run.id;
      update public.self_responses set user_id = p_user_id where play_run_id = guest_run.id;
      update public.ai_predictions set subject_user_id = p_user_id where play_run_id = guest_run.id;
      claimed_count := claimed_count + 1;
    end if;
  end loop;

  update public.prediction_profiles pp set user_id = p_user_id, guest_session_id = null
  where pp.guest_session_id = p_guest_session_id
    and not exists (
      select 1 from public.prediction_profiles existing
      where existing.user_id = p_user_id and existing.warmup_bank_version = pp.warmup_bank_version
        and existing.status in ('assigned','completed')
    );

  update public.guest_sessions set claimed_by_user_id = p_user_id, claimed_at = now()
  where id = p_guest_session_id;
  insert into public.guest_claims
    (guest_session_id,user_id,idempotency_key,claimed_run_count,duplicate_run_count)
  values (p_guest_session_id,p_user_id,p_idempotency_key,claimed_count,duplicate_count)
  returning * into created_claim;
  return query select created_claim.id,claimed_count,duplicate_count,false;
end;
$$;

revoke all on function public.claim_guest_session(uuid,uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.claim_guest_session(uuid,uuid,text,uuid) to service_role;

create index play_runs_claimed_duplicate_idx on public.play_runs(claimed_duplicate_of_play_run_id)
where claimed_duplicate_of_play_run_id is not null;
