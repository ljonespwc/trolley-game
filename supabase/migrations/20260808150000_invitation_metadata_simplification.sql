drop function public.create_invitation(
  uuid,uuid,public.invitation_channel,text,text,text,public.relationship_label,text,uuid,text
);

create or replace function app_private.capture_invitation_analytics()
returns trigger language plpgsql security definer set search_path='' as $$
declare circle_row public.circles%rowtype; event text;
begin
  select * into circle_row from public.circles c where c.id=new.circle_id;
  if tg_op='INSERT' then
    perform public.record_product_event('invite_created',new.subject_user_id,null,circle_row.question_set_id,null,
      jsonb_build_object('channel',new.channel));
    if exists(select 1 from public.play_runs r where r.user_id=new.subject_user_id and r.question_set_id=circle_row.question_set_id
      and r.source_invitation_id is not null and r.status='completed') then
      perform public.record_product_event('recursive_invite_created',new.subject_user_id,null,circle_row.question_set_id,null,
        jsonb_build_object('channel',new.channel));
    end if;
  elsif old.state is distinct from new.state then
    event=case new.state when 'claimed' then 'invite_claimed' when 'started' then 'invite_started' when 'completed' then 'invite_completed' end;
    if event is not null then perform public.record_product_event(event,new.accepted_user_id,null,circle_row.question_set_id,null,
      jsonb_build_object('channel',new.channel,'age_seconds',extract(epoch from now()-new.created_at)::integer)); end if;
  end if;
  return new;
end; $$;

alter table public.invitations
  drop constraint invitations_channel_fields_check,
  drop column recipient_label,
  drop column relationship_label;

alter table public.invitations
  add constraint invitations_channel_fields_check check (
    (channel='email' and recipient_email_hash is not null and recipient_email_encrypted is not null)
    or (channel='claimable_link' and recipient_email_encrypted is null)
  );

drop type public.relationship_label;

create function public.create_invitation(
  p_user_id uuid, p_question_set_id uuid, p_channel public.invitation_channel,
  p_recipient_email_hash text, p_recipient_email_encrypted text,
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
    if p_recipient_email_hash is null or p_recipient_email_encrypted is null then
      raise exception 'email address required' using errcode='22023'; end if;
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
    recipient_email_encrypted,token_hash,state,expires_at,creation_idempotency_key,subject_disclosure_policy_version)
  values(target_circle.id,p_user_id,p_user_id,p_channel,p_recipient_email_hash,p_recipient_email_encrypted,
    p_token_hash,'created',now()+case when p_channel='email' then interval '30 days' else interval '7 days' end,
    p_idempotency_key,p_disclosure_policy_version)
  returning * into created;
  insert into public.consent_events(user_id,scope,circle_id,invitation_id,value,policy_version)
    values(p_user_id,'pair_mutual_visibility',target_circle.id,created.id,true,p_disclosure_policy_version);
  if p_channel='email' then
    insert into public.email_events(user_id,invitation_id,message_type,recipient_email_hash,status,attempt)
      values(p_user_id,created.id,'invitation',p_recipient_email_hash,'queued',1);
  end if;
  return query select created.id,created.circle_id,false;
end; $$;

revoke all on function public.create_invitation(uuid,uuid,public.invitation_channel,text,text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.create_invitation(uuid,uuid,public.invitation_channel,text,text,text,uuid,text) to service_role;
