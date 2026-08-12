-- Keep database lint useful by resolving concrete return-type and unused-argument warnings.

create or replace function public.decline_invitation(
  p_token_hash text,
  p_user_id uuid,
  p_verified_email_hash text
)
returns public.invitation_state
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.token_hash = p_token_hash for update;
  if not found then raise exception 'invitation unavailable' using errcode = '42501'; end if;
  if target.state = 'declined'
    and (target.accepted_user_id = p_user_id
      or (target.channel = 'email' and target.recipient_email_hash = p_verified_email_hash)) then
    return 'declined'::public.invitation_state;
  end if;
  if target.state not in ('created', 'claimed') then
    raise exception 'invitation cannot be declined' using errcode = '55000';
  end if;
  if not ((target.channel = 'email' and target.recipient_email_hash = p_verified_email_hash)
    or target.accepted_user_id = p_user_id) then
    raise exception 'decline identity mismatch' using errcode = '42501';
  end if;
  update public.invitations set state = 'declined', declined_at = now() where id = target.id;
  if target.accepted_user_id is not null then
    update public.circle_memberships set status = 'left', left_at = now()
    where circle_id = target.circle_id and user_id = target.accepted_user_id and role = 'predictor';
  end if;
  return 'declined'::public.invitation_state;
end;
$$;

create or replace function public.revoke_invitation(p_invitation_id uuid, p_user_id uuid)
returns public.invitation_state
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.invitations%rowtype;
begin
  select * into target from public.invitations i
  where i.id = p_invitation_id and i.subject_user_id = p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode = '42501'; end if;
  if target.state = 'revoked' then return 'revoked'::public.invitation_state; end if;
  if target.state not in ('created', 'claimed', 'started') then
    raise exception 'invitation cannot be revoked' using errcode = '55000';
  end if;
  update public.invitations set state = 'revoked', revoked_at = now() where id = target.id;
  if target.accepted_user_id is not null then
    update public.circle_memberships set status = 'removed', left_at = now()
    where circle_id = target.circle_id and user_id = target.accepted_user_id and role = 'predictor';
  end if;
  return 'revoked'::public.invitation_state;
end;
$$;

create or replace function public.mark_invitation_started(p_invitation_id uuid, p_user_id uuid)
returns public.invitation_state
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.invitations%rowtype;
begin
  select * into target from public.invitations i
  where i.id = p_invitation_id and i.accepted_user_id = p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode = '42501'; end if;
  if target.state in ('started', 'completed') then
    return target.state::public.invitation_state;
  end if;
  if target.state <> 'claimed'
    or (select count(*) from public.invited_round_presentations p
        where p.invitation_id = target.id and p.predictor_user_id = p_user_id) <> 10 then
    raise exception 'invited round is not actionable' using errcode = '55000';
  end if;
  update public.invitations set state = 'started', started_at = now() where id = target.id;
  return 'started'::public.invitation_state;
end;
$$;

create or replace function public.remove_circle_member(
  p_circle_id uuid,
  p_owner_user_id uuid,
  p_member_user_id uuid
)
returns public.membership_status
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(
    select 1 from public.circles c
    where c.id = p_circle_id and c.owner_user_id = p_owner_user_id and c.status = 'active'
  ) then raise exception 'circle owner required' using errcode = '42501'; end if;
  update public.circle_memberships set status = 'removed', left_at = now()
  where circle_id = p_circle_id and user_id = p_member_user_id
    and role = 'predictor' and status = 'active';
  if not found then raise exception 'active predictor required' using errcode = '42501'; end if;
  return 'removed'::public.membership_status;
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
  if p_render_nonce is null or p_idempotency_key is null then
    raise exception using errcode = '22023', message = 'render nonce and idempotency key are required';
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
