create table public.fixture_base_rates (
  question_set_id uuid not null references public.question_sets(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  fixture_version text not null check (fixture_version like 'local-fixture-%-not-pilot'),
  option_a_count integer not null check (option_a_count >= 0),
  option_b_count integer not null check (option_b_count >= 0),
  eligible_count integer generated always as (option_a_count + option_b_count) stored,
  created_at timestamptz not null default now(),
  primary key (question_set_id, dilemma_id, dilemma_version, fixture_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (option_a_count + option_b_count > 0)
);

comment on table public.fixture_base_rates is
  'Synthetic local-only scoring inputs. Not pilot evidence and never valid for launch claims.';

alter table public.fixture_base_rates enable row level security;
revoke all on public.fixture_base_rates from anon, authenticated;
grant all on public.fixture_base_rates to service_role;

create trigger base_rate_manifests_immutable
before update or delete on public.base_rate_manifests
for each row execute function app_private.prevent_locked_record_changes();

create trigger base_rate_manifest_components_immutable
before update or delete on public.base_rate_manifest_components
for each row execute function app_private.prevent_locked_record_changes();

create trigger result_score_snapshots_immutable
before update or delete on public.result_score_snapshots
for each row execute function app_private.prevent_locked_record_changes();

create trigger result_score_components_immutable
before update or delete on public.result_score_components
for each row execute function app_private.prevent_locked_record_changes();

create function app_private.difficulty_for_share(p_majority_share numeric)
returns public.difficulty_class
language sql
immutable
set search_path = ''
as $$
  select case
    when p_majority_share < 0.55 then 'coin_flip'::public.difficulty_class
    when p_majority_share <= 0.70 then 'split'::public.difficulty_class
    else 'lopsided'::public.difficulty_class
  end;
$$;

create function public.freeze_personal_base_rate_manifest(
  p_guest_session_id uuid,
  p_play_run_id uuid
)
returns table (manifest_id uuid, manifest_hash text, fixture_component_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_run public.play_runs%rowtype;
  target_manifest public.base_rate_manifests%rowtype;
  expected_count integer;
  component_count integer;
  fixture_count integer;
  computed_hash text;
begin
  perform pg_advisory_xact_lock(hashtextextended('manifest:' || p_play_run_id::text, 0));

  select * into target_run from public.play_runs pr
  where pr.id = p_play_run_id and pr.guest_session_id = p_guest_session_id and pr.entry_type = 'direct';
  if not found then raise exception using errcode = '42501', message = 'guest run not found'; end if;

  select * into target_manifest from public.base_rate_manifests brm
  where brm.scope = 'personal' and brm.scope_id = p_play_run_id
  order by brm.created_at limit 1;
  if found then
    return query select target_manifest.id, target_manifest.manifest_hash,
      (select count(*)::integer from public.base_rate_manifest_components c
       where c.manifest_id = target_manifest.id and c.source = 'fixture');
    return;
  end if;

  select count(*)::integer into expected_count from public.question_set_dilemmas qsd
  where qsd.question_set_id = target_run.question_set_id;
  if expected_count <> 10 then raise exception using errcode = '23514', message = 'manifest requires exact ten-dilemma set'; end if;

  drop table if exists pg_temp.selected_rates;
  create temporary table selected_rates on commit drop as
  select qsd.dilemma_id, qsd.dilemma_version,
    case when prod.eligible_count >= 100 then 'production'::public.base_rate_source
      when pilot.id is not null then 'pilot'::public.base_rate_source
      else 'fixture'::public.base_rate_source end as source,
    case when prod.eligible_count >= 100 then 'production-' || prod.refreshed_at::text
      when pilot.id is not null then pilot.pilot_version
      else fixture.fixture_version end as source_version,
    case when prod.eligible_count >= 100 then prod.option_a_count::numeric / prod.eligible_count
      when pilot.id is not null then pilot.option_a_count::numeric / pilot.eligible_count
      else fixture.option_a_count::numeric / fixture.eligible_count end as option_a_share
  from public.question_set_dilemmas qsd
  left join lateral (
    select pbr.* from public.pilot_base_rates pbr
    where pbr.question_set_id = qsd.question_set_id and pbr.dilemma_id = qsd.dilemma_id
      and pbr.dilemma_version = qsd.dilemma_version and pbr.approved_at is not null
    order by pbr.approved_at desc limit 1
  ) pilot on true
  left join public.aggregate_dilemma_results prod
    on prod.question_set_id = qsd.question_set_id and prod.dilemma_id = qsd.dilemma_id
    and prod.dilemma_version = qsd.dilemma_version and prod.segment_key = 'global' and prod.segment_value = 'all'
  left join lateral (
    select fbr.* from public.fixture_base_rates fbr
    where fbr.question_set_id = qsd.question_set_id and fbr.dilemma_id = qsd.dilemma_id
      and fbr.dilemma_version = qsd.dilemma_version
    order by fbr.created_at desc limit 1
  ) fixture on true
  where qsd.question_set_id = target_run.question_set_id;

  select count(*)::integer into component_count from selected_rates where option_a_share is not null;
  if component_count <> 10 then raise exception using errcode = '23514', message = 'exact set base rates are incomplete'; end if;

  select encode(extensions.digest(convert_to(string_agg(
    dilemma_id || ':' || dilemma_version::text || ':' || source::text || ':' || source_version || ':' || option_a_share::text,
    '|' order by dilemma_id), 'UTF8'), 'sha256'), 'hex') into computed_hash from selected_rates;

  insert into public.base_rate_manifests (scope, scope_id, question_set_id, manifest_hash)
  values ('personal', p_play_run_id, target_run.question_set_id, computed_hash)
  returning * into target_manifest;

  insert into public.base_rate_manifest_components
    (manifest_id, dilemma_id, dilemma_version, source, source_version, option_a_share,
     majority_option, majority_share, difficulty_class)
  select target_manifest.id, dilemma_id, dilemma_version, source, source_version, option_a_share,
    case when option_a_share >= 0.5 then 'A'::public.semantic_option else 'B'::public.semantic_option end,
    greatest(option_a_share, 1 - option_a_share),
    app_private.difficulty_for_share(greatest(option_a_share, 1 - option_a_share))
  from selected_rates;

  select count(*)::integer into fixture_count from selected_rates where source = 'fixture';
  return query select target_manifest.id, target_manifest.manifest_hash, fixture_count;
end;
$$;

create function public.snapshot_personal_ai_score(
  p_guest_session_id uuid,
  p_play_run_id uuid,
  p_calculation_version text default 'personal-score-v1'
)
returns table (snapshot_id uuid, ai_correct integer, ai_eligible integer, weighted_ai_score numeric, fixture_component_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_run public.play_runs%rowtype;
  target_manifest public.base_rate_manifests%rowtype;
  target_snapshot public.result_score_snapshots%rowtype;
  response_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('score:' || p_play_run_id::text || ':' || p_calculation_version, 0));
  select * into target_run from public.play_runs pr
  where pr.id = p_play_run_id and pr.guest_session_id = p_guest_session_id and pr.entry_type = 'direct';
  if not found then raise exception using errcode = '42501', message = 'guest run not found'; end if;
  select count(*)::integer into response_count from public.self_responses sr where sr.play_run_id = p_play_run_id;
  if target_run.status <> 'completed' or response_count <> 10 then
    raise exception using errcode = '55000', message = 'personal score requires completed exact-ten run';
  end if;

  select * into target_snapshot from public.result_score_snapshots rss
  where rss.scope = 'personal' and rss.scope_id = p_play_run_id and rss.calculation_version = p_calculation_version;
  if found then
    return query select target_snapshot.id, target_snapshot.raw_ai_correct,
      (select count(*)::integer from public.result_score_components rsc where rsc.result_score_snapshot_id = target_snapshot.id and rsc.ai_prediction is not null),
      target_snapshot.weighted_ai_score,
      (select count(*)::integer from public.base_rate_manifest_components c where c.manifest_id = target_snapshot.base_rate_manifest_id and c.source = 'fixture');
    return;
  end if;

  select * into target_manifest from public.base_rate_manifests brm
  where brm.scope = 'personal' and brm.scope_id = p_play_run_id order by brm.created_at limit 1;
  if not found then raise exception using errcode = '55000', message = 'base-rate manifest must be frozen before scoring'; end if;

  insert into public.result_score_snapshots
    (scope, scope_id, question_set_id, base_rate_manifest_id, shared_eligible_dilemma_ids,
     raw_friend_or_human_correct, raw_ai_correct, weighted_friend_or_human_score,
     weighted_ai_score, winner, calculation_version)
  select 'personal', p_play_run_id, target_run.question_set_id, target_manifest.id, '{}', null,
    count(*) filter (where aip.eligible and aip.predicted_option = sr.final_option)::integer,
    null,
    coalesce(sum(case when aip.eligible and aip.predicted_option = sr.final_option
      then 1 - case when sr.final_option = 'A' then brc.option_a_share else 1 - brc.option_a_share end
      else 0 end), 0),
    'not_applicable', p_calculation_version
  from public.self_responses sr
  join public.base_rate_manifest_components brc on brc.manifest_id = target_manifest.id
    and brc.dilemma_id = sr.dilemma_id and brc.dilemma_version = sr.dilemma_version
  left join public.ai_predictions aip on aip.play_run_id = sr.play_run_id
    and aip.dilemma_id = sr.dilemma_id and aip.dilemma_version = sr.dilemma_version
  where sr.play_run_id = p_play_run_id
  returning * into target_snapshot;

  insert into public.result_score_components
    (result_score_snapshot_id, dilemma_id, dilemma_version, subject_actual_option,
     friend_or_human_prediction, ai_prediction, friend_or_human_correct, ai_correct,
     friend_or_human_weight, ai_weight, ai_followed_majority)
  select target_snapshot.id, sr.dilemma_id, sr.dilemma_version, sr.final_option,
    null, case when aip.eligible then aip.predicted_option else null end, null,
    case when aip.eligible then aip.predicted_option = sr.final_option else null end,
    null,
    case when aip.eligible and aip.predicted_option = sr.final_option
      then round((1 - case when sr.final_option = 'A' then brc.option_a_share else 1 - brc.option_a_share end)::numeric, 6)
      when aip.eligible then 0 else null end,
    case when aip.eligible then aip.predicted_option = brc.majority_option else null end
  from public.self_responses sr
  join public.base_rate_manifest_components brc on brc.manifest_id = target_manifest.id
    and brc.dilemma_id = sr.dilemma_id and brc.dilemma_version = sr.dilemma_version
  left join public.ai_predictions aip on aip.play_run_id = sr.play_run_id
    and aip.dilemma_id = sr.dilemma_id and aip.dilemma_version = sr.dilemma_version
  where sr.play_run_id = p_play_run_id;

  return query select target_snapshot.id, target_snapshot.raw_ai_correct,
    (select count(*)::integer from public.result_score_components rsc where rsc.result_score_snapshot_id = target_snapshot.id and rsc.ai_prediction is not null),
    target_snapshot.weighted_ai_score,
    (select count(*)::integer from public.base_rate_manifest_components c where c.manifest_id = target_manifest.id and c.source = 'fixture');
end;
$$;

revoke all on function public.freeze_personal_base_rate_manifest(uuid,uuid) from public;
revoke all on function public.snapshot_personal_ai_score(uuid,uuid,text) from public;
grant execute on function public.freeze_personal_base_rate_manifest(uuid,uuid) to service_role;
grant execute on function public.snapshot_personal_ai_score(uuid,uuid,text) to service_role;
