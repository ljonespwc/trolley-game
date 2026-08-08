alter table public.invitations
  add column creation_idempotency_key uuid unique,
  add column subject_disclosure_policy_version text not null default 'pair-mutual-v1';

create table public.email_suppressions (
  recipient_email_hash text primary key,
  reason text not null check (reason in ('bounced','complained','abuse')),
  source_invitation_id uuid references public.invitations(id),
  created_at timestamptz not null default now()
);
alter table public.email_suppressions enable row level security;
revoke all on public.email_suppressions from anon, authenticated;
grant all on public.email_suppressions to service_role;

create unique index email_events_invitation_message_attempt_status_unique
on public.email_events(invitation_id,message_type,attempt,status) where invitation_id is not null;

create function app_private.prevent_invalid_invitation_transition()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.state = old.state then return new; end if;
  if old.state in ('completed','declined','revoked','expired') then
    raise exception 'terminal invitation cannot transition' using errcode='55000';
  end if;
  if not (
    (old.state='created' and new.state in ('claimed','declined','revoked','expired')) or
    (old.state='claimed' and new.state in ('started','declined','revoked','expired')) or
    (old.state='started' and new.state in ('completed','revoked','expired'))
  ) then raise exception 'invalid invitation transition' using errcode='55000'; end if;
  return new;
end; $$;
create trigger invitations_valid_transition before update of state on public.invitations
for each row execute function app_private.prevent_invalid_invitation_transition();

create function public.create_invitation(
  p_user_id uuid, p_question_set_id uuid, p_channel public.invitation_channel,
  p_recipient_email_hash text, p_recipient_email_encrypted text,
  p_recipient_label text, p_relationship_label public.relationship_label,
  p_token_hash text, p_idempotency_key uuid, p_disclosure_policy_version text
)
returns table(invitation_id uuid,circle_id uuid,already_created boolean)
language plpgsql security definer set search_path='' as $$
declare target_circle public.circles%rowtype; created public.invitations%rowtype; existing public.invitations%rowtype;
  profile_name text; count_24 integer; count_30 integer; live_links integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('invite-create:'||p_user_id::text,0));
  if not exists(select 1 from auth.users u where u.id=p_user_id and u.email_confirmed_at is not null) then
    raise exception 'verified user required' using errcode='42501'; end if;
  select display_name into profile_name from public.profiles where user_id=p_user_id and deleted_at is null;
  if profile_name is null then raise exception 'active profile required' using errcode='42501'; end if;
  if not exists(select 1 from public.play_runs pr where pr.user_id=p_user_id and pr.question_set_id=p_question_set_id and pr.status='completed' and pr.aggregate_eligible) then
    raise exception 'completed exact-set run required' using errcode='55000'; end if;
  select * into existing from public.invitations i where i.creation_idempotency_key=p_idempotency_key;
  if found then
    if existing.subject_user_id<>p_user_id then raise exception 'idempotency key belongs to another subject' using errcode='42501'; end if;
    return query select existing.id,existing.circle_id,true; return;
  end if;
  select count(*)::integer into count_24 from public.invitations i where i.subject_user_id=p_user_id and i.created_at>now()-interval '24 hours';
  select count(*)::integer into count_30 from public.invitations i where i.subject_user_id=p_user_id and i.created_at>now()-interval '30 days';
  if count_24>=20 or count_30>=100 then raise exception 'invitation rate limit reached' using errcode='54000'; end if;
  insert into public.circles(question_set_id,owner_user_id,subject_user_id,title)
    values(p_question_set_id,p_user_id,p_user_id,profile_name||'''s Circle')
    on conflict(question_set_id,owner_user_id) do update set updated_at=now() returning * into target_circle;
  insert into public.circle_memberships(circle_id,user_id,role,status)
    values(target_circle.id,p_user_id,'owner','active') on conflict do nothing;
  if p_channel='email' then
    if p_recipient_email_hash is null or p_recipient_email_encrypted is null
      or char_length(btrim(coalesce(p_recipient_label,''))) not between 1 and 40 or p_relationship_label is null
    then raise exception 'email invitation fields required' using errcode='22023'; end if;
    if exists(select 1 from public.email_suppressions s where s.recipient_email_hash=p_recipient_email_hash) then
      raise exception 'recipient unavailable for non-security email' using errcode='55000'; end if;
  else
    if p_recipient_email_hash is not null or p_recipient_email_encrypted is not null then
      raise exception 'claimable link cannot bind email before acceptance' using errcode='22023'; end if;
    select count(*)::integer into live_links from public.invitations i where i.subject_user_id=p_user_id and i.channel='claimable_link'
      and i.state='created' and i.expires_at>now();
    if live_links>=3 then raise exception 'three live claimable links already exist' using errcode='54000'; end if;
  end if;
  insert into public.invitations(circle_id,subject_user_id,inviter_user_id,channel,recipient_email_hash,
    recipient_email_encrypted,recipient_label,relationship_label,token_hash,state,expires_at,creation_idempotency_key,subject_disclosure_policy_version)
  values(target_circle.id,p_user_id,p_user_id,p_channel,p_recipient_email_hash,p_recipient_email_encrypted,
    nullif(btrim(p_recipient_label),''),p_relationship_label,p_token_hash,'created',
    now()+case when p_channel='email' then interval '30 days' else interval '7 days' end,p_idempotency_key,p_disclosure_policy_version)
  returning * into created;
  insert into public.consent_events(user_id,scope,circle_id,invitation_id,value,policy_version)
    values(p_user_id,'pair_mutual_visibility',target_circle.id,created.id,true,p_disclosure_policy_version);
  if p_channel='email' then
    insert into public.email_events(user_id,invitation_id,message_type,recipient_email_hash,status,attempt)
      values(p_user_id,created.id,'invitation',p_recipient_email_hash,'queued',1);
  end if;
  return query select created.id,created.circle_id,false;
end; $$;

create function public.accept_invitation(p_token_hash text,p_user_id uuid,p_verified_email_hash text,p_policy_version text)
returns table(invitation_id uuid,circle_id uuid,invitation_state public.invitation_state,already_accepted boolean)
language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.token_hash=p_token_hash for update;
  if not found then raise exception 'invitation unavailable' using errcode='42501'; end if;
  if not exists(select 1 from auth.users u where u.id=p_user_id and u.email_confirmed_at is not null) then raise exception 'verified user required' using errcode='42501'; end if;
  if target.expires_at<=now() and target.state not in ('completed','declined','revoked','expired') then
    update public.invitations set state='expired' where id=target.id; raise exception 'invitation expired' using errcode='55000';
  end if;
  if target.state in ('declined','revoked','expired') then raise exception 'invitation unavailable' using errcode='55000'; end if;
  if target.accepted_user_id=p_user_id and target.state in ('claimed','started','completed') then
    return query select target.id,target.circle_id,target.state,true; return; end if;
  if target.state<>'created' then raise exception 'challenge already claimed' using errcode='55000'; end if;
  if target.subject_user_id=p_user_id then raise exception 'subject cannot claim own invitation' using errcode='42501'; end if;
  if target.channel='email' and target.recipient_email_hash is distinct from p_verified_email_hash then
    raise exception 'use the invited email address' using errcode='42501'; end if;
  if exists(select 1 from public.circle_memberships cm where cm.circle_id=target.circle_id and cm.user_id=p_user_id) then
    raise exception 'circle membership already exists' using errcode='23505'; end if;
  insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status)
    values(target.circle_id,p_user_id,target.id,'predictor','active');
  insert into public.consent_events(user_id,scope,circle_id,invitation_id,value,policy_version)
    values(p_user_id,'pair_mutual_visibility',target.circle_id,target.id,true,p_policy_version);
  update public.invitations set state='claimed',accepted_user_id=p_user_id,acceptance_policy_version=p_policy_version,claimed_at=now(),
    recipient_email_hash=coalesce(recipient_email_hash,p_verified_email_hash)
    where id=target.id returning * into target;
  return query select target.id,target.circle_id,target.state,false;
end; $$;

create function public.decline_invitation(p_token_hash text,p_user_id uuid,p_verified_email_hash text)
returns public.invitation_state language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.token_hash=p_token_hash for update;
  if not found then raise exception 'invitation unavailable' using errcode='42501'; end if;
  if target.state='declined' and (target.accepted_user_id=p_user_id or (target.channel='email' and target.recipient_email_hash=p_verified_email_hash)) then return 'declined'; end if;
  if target.state not in ('created','claimed') then raise exception 'invitation cannot be declined' using errcode='55000'; end if;
  if not ((target.channel='email' and target.recipient_email_hash=p_verified_email_hash) or target.accepted_user_id=p_user_id) then
    raise exception 'decline identity mismatch' using errcode='42501'; end if;
  update public.invitations set state='declined',declined_at=now() where id=target.id;
  if target.accepted_user_id is not null then update public.circle_memberships set status='left',left_at=now()
    where circle_id=target.circle_id and user_id=target.accepted_user_id and role='predictor'; end if;
  return 'declined';
end; $$;

create function public.revoke_invitation(p_invitation_id uuid,p_user_id uuid)
returns public.invitation_state language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.id=p_invitation_id and i.subject_user_id=p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode='42501'; end if;
  if target.state='revoked' then return 'revoked'; end if;
  if target.state not in ('created','claimed','started') then raise exception 'invitation cannot be revoked' using errcode='55000'; end if;
  update public.invitations set state='revoked',revoked_at=now() where id=target.id;
  if target.accepted_user_id is not null then update public.circle_memberships set status='removed',left_at=now()
    where circle_id=target.circle_id and user_id=target.accepted_user_id and role='predictor'; end if;
  return 'revoked';
end; $$;

create function public.record_invitation_share_action(p_invitation_id uuid,p_user_id uuid,p_action public.share_action,p_platform text)
returns uuid language plpgsql security definer set search_path='' as $$
declare action_id uuid;
begin
  if not exists(select 1 from public.invitations i where i.id=p_invitation_id and i.subject_user_id=p_user_id and i.channel='claimable_link') then
    raise exception 'share action unavailable' using errcode='42501'; end if;
  insert into public.invitation_share_actions(invitation_id,actor_user_id,action,client_platform)
    values(p_invitation_id,p_user_id,p_action,left(nullif(p_platform,''),80)) returning id into action_id;
  return action_id;
end; $$;

create function public.expire_due_invitations()
returns integer language plpgsql security definer set search_path='' as $$
declare affected integer;
begin
  update public.invitations set state='expired' where state in ('created','claimed','started') and expires_at<=now();
  get diagnostics affected=row_count; return affected;
end; $$;

create function public.record_email_provider_event(p_invitation_id uuid,p_provider_message_id text,p_status public.email_status,p_attempt integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype; event_id uuid;
begin
  select * into target from public.invitations where id=p_invitation_id;
  if not found or target.channel<>'email' then raise exception 'email invitation unavailable' using errcode='42501'; end if;
  insert into public.email_events(user_id,invitation_id,message_type,provider_message_id,recipient_email_hash,status,attempt,
    sent_at,delivered_at,failed_at,bounced_at,complained_at)
  values(target.subject_user_id,target.id,'invitation',p_provider_message_id,target.recipient_email_hash,p_status,p_attempt,
    case when p_status='sent' then now() end,case when p_status='delivered' then now() end,
    case when p_status='failed' then now() end,case when p_status='bounced' then now() end,case when p_status='complained' then now() end)
  on conflict(provider_message_id,status,attempt) where provider_message_id is not null do update set provider_message_id=excluded.provider_message_id
  returning id into event_id;
  if p_status in ('bounced','complained') then insert into public.email_suppressions(recipient_email_hash,reason,source_invitation_id)
    values(target.recipient_email_hash,p_status::text,target.id) on conflict(recipient_email_hash) do nothing; end if;
  return event_id;
end; $$;

create function public.reserve_invitation_reminder(p_invitation_id uuid,p_user_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.id=p_invitation_id and i.subject_user_id=p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode='42501'; end if;
  if target.channel<>'email' or target.state not in ('created','claimed') or target.created_at>now()-interval '48 hours'
    or target.reminder_sent_at is not null then raise exception 'reminder is not eligible' using errcode='55000'; end if;
  if exists(select 1 from public.email_suppressions s where s.recipient_email_hash=target.recipient_email_hash) then
    raise exception 'recipient unavailable for non-security email' using errcode='55000'; end if;
  insert into public.email_events(user_id,invitation_id,message_type,recipient_email_hash,status,attempt)
    values(p_user_id,target.id,'reminder',target.recipient_email_hash,'queued',1)
    on conflict(invitation_id,message_type,attempt,status) where invitation_id is not null do nothing;
  if not found then return false; end if;
  return true;
end; $$;

create function public.mark_invitation_started(p_invitation_id uuid,p_user_id uuid)
returns public.invitation_state language plpgsql security definer set search_path='' as $$
declare target public.invitations%rowtype;
begin
  select * into target from public.invitations i where i.id=p_invitation_id and i.accepted_user_id=p_user_id for update;
  if not found then raise exception 'invitation unavailable' using errcode='42501'; end if;
  if target.state in ('started','completed') then return target.state; end if;
  if target.state<>'claimed' or (select count(*) from public.invited_round_presentations p where p.invitation_id=target.id and p.predictor_user_id=p_user_id)<>10 then
    raise exception 'invited round is not actionable' using errcode='55000'; end if;
  update public.invitations set state='started',started_at=now() where id=target.id;
  return 'started';
end; $$;

revoke all on function public.create_invitation(uuid,uuid,public.invitation_channel,text,text,text,public.relationship_label,text,uuid,text) from public,anon,authenticated;
revoke all on function public.accept_invitation(text,uuid,text,text) from public,anon,authenticated;
revoke all on function public.decline_invitation(text,uuid,text) from public,anon,authenticated;
revoke all on function public.revoke_invitation(uuid,uuid) from public,anon,authenticated;
revoke all on function public.record_invitation_share_action(uuid,uuid,public.share_action,text) from public,anon,authenticated;
revoke all on function public.expire_due_invitations() from public,anon,authenticated;
revoke all on function public.record_email_provider_event(uuid,text,public.email_status,integer) from public,anon,authenticated;
revoke all on function public.reserve_invitation_reminder(uuid,uuid) from public,anon,authenticated;
revoke all on function public.mark_invitation_started(uuid,uuid) from public,anon,authenticated;
grant execute on function public.create_invitation(uuid,uuid,public.invitation_channel,text,text,text,public.relationship_label,text,uuid,text) to service_role;
grant execute on function public.accept_invitation(text,uuid,text,text) to service_role;
grant execute on function public.decline_invitation(text,uuid,text) to service_role;
grant execute on function public.revoke_invitation(uuid,uuid) to service_role;
grant execute on function public.record_invitation_share_action(uuid,uuid,public.share_action,text) to service_role;
grant execute on function public.expire_due_invitations() to service_role;
grant execute on function public.record_email_provider_event(uuid,text,public.email_status,integer) to service_role;
grant execute on function public.reserve_invitation_reminder(uuid,uuid) to service_role;
grant execute on function public.mark_invitation_started(uuid,uuid) to service_role;
