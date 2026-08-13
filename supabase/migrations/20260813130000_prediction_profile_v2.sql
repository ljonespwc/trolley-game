begin;

alter table public.prediction_profile_assignments
  drop constraint prediction_profile_assignments_position_check;
alter table public.prediction_profile_assignments
  add constraint prediction_profile_assignments_position_check
  check (position between 1 and 6);

insert into public.profile_questions (
  id, version, question_type, dimension, prompt, option_a_label,
  option_b_label, assignment_weight, exclusion_group, status
) values
  ('warm_recipe_timer_v2', 2, 'anchor', 'Rules vs judgment',
   'A recipe says 30 minutes, but it looks ready at 22. What do you do?',
   'Take it out now', 'Give it the full 30 minutes', 1, null, 'draft'),
  ('warm_arcade_prize_v2', 2, 'anchor', 'Risk',
   'You have enough arcade tickets for a small prize, or one shot at a much bigger prize. What do you do?',
   'Take the small prize', 'Try for the bigger prize', 1, null, 'draft'),
  ('warm_movie_talker_v2', 2, 'oblique', 'Conflict response',
   'Someone nearby keeps talking through a movie. What do you do?',
   'Ask them to stop', 'Let it go', 1, null, 'draft'),
  ('warm_dinner_bill_v2', 2, 'oblique', 'Everyday fairness',
   'Your group shared dinner, but one person ordered much more. What feels fairest?',
   'Split the bill evenly', 'Pay for what you ordered', 1, null, 'draft'),
  ('warm_finale_wait_v2', 2, 'oblique', 'Commitment',
   'You promised to watch a show''s finale with a friend, but they cannot watch for a week. What do you do?',
   'Wait and watch together', 'Watch now and rewatch it later', 1, null, 'draft'),
  ('warm_new_city_v2', 2, 'oblique', 'Planning style',
   'You have a free afternoon in a new city. What do you do?',
   'Make a plan', 'Wander and decide as I go', 1, null, 'draft')
on conflict (id, version) do update set
  question_type = excluded.question_type,
  dimension = excluded.dimension,
  prompt = excluded.prompt,
  option_a_label = excluded.option_a_label,
  option_b_label = excluded.option_b_label,
  assignment_weight = excluded.assignment_weight,
  exclusion_group = excluded.exclusion_group,
  status = excluded.status;

update public.question_sets
set warmup_bank_version = 'trolley-warmups-v2',
    content_hash = case slug
      when 'high-stakes-v1' then 'fde0e19f5f7fe10d15eaeb7be765a8ca394c1134872ac3b78e4b1a5798c7c2dd'
      when 'social-stakes-v1' then '58e6425aaa7c43a39f9e7a58044116f290e22222b4de02783b7177484b162138'
      else content_hash
    end
where slug in ('high-stakes-v1', 'social-stakes-v1')
  and status = 'draft';

delete from public.question_set_profile_questions
where question_set_id in (
  '10000000-0000-4000-8000-000000000001'::uuid,
  '10000000-0000-4000-8000-000000000002'::uuid
);

insert into public.question_set_profile_questions (
  question_set_id, profile_question_id, profile_question_version,
  eligible, assignment_group
)
select question_set_id, profile_question_id, 2, true, assignment_group
from (values
  ('warm_recipe_timer_v2', 'anchor'),
  ('warm_arcade_prize_v2', 'anchor'),
  ('warm_movie_talker_v2', 'oblique'),
  ('warm_dinner_bill_v2', 'oblique'),
  ('warm_finale_wait_v2', 'oblique'),
  ('warm_new_city_v2', 'oblique')
) as questions(profile_question_id, assignment_group)
cross join (values
  ('10000000-0000-4000-8000-000000000001'::uuid),
  ('10000000-0000-4000-8000-000000000002'::uuid)
) as sets(question_set_id);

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
  required_count integer;
  required_anchors integer;
  required_obliques integer;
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

  if p_warmup_bank_version = 'trolley-warmups-v2' then
    required_count := 6;
    required_anchors := 2;
    required_obliques := 4;
  elsif p_warmup_bank_version = 'trolley-warmups-v1' then
    required_count := 4;
    required_anchors := 1;
    required_obliques := 3;
  else
    raise exception 'unsupported warm-up bank version' using errcode = '22023';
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
    from jsonb_to_recordset(p_assignments)
      as item(question_id text, question_version integer, position integer, option_order_variant text)
    join public.profile_questions pq
      on pq.id = item.question_id and pq.version = item.question_version
    join public.question_set_profile_questions qspq
      on qspq.question_set_id = p_question_set_id
      and qspq.profile_question_id = item.question_id
      and qspq.profile_question_version = item.question_version
      and qspq.eligible;

    if assignment_count <> required_count
      or anchor_count <> required_anchors
      or oblique_count <> required_obliques then
      raise exception 'assignment has the wrong warm-up composition' using errcode = '22023';
    end if;

    insert into public.prediction_profiles (warmup_bank_version, guest_session_id, assignment_hash)
    values (p_warmup_bank_version, p_guest_session_id, p_assignment_hash)
    returning * into target_profile;

    insert into public.prediction_profile_assignments
      (prediction_profile_id, profile_question_id, profile_question_version, position, option_order_variant)
    select target_profile.id, item.question_id, item.question_version, item.position, item.option_order_variant
    from jsonb_to_recordset(p_assignments)
      as item(question_id text, question_version integer, position integer, option_order_variant text);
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

create or replace function public.submit_guest_warmup(
  p_guest_session_id uuid,
  p_play_run_id uuid,
  p_profile_question_id text,
  p_profile_question_version integer,
  p_semantic_option public.semantic_option,
  p_idempotency_key uuid
)
returns table (
  response_id uuid,
  completed_count integer,
  profile_completed boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_run public.play_runs%rowtype;
  target_assignment public.prediction_profile_assignments%rowtype;
  target_response public.profile_responses%rowtype;
  answer_count integer;
  required_count integer;
  target_bank_version text;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_guest_session_id::text || ':' || p_play_run_id::text, 0));

  select * into target_run from public.play_runs pr
  where pr.id = p_play_run_id and pr.guest_session_id = p_guest_session_id
    and pr.status in ('warmup', 'checkpoint')
  for update;
  if target_run.id is null then
    raise exception 'run is not available to this guest' using errcode = '42501';
  end if;

  select pp.warmup_bank_version into target_bank_version
  from public.prediction_profiles pp where pp.id = target_run.prediction_profile_id;
  if target_bank_version = 'trolley-warmups-v2' then
    required_count := 6;
  elsif target_bank_version = 'trolley-warmups-v1' then
    required_count := 4;
  else
    raise exception 'unsupported warm-up bank version' using errcode = '22023';
  end if;

  select * into target_assignment from public.prediction_profile_assignments ppa
  where ppa.prediction_profile_id = target_run.prediction_profile_id
    and ppa.profile_question_id = p_profile_question_id
    and ppa.profile_question_version = p_profile_question_version;
  if target_assignment.prediction_profile_id is null then
    raise exception 'question is not assigned to this profile' using errcode = '42501';
  end if;

  select * into target_response from public.profile_responses pr
  where pr.idempotency_key = p_idempotency_key;
  if target_response.id is null then
    select * into target_response from public.profile_responses pr
    where pr.prediction_profile_id = target_run.prediction_profile_id
      and pr.profile_question_id = p_profile_question_id
      and pr.profile_question_version = p_profile_question_version;
  end if;

  if target_response.id is null then
    insert into public.profile_responses
      (prediction_profile_id, profile_question_id, profile_question_version, semantic_option,
       display_order, option_order_variant, idempotency_key)
    values
      (target_run.prediction_profile_id, p_profile_question_id, p_profile_question_version,
       p_semantic_option, target_assignment.position, target_assignment.option_order_variant, p_idempotency_key)
    returning * into target_response;
  elsif target_response.prediction_profile_id <> target_run.prediction_profile_id
    or target_response.profile_question_id <> p_profile_question_id
    or target_response.semantic_option <> p_semantic_option then
    raise exception 'warm-up response conflict' using errcode = '23505';
  end if;

  select count(*)::integer into answer_count from public.profile_responses pr
  where pr.prediction_profile_id = target_run.prediction_profile_id;

  if answer_count = required_count then
    update public.prediction_profiles set status = 'completed', completed_at = coalesce(completed_at, now())
    where id = target_run.prediction_profile_id and status = 'assigned';
    update public.play_runs set status = 'checkpoint', last_active_at = now()
    where id = target_run.id and status = 'warmup';
  else
    update public.play_runs set last_active_at = now() where id = target_run.id;
  end if;

  update public.guest_sessions
  set last_seen_at = now(), expires_at = now() + interval '30 days'
  where id = p_guest_session_id;

  return query select target_response.id, answer_count, answer_count = required_count;
end;
$$;

revoke all on function public.start_guest_play(uuid, uuid, text, text, jsonb)
from public, anon, authenticated;
grant execute on function public.start_guest_play(uuid, uuid, text, text, jsonb)
to service_role;
revoke all on function public.submit_guest_warmup(uuid, uuid, text, integer, public.semantic_option, uuid)
from public, anon, authenticated;
grant execute on function public.submit_guest_warmup(uuid, uuid, text, integer, public.semantic_option, uuid)
to service_role;

insert into public.admin_audit_events (
  actor_user_id, action, target_type, target_id, reason
)
select null, 'activate_prediction_profile_v2', 'content_catalog',
  'trolley-v1-prd-1.23',
  'Add the six-question warm-up bank and semantic prediction prompt while preserving v1 profiles and synthetic responses'
where not exists (
  select 1 from public.admin_audit_events
  where action = 'activate_prediction_profile_v2'
    and target_id = 'trolley-v1-prd-1.23'
);

do $$
begin
  if (select count(*) from public.profile_questions where version = 1) < 10 then
    raise exception 'legacy v1 warm-up questions were not preserved';
  end if;
  if (select count(*) from public.profile_questions where version = 2) <> 6 then
    raise exception 'v2 warm-up bank is incomplete';
  end if;
  if (select count(*) from public.question_set_profile_questions) <> 12 then
    raise exception 'active warm-up mappings are incomplete';
  end if;
  if exists (
    select 1 from public.question_sets
    where slug in ('high-stakes-v1', 'social-stakes-v1')
      and warmup_bank_version <> 'trolley-warmups-v2'
  ) then
    raise exception 'question sets did not advance to warm-up v2';
  end if;
end;
$$;

commit;
