alter table public.email_events
  add column idempotency_key text,
  add column updated_at timestamptz not null default now(),
  add column provider_event_at timestamptz,
  add column suppressed_at timestamptz;

alter table public.email_events alter column recipient_email_hash drop not null;

delete from public.email_events event
using (
  select id from (
    select id, row_number() over (
      partition by invitation_id, message_type, attempt
      order by case status
        when 'complained' then 9 when 'bounced' then 8 when 'delivered' then 7
        when 'sent' then 6 when 'failed' then 5 when 'retrying' then 4
        when 'sending' then 3 else 2 end desc,
        created_at desc
    ) as position
    from public.email_events
    where invitation_id is not null
  ) ranked
  where position > 1
) duplicate
where event.id = duplicate.id;

update public.email_events
set idempotency_key = 'trolley/' || message_type || '/' || coalesce(invitation_id::text, id::text) || '/' || attempt::text;

alter table public.email_events
  alter column idempotency_key set not null,
  add constraint email_events_idempotency_key_length check (char_length(idempotency_key) between 1 and 256),
  add constraint email_events_recipient_required_after_queue check (
    status = 'queued' or recipient_email_hash is not null
  );

drop index if exists public.email_events_invitation_message_attempt_status_unique;
drop index if exists public.email_events_provider_status_unique;

create unique index email_events_invitation_message_attempt_unique
on public.email_events(invitation_id, message_type, attempt)
where invitation_id is not null;

create unique index email_events_idempotency_key_unique
on public.email_events(idempotency_key);

create unique index email_events_provider_message_unique
on public.email_events(provider_message_id)
where provider_message_id is not null;

create or replace function app_private.prepare_email_event()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.idempotency_key := coalesce(
    nullif(new.idempotency_key, ''),
    'trolley/' || new.message_type || '/' || coalesce(new.invitation_id::text, new.id::text) || '/' || new.attempt::text
  );
  new.updated_at := now();
  return new;
end;
$$;

create trigger email_events_prepare
before insert or update on public.email_events
for each row execute function app_private.prepare_email_event();

alter table public.email_suppressions drop constraint if exists email_suppressions_reason_check;
alter table public.email_suppressions add constraint email_suppressions_reason_check
  check (reason in ('bounced', 'complained', 'suppressed', 'abuse'));

alter table public.result_ready_notifications
  add column attempt integer not null default 1 check (attempt between 1 and 3);

create table public.email_provider_events (
  provider_event_id text primary key,
  email_event_id uuid references public.email_events(id) on delete set null,
  provider_message_id text not null,
  event_type text not null check (event_type in (
    'email.sent', 'email.delivered', 'email.delivery_delayed', 'email.failed',
    'email.bounced', 'email.complained', 'email.suppressed'
  )),
  occurred_at timestamptz not null,
  applied boolean not null,
  received_at timestamptz not null default now()
);

alter table public.email_provider_events enable row level security;
revoke all on public.email_provider_events from public, anon, authenticated;
grant all on public.email_provider_events to service_role;

create or replace function public.begin_email_delivery(
  p_email_event_id uuid,
  p_recipient_email_hash text
)
returns table (email_event_id uuid, delivery_attempt integer, idempotency_key text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.email_events%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended('email-delivery:' || p_email_event_id::text, 0));
  select * into target from public.email_events where id = p_email_event_id for update;
  if not found then raise exception 'email delivery is unavailable' using errcode = '42501'; end if;
  if target.status <> 'queued' then return; end if;
  if coalesce(p_recipient_email_hash, target.recipient_email_hash) is null then
    raise exception 'recipient email hash is required' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.email_suppressions
    where recipient_email_hash = coalesce(p_recipient_email_hash, target.recipient_email_hash)
  ) then
    update public.email_events
    set status = 'suppressed',
        recipient_email_hash = coalesce(p_recipient_email_hash, target.recipient_email_hash),
        suppressed_at = now()
    where id = target.id;
    if target.message_type = 'pair_result_ready' then
      update public.result_ready_notifications set status = 'suppressed', completed_at = now()
      where invitation_id = target.invitation_id;
    end if;
    return;
  end if;
  update public.email_events
  set status = 'sending',
      recipient_email_hash = coalesce(p_recipient_email_hash, target.recipient_email_hash)
  where id = target.id;
  return query select target.id, target.attempt, target.idempotency_key;
end;
$$;

create or replace function public.complete_email_delivery(
  p_email_event_id uuid,
  p_status text,
  p_provider_message_id text,
  p_recipient_email_hash text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  target public.email_events%rowtype;
begin
  if p_status not in ('sent', 'failed', 'suppressed') then
    raise exception 'invalid email completion status' using errcode = '22023';
  end if;
  select * into target from public.email_events where id = p_email_event_id for update;
  if not found then raise exception 'email delivery is unavailable' using errcode = '42501'; end if;
  if target.status in ('sent', 'delivered', 'bounced', 'complained', 'suppressed') then return; end if;
  if target.status not in ('queued', 'sending') then
    raise exception 'email delivery is not active' using errcode = '55000';
  end if;
  if coalesce(p_recipient_email_hash, target.recipient_email_hash) is null then
    raise exception 'recipient email hash is required' using errcode = '22023';
  end if;

  update public.email_events
  set status = p_status::public.email_status,
      provider_message_id = p_provider_message_id,
      recipient_email_hash = coalesce(p_recipient_email_hash, target.recipient_email_hash),
      sent_at = case when p_status = 'sent' then now() else sent_at end,
      failed_at = case when p_status = 'failed' then now() else failed_at end,
      suppressed_at = case when p_status = 'suppressed' then now() else suppressed_at end
  where id = target.id;

  if target.message_type = 'invitation' and p_status = 'sent' then
    update public.invitations set sent_at = coalesce(sent_at, now()) where id = target.invitation_id;
  elsif target.message_type = 'reminder' and p_status = 'sent' then
    update public.invitations set reminder_sent_at = coalesce(reminder_sent_at, now()) where id = target.invitation_id;
  elsif target.message_type = 'pair_result_ready' then
    update public.result_ready_notifications
    set status = p_status,
        provider_message_id = p_provider_message_id,
        completed_at = now()
    where invitation_id = target.invitation_id;
  end if;
end;
$$;

drop function public.reserve_invitation_reminder(uuid, uuid);
create function public.reserve_invitation_reminder(
  p_invitation_id uuid,
  p_user_id uuid
)
returns table (email_event_id uuid, delivery_attempt integer)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  invitation public.invitations%rowtype;
  latest public.email_events%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended('email-reminder:' || p_invitation_id::text, 0));
  select * into invitation from public.invitations
  where id = p_invitation_id and subject_user_id = p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode = '42501'; end if;
  if invitation.channel <> 'email' or invitation.state not in ('created', 'claimed')
     or invitation.created_at > now() - interval '48 hours' or invitation.reminder_sent_at is not null then
    raise exception 'reminder is not eligible' using errcode = '55000';
  end if;
  if exists (
    select 1 from public.email_suppressions where recipient_email_hash = invitation.recipient_email_hash
  ) then
    raise exception 'recipient unavailable for non-security email' using errcode = '55000';
  end if;

  select * into latest from public.email_events
  where invitation_id = invitation.id and message_type = 'reminder'
  order by attempt desc limit 1 for update;

  if found and latest.status = 'queued' then
    return query select latest.id, latest.attempt;
    return;
  end if;
  if found and latest.status <> 'failed' then return; end if;
  if found and latest.attempt >= 2 then return; end if;

  insert into public.email_events
    (user_id, invitation_id, message_type, recipient_email_hash, status, attempt)
  values
    (p_user_id, invitation.id, 'reminder', invitation.recipient_email_hash, 'queued', coalesce(latest.attempt, 0) + 1)
  returning id, attempt into email_event_id, delivery_attempt;
  return next;
end;
$$;

drop function public.reserve_result_ready_notification(uuid);
create function public.reserve_result_ready_notification(p_invitation_id uuid)
returns table (
  notification_invitation_id uuid,
  recipient_user_id uuid,
  friend_user_id uuid,
  email_event_id uuid,
  delivery_attempt integer
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  invitation public.invitations%rowtype;
  notification public.result_ready_notifications%rowtype;
  preference boolean;
  delivery public.email_events%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended('result-ready-email:' || p_invitation_id::text, 0));
  select * into invitation from public.invitations
  where id = p_invitation_id and state = 'completed' for update;
  if not found then raise exception 'completed invitation required' using errcode = '55000'; end if;
  select transactional_result_emails into preference from public.profiles
  where user_id = invitation.subject_user_id and deleted_at is null;
  if preference is distinct from true then return; end if;

  select * into notification from public.result_ready_notifications
  where invitation_id = invitation.id for update;
  if not found then
    insert into public.result_ready_notifications(invitation_id, recipient_user_id, status, attempt)
    values(invitation.id, invitation.subject_user_id, 'queued', 1)
    returning * into notification;
  elsif notification.status = 'failed' and notification.attempt < 3 then
    update public.result_ready_notifications
    set status = 'queued', attempt = attempt + 1, provider_message_id = null, completed_at = null, reserved_at = now()
    where invitation_id = invitation.id returning * into notification;
  elsif notification.status <> 'queued' then
    return;
  end if;

  select * into delivery from public.email_events
  where invitation_id = invitation.id and message_type = 'pair_result_ready' and attempt = notification.attempt;
  if not found then
    insert into public.email_events
      (user_id, invitation_id, message_type, recipient_email_hash, status, attempt)
    values
      (invitation.subject_user_id, invitation.id, 'pair_result_ready', null, 'queued', notification.attempt)
    returning * into delivery;
  end if;
  if delivery.status <> 'queued' then return; end if;

  return query select invitation.id, invitation.subject_user_id, invitation.accepted_user_id, delivery.id, delivery.attempt;
end;
$$;

create or replace function public.complete_result_ready_notification(
  p_invitation_id uuid,
  p_status text,
  p_provider_message_id text,
  p_recipient_email_hash text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  delivery public.email_events%rowtype;
begin
  select * into delivery from public.email_events
  where invitation_id = p_invitation_id and message_type = 'pair_result_ready'
  order by attempt desc limit 1;
  if not found then raise exception 'notification reservation required' using errcode = '55000'; end if;
  perform public.complete_email_delivery(delivery.id, p_status, p_provider_message_id, p_recipient_email_hash);
end;
$$;

create or replace function public.record_email_provider_event(
  p_invitation_id uuid,
  p_provider_message_id text,
  p_status public.email_status,
  p_attempt integer
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  invitation public.invitations%rowtype;
  delivery public.email_events%rowtype;
begin
  select * into invitation from public.invitations where id = p_invitation_id;
  if not found or invitation.channel <> 'email' then
    raise exception 'email invitation unavailable' using errcode = '42501';
  end if;
  select * into delivery from public.email_events
  where invitation_id = invitation.id and message_type = 'invitation' and attempt = p_attempt for update;
  if not found then
    insert into public.email_events
      (user_id, invitation_id, message_type, provider_message_id, recipient_email_hash, status, attempt)
    values
      (invitation.subject_user_id, invitation.id, 'invitation', p_provider_message_id,
       invitation.recipient_email_hash, p_status, p_attempt)
    returning * into delivery;
  else
    update public.email_events
    set provider_message_id = p_provider_message_id,
        recipient_email_hash = invitation.recipient_email_hash,
        status = p_status,
        sent_at = case when p_status = 'sent' then now() else sent_at end,
        delivered_at = case when p_status = 'delivered' then now() else delivered_at end,
        failed_at = case when p_status = 'failed' then now() else failed_at end,
        bounced_at = case when p_status = 'bounced' then now() else bounced_at end,
        complained_at = case when p_status = 'complained' then now() else complained_at end,
        suppressed_at = case when p_status = 'suppressed' then now() else suppressed_at end
    where id = delivery.id;
  end if;
  if p_status in ('bounced', 'complained', 'suppressed') then
    insert into public.email_suppressions(recipient_email_hash, reason, source_invitation_id)
    values(invitation.recipient_email_hash, p_status::text, invitation.id)
    on conflict(recipient_email_hash) do nothing;
  end if;
  return delivery.id;
end;
$$;

create function public.reserve_invitation_email_retry(
  p_invitation_id uuid,
  p_user_id uuid,
  p_token_hash text
)
returns table (email_event_id uuid, delivery_attempt integer)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  invitation public.invitations%rowtype;
  latest public.email_events%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended('invitation-email:' || p_invitation_id::text, 0));
  select * into invitation from public.invitations
  where id = p_invitation_id and subject_user_id = p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode = '42501'; end if;
  if invitation.channel <> 'email' or invitation.state <> 'created' then
    raise exception 'invitation email retry is not available' using errcode = '55000';
  end if;
  if invitation.sent_at is not null then return; end if;
  if exists (
    select 1 from public.email_suppressions where recipient_email_hash = invitation.recipient_email_hash
  ) then raise exception 'recipient unavailable for non-security email' using errcode = '55000'; end if;
  select * into latest from public.email_events
  where invitation_id = invitation.id and message_type = 'invitation'
  order by attempt desc limit 1 for update;
  if not found or latest.status <> 'failed' or latest.attempt >= 3 then return; end if;
  if p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid invitation token hash' using errcode = '22023'; end if;

  update public.invitations set token_hash = p_token_hash where id = invitation.id;
  insert into public.email_events
    (user_id, invitation_id, message_type, recipient_email_hash, status, attempt)
  values
    (p_user_id, invitation.id, 'invitation', invitation.recipient_email_hash, 'queued', latest.attempt + 1)
  returning id, attempt into email_event_id, delivery_attempt;
  return next;
end;
$$;

create or replace function public.record_email_webhook_event(
  p_provider_event_id text,
  p_provider_message_id text,
  p_event_type text,
  p_occurred_at timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  delivery public.email_events%rowtype;
  next_status public.email_status;
  should_apply boolean := false;
begin
  if p_event_type not in (
    'email.sent', 'email.delivered', 'email.delivery_delayed', 'email.failed',
    'email.bounced', 'email.complained', 'email.suppressed'
  ) then raise exception 'unsupported email event' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('email-webhook:' || p_provider_event_id, 0));
  if exists(select 1 from public.email_provider_events where provider_event_id = p_provider_event_id) then return false; end if;

  select * into delivery from public.email_events
  where provider_message_id = p_provider_message_id for update;
  next_status := case p_event_type
    when 'email.sent' then 'sent'::public.email_status
    when 'email.delivered' then 'delivered'::public.email_status
    when 'email.delivery_delayed' then 'retrying'::public.email_status
    when 'email.failed' then 'failed'::public.email_status
    when 'email.bounced' then 'bounced'::public.email_status
    when 'email.complained' then 'complained'::public.email_status
    when 'email.suppressed' then 'suppressed'::public.email_status
  end;

  if found and (delivery.provider_event_at is null or p_occurred_at >= delivery.provider_event_at) then
    should_apply := case delivery.status
      when 'queued' then true
      when 'sending' then true
      when 'sent' then next_status in ('retrying', 'delivered', 'failed', 'bounced', 'complained', 'suppressed')
      when 'retrying' then next_status in ('sent', 'delivered', 'failed', 'bounced', 'complained', 'suppressed')
      when 'delivered' then next_status = 'complained'
      else false
    end;
  end if;

  insert into public.email_provider_events
    (provider_event_id, email_event_id, provider_message_id, event_type, occurred_at, applied)
  values
    (p_provider_event_id, case when found then delivery.id end, p_provider_message_id, p_event_type, p_occurred_at, should_apply);

  if not should_apply then return false; end if;
  update public.email_events
  set status = next_status,
      provider_event_at = p_occurred_at,
      sent_at = case when next_status = 'sent' then coalesce(sent_at, p_occurred_at) else sent_at end,
      delivered_at = case when next_status = 'delivered' then p_occurred_at else delivered_at end,
      failed_at = case when next_status = 'failed' then p_occurred_at else failed_at end,
      bounced_at = case when next_status = 'bounced' then p_occurred_at else bounced_at end,
      complained_at = case when next_status = 'complained' then p_occurred_at else complained_at end,
      suppressed_at = case when next_status = 'suppressed' then p_occurred_at else suppressed_at end
  where id = delivery.id;

  if delivery.message_type = 'pair_result_ready' then
    update public.result_ready_notifications
    set status = case
          when next_status = 'failed' then 'failed'
          when next_status in ('bounced', 'complained', 'suppressed') then 'suppressed'
          else status
        end,
        completed_at = case
          when next_status in ('failed', 'bounced', 'complained', 'suppressed') then now()
          else completed_at
        end
    where invitation_id = delivery.invitation_id;
  end if;

  if next_status in ('bounced', 'complained', 'suppressed') and delivery.recipient_email_hash is not null then
    insert into public.email_suppressions(recipient_email_hash, reason, source_invitation_id)
    values(delivery.recipient_email_hash, next_status::text, delivery.invitation_id)
    on conflict(recipient_email_hash) do nothing;
  end if;
  return true;
end;
$$;

drop trigger if exists email_events_analytics on public.email_events;
create trigger email_events_analytics
after insert or update of status on public.email_events
for each row execute function app_private.capture_operational_analytics();

revoke all on function public.begin_email_delivery(uuid,text) from public, anon, authenticated;
revoke all on function public.complete_email_delivery(uuid,text,text,text) from public, anon, authenticated;
revoke all on function public.reserve_invitation_reminder(uuid,uuid) from public, anon, authenticated;
revoke all on function public.reserve_result_ready_notification(uuid) from public, anon, authenticated;
revoke all on function public.complete_result_ready_notification(uuid,text,text,text) from public, anon, authenticated;
revoke all on function public.record_email_provider_event(uuid,text,public.email_status,integer) from public, anon, authenticated;
revoke all on function public.reserve_invitation_email_retry(uuid,uuid,text) from public, anon, authenticated;
revoke all on function public.record_email_webhook_event(text,text,text,timestamptz) from public, anon, authenticated;

grant execute on function public.begin_email_delivery(uuid,text) to service_role;
grant execute on function public.complete_email_delivery(uuid,text,text,text) to service_role;
grant execute on function public.reserve_invitation_reminder(uuid,uuid) to service_role;
grant execute on function public.reserve_result_ready_notification(uuid) to service_role;
grant execute on function public.complete_result_ready_notification(uuid,text,text,text) to service_role;
grant execute on function public.record_email_provider_event(uuid,text,public.email_status,integer) to service_role;
grant execute on function public.reserve_invitation_email_retry(uuid,uuid,text) to service_role;
grant execute on function public.record_email_webhook_event(text,text,text,timestamptz) to service_role;
