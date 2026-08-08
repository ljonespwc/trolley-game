create extension if not exists pgcrypto with schema extensions;

create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;

create type public.trolley_mode as enum ('high_stakes', 'social_stakes');
create type public.content_status as enum ('draft', 'pilot', 'published', 'retired');
create type public.play_entry_type as enum ('direct', 'email_invitation', 'claimable_link');
create type public.play_status as enum ('created', 'warmup', 'checkpoint', 'playing', 'completed', 'abandoned');
create type public.profile_status as enum ('assigned', 'completed', 'superseded');
create type public.semantic_option as enum ('A', 'B');
create type public.answer_source_context as enum ('direct', 'invited_combined');
create type public.prediction_checkpoint as enum ('A', 'B');
create type public.prediction_confidence as enum ('low', 'medium', 'high');
create type public.invitation_channel as enum ('email', 'claimable_link');
create type public.invitation_state as enum ('created', 'claimed', 'started', 'completed', 'declined', 'revoked', 'expired');
create type public.relationship_label as enum ('Partner', 'Family', 'Close friend', 'Friend', 'Work', 'School', 'Other');
create type public.membership_role as enum ('owner', 'predictor');
create type public.membership_status as enum ('active', 'left', 'removed');
create type public.friend_confidence as enum ('sure', 'not_sure');
create type public.manifest_scope as enum ('personal', 'pair', 'circle');
create type public.base_rate_source as enum ('fixture', 'pilot', 'production');
create type public.difficulty_class as enum ('coin_flip', 'split', 'lopsided');
create type public.result_winner as enum ('human', 'ai', 'tie', 'not_applicable');
create type public.email_status as enum ('queued', 'sending', 'sent', 'delivered', 'retrying', 'failed', 'bounced', 'complained');
create type public.share_action as enum ('native_share_completed', 'link_copied');
create type public.deletion_status as enum ('requested', 'processing', 'completed', 'failed');
create type public.public_board_outcome as enum ('ai_right', 'humanity_surprised', 'gathering');

create function app_private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  age_16_confirmed_at timestamptz,
  named_circle_sharing_default boolean not null default false,
  transactional_result_emails boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function app_private.set_updated_at();

create table public.guest_sessions (
  id uuid primary key default gen_random_uuid(),
  cookie_hash text not null unique check (char_length(cookie_hash) >= 32),
  age_16_confirmed_at timestamptz,
  claimed_by_user_id uuid references auth.users(id),
  claimed_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  check ((claimed_by_user_id is null) = (claimed_at is null))
);

create table public.question_sets (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  version integer not null check (version > 0),
  mode public.trolley_mode not null,
  title text not null,
  tagline text not null,
  content_note text not null,
  warmup_bank_version text not null,
  status public.content_status not null default 'draft',
  public_board_enabled boolean not null default false,
  published_at timestamptz,
  retired_at timestamptz,
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (slug, version)
);

create unique index question_sets_one_published_per_mode
on public.question_sets(mode) where status = 'published';

create table public.profile_questions (
  id text not null,
  version integer not null check (version > 0),
  question_type text not null check (question_type in ('anchor', 'oblique')),
  dimension text not null,
  prompt text not null,
  option_a_label text not null,
  option_b_label text not null,
  assignment_weight numeric not null default 1 check (assignment_weight > 0),
  exclusion_group text,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  primary key (id, version)
);

create table public.question_set_profile_questions (
  question_set_id uuid not null references public.question_sets(id) on delete cascade,
  profile_question_id text not null,
  profile_question_version integer not null,
  eligible boolean not null default true,
  assignment_group text,
  primary key (question_set_id, profile_question_id, profile_question_version),
  foreign key (profile_question_id, profile_question_version)
    references public.profile_questions(id, version)
);

create table public.dilemmas (
  id text not null,
  version integer not null check (version > 0),
  title text not null,
  scenario text not null,
  option_a_short_label text not null,
  option_a_full_label text not null,
  option_b_short_label text not null,
  option_b_full_label text not null,
  dimension_tags text[] not null check (cardinality(dimension_tags) > 0),
  pair_key text,
  observation_rules jsonb not null default '[]'::jsonb,
  image_asset_id uuid,
  alt_text text,
  safety_status text not null default 'pending' check (safety_status in ('pending', 'approved')),
  content_status text not null default 'pending' check (content_status in ('pending', 'approved')),
  created_at timestamptz not null default now(),
  primary key (id, version),
  check ((image_asset_id is null) = (alt_text is null))
);

create table public.question_set_dilemmas (
  question_set_id uuid not null references public.question_sets(id) on delete cascade,
  dilemma_id text not null,
  dilemma_version integer not null,
  position integer not null check (position between 1 and 10),
  checkpoint public.prediction_checkpoint not null,
  published_option_a_code public.semantic_option not null default 'A',
  published_option_b_code public.semantic_option not null default 'B',
  primary key (question_set_id, dilemma_id, dilemma_version),
  unique (question_set_id, position),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (published_option_a_code <> published_option_b_code)
);

create table public.image_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  mime_type text not null,
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  source_prompt text,
  generation_model text,
  generated_at timestamptz,
  reviewer text,
  approved_at timestamptz,
  safe_crop_json jsonb not null default '{}'::jsonb,
  status text not null check (status in ('draft', 'approved', 'retired'))
);

alter table public.dilemmas add constraint dilemmas_image_asset_fk
foreign key (image_asset_id) references public.image_assets(id);

create table public.pilot_base_rates (
  id uuid primary key default gen_random_uuid(),
  question_set_id uuid not null references public.question_sets(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  pilot_version text not null,
  option_a_count integer not null check (option_a_count >= 0),
  option_b_count integer not null check (option_b_count >= 0),
  eligible_count integer not null check (eligible_count >= 0),
  collection_started_at timestamptz,
  collection_ended_at timestamptz,
  eligibility_rules_version text not null,
  dataset_hash text not null,
  approved_at timestamptz,
  approved_by uuid references auth.users(id),
  unique (question_set_id, dilemma_id, dilemma_version, pilot_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (eligible_count = option_a_count + option_b_count)
);

create table public.prediction_profiles (
  id uuid primary key default gen_random_uuid(),
  warmup_bank_version text not null,
  user_id uuid references auth.users(id),
  guest_session_id uuid references public.guest_sessions(id),
  status public.profile_status not null default 'assigned',
  assignment_hash text not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (num_nonnulls(user_id, guest_session_id) = 1)
);

create unique index prediction_profiles_user_current
on public.prediction_profiles(user_id, warmup_bank_version)
where user_id is not null and status in ('assigned', 'completed');
create unique index prediction_profiles_guest_current
on public.prediction_profiles(guest_session_id, warmup_bank_version)
where guest_session_id is not null and status in ('assigned', 'completed');

create table public.play_runs (
  id uuid primary key default gen_random_uuid(),
  question_set_id uuid not null references public.question_sets(id),
  prediction_profile_id uuid references public.prediction_profiles(id),
  user_id uuid references auth.users(id),
  guest_session_id uuid references public.guest_sessions(id),
  entry_type public.play_entry_type not null,
  source_invitation_id uuid,
  status public.play_status not null default 'created',
  current_position integer not null default 0 check (current_position between 0 and 10),
  aggregate_eligible boolean not null default true,
  started_at timestamptz,
  completed_at timestamptz,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (num_nonnulls(user_id, guest_session_id) >= 1)
);

create unique index play_runs_user_canonical
on public.play_runs(user_id, question_set_id)
where user_id is not null and status <> 'abandoned';
create unique index play_runs_guest_canonical
on public.play_runs(guest_session_id, question_set_id)
where guest_session_id is not null and status <> 'abandoned';

create table public.profile_responses (
  id uuid primary key default gen_random_uuid(),
  prediction_profile_id uuid not null references public.prediction_profiles(id) on delete cascade,
  profile_question_id text not null,
  profile_question_version integer not null,
  semantic_option public.semantic_option not null,
  display_order integer not null,
  option_order_variant text not null,
  response_ms integer check (response_ms is null or response_ms >= 0),
  submitted_at timestamptz not null default now(),
  unique (prediction_profile_id, profile_question_id, profile_question_version),
  foreign key (profile_question_id, profile_question_version)
    references public.profile_questions(id, version)
);

create table public.dilemma_presentations (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id) on delete cascade,
  dilemma_id text not null,
  dilemma_version integer not null,
  position integer not null check (position between 1 and 10),
  option_order_variant text not null,
  first_rendered_at timestamptz,
  first_selected_option public.semantic_option,
  first_selected_at timestamptz,
  draft_option public.semantic_option,
  selection_change_count integer not null default 0 check (selection_change_count >= 0),
  draft_updated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (play_run_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version)
);

create table public.self_responses (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id),
  user_id uuid references auth.users(id),
  guest_session_id uuid references public.guest_sessions(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  source_context public.answer_source_context not null,
  initial_option public.semantic_option not null,
  final_option public.semantic_option not null,
  selection_change_count integer not null default 0 check (selection_change_count >= 0),
  first_selection_ms integer check (first_selection_ms is null or first_selection_ms >= 0),
  response_ms integer check (response_ms is null or response_ms >= 0),
  idempotency_key uuid not null unique,
  locked_at timestamptz not null default now(),
  aggregate_eligible boolean not null default true,
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (num_nonnulls(user_id, guest_session_id) >= 1),
  check (source_context = 'direct' or response_ms is null)
);

create unique index self_responses_user_canonical
on public.self_responses(user_id, dilemma_id, dilemma_version) where user_id is not null;
create unique index self_responses_guest_canonical
on public.self_responses(guest_session_id, dilemma_id, dilemma_version) where guest_session_id is not null;

create table public.ai_predictions (
  id uuid primary key default gen_random_uuid(),
  play_run_id uuid not null references public.play_runs(id),
  subject_user_id uuid references auth.users(id),
  subject_guest_session_id uuid references public.guest_sessions(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  checkpoint public.prediction_checkpoint not null,
  predicted_option public.semantic_option,
  confidence public.prediction_confidence,
  reason_codes text[] not null default '{}',
  model_id text not null,
  prompt_version text not null,
  request_id text,
  sealed_payload_hash text,
  sealed_at timestamptz,
  eligible boolean not null default false,
  failure_code text,
  unique (play_run_id, dilemma_id, dilemma_version, prompt_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (num_nonnulls(subject_user_id, subject_guest_session_id) >= 1),
  check ((eligible and predicted_option is not null and sealed_at is not null and failure_code is null)
      or (not eligible))
);

create table public.global_ai_forecasts (
  id uuid primary key default gen_random_uuid(),
  question_set_id uuid not null references public.question_sets(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  predicted_a_share numeric not null check (predicted_a_share between 0 and 1),
  reason_codes text[] not null default '{}',
  model_id text not null,
  prompt_version text not null,
  sealed_payload_hash text not null,
  sealed_at timestamptz not null,
  status text not null check (status in ('active', 'superseded')),
  unique (question_set_id, dilemma_id, dilemma_version, prompt_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version)
);

create unique index global_ai_forecasts_one_active
on public.global_ai_forecasts(question_set_id, dilemma_id, dilemma_version)
where status = 'active';

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  question_set_id uuid not null references public.question_sets(id),
  owner_user_id uuid not null references auth.users(id),
  subject_user_id uuid not null references auth.users(id),
  title text not null,
  status text not null default 'active' check (status in ('active', 'closed', 'deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (question_set_id, owner_user_id),
  check (owner_user_id = subject_user_id)
);

create trigger circles_set_updated_at before update on public.circles
for each row execute function app_private.set_updated_at();

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id),
  subject_user_id uuid not null references auth.users(id),
  inviter_user_id uuid not null references auth.users(id),
  channel public.invitation_channel not null,
  recipient_email_hash text,
  recipient_email_encrypted text,
  recipient_label text check (recipient_label is null or char_length(btrim(recipient_label)) between 1 and 40),
  relationship_label public.relationship_label,
  token_hash text not null unique check (char_length(token_hash) >= 32),
  state public.invitation_state not null default 'created',
  accepted_user_id uuid references auth.users(id),
  acceptance_policy_version text,
  expires_at timestamptz not null,
  sent_at timestamptz,
  claimed_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  declined_at timestamptz,
  revoked_at timestamptz,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invitations_channel_fields_check check ((channel = 'email' and recipient_email_hash is not null and recipient_email_encrypted is not null
          and recipient_label is not null and relationship_label is not null)
      or (channel = 'claimable_link' and recipient_email_encrypted is null)),
  constraint invitations_subject_owner_check check (inviter_user_id = subject_user_id),
  constraint invitations_claim_identity_check check (
    (state <> 'created' or accepted_user_id is null)
    and (state not in ('claimed', 'started', 'completed')
      or (accepted_user_id is not null and acceptance_policy_version is not null and claimed_at is not null))
    and (state not in ('started', 'completed') or started_at is not null)
    and (state <> 'completed' or completed_at is not null)
    and (state <> 'declined' or declined_at is not null)
    and (state <> 'revoked' or revoked_at is not null)
  ),
  constraint invitations_not_self_claim_check check (accepted_user_id is null or accepted_user_id <> subject_user_id)
);

create unique index invitations_live_email_unique
on public.invitations(circle_id, recipient_email_hash)
where channel = 'email' and state in ('created', 'claimed', 'started');

alter table public.play_runs add constraint play_runs_source_invitation_fk
foreign key (source_invitation_id) references public.invitations(id);

create table public.circle_memberships (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id),
  user_id uuid not null references auth.users(id),
  source_invitation_id uuid references public.invitations(id),
  role public.membership_role not null,
  status public.membership_status not null default 'active',
  named_sharing_consent boolean not null default false,
  consent_version text,
  consented_at timestamptz,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  unique (circle_id, user_id),
  check ((named_sharing_consent and consent_version is not null and consented_at is not null)
      or not named_sharing_consent),
  check ((status = 'active' and left_at is null) or status <> 'active')
);

create table public.invited_round_presentations (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id),
  invitation_id uuid not null references public.invitations(id),
  subject_user_id uuid not null references auth.users(id),
  predictor_user_id uuid not null references auth.users(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  reused_self_response_id uuid references public.self_responses(id),
  first_rendered_at timestamptz,
  draft_self_option public.semantic_option,
  first_self_option public.semantic_option,
  self_selection_change_count integer not null default 0 check (self_selection_change_count >= 0),
  draft_prediction_option public.semantic_option,
  first_prediction_option public.semantic_option,
  prediction_selection_change_count integer not null default 0 check (prediction_selection_change_count >= 0),
  draft_confidence public.friend_confidence,
  draft_updated_at timestamptz,
  locked_at timestamptz,
  response_ms integer check (response_ms is null or response_ms >= 0),
  created_at timestamptz not null default now(),
  unique (invitation_id, predictor_user_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (predictor_user_id <> subject_user_id)
);

create table public.friend_predictions (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id),
  invitation_id uuid not null references public.invitations(id),
  subject_user_id uuid not null references auth.users(id),
  predictor_user_id uuid not null references auth.users(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  initial_option public.semantic_option not null,
  predicted_option public.semantic_option not null,
  selection_change_count integer not null default 0 check (selection_change_count >= 0),
  idempotency_key uuid not null unique,
  locked_at timestamptz not null default now(),
  unique (circle_id, subject_user_id, predictor_user_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (predictor_user_id <> subject_user_id)
);

create table public.friend_prediction_confidence (
  friend_prediction_id uuid primary key references public.friend_predictions(id) on delete cascade,
  value public.friend_confidence not null,
  captured_at timestamptz not null default now()
);

create table public.base_rate_manifests (
  id uuid primary key default gen_random_uuid(),
  scope public.manifest_scope not null,
  scope_id uuid not null,
  question_set_id uuid not null references public.question_sets(id),
  manifest_hash text not null,
  created_at timestamptz not null default now(),
  unique (scope, scope_id, manifest_hash)
);

create table public.base_rate_manifest_components (
  manifest_id uuid not null references public.base_rate_manifests(id) on delete cascade,
  dilemma_id text not null,
  dilemma_version integer not null,
  source public.base_rate_source not null,
  source_version text not null,
  option_a_share numeric not null check (option_a_share between 0 and 1),
  majority_option public.semantic_option not null,
  majority_share numeric not null check (majority_share between 0.5 and 1),
  difficulty_class public.difficulty_class not null,
  primary key (manifest_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version)
);

create table public.result_score_snapshots (
  id uuid primary key default gen_random_uuid(),
  scope public.manifest_scope not null,
  scope_id uuid not null,
  question_set_id uuid not null references public.question_sets(id),
  base_rate_manifest_id uuid not null references public.base_rate_manifests(id),
  shared_eligible_dilemma_ids text[] not null default '{}',
  raw_friend_or_human_correct integer,
  raw_ai_correct integer,
  weighted_friend_or_human_score numeric(12,6),
  weighted_ai_score numeric(12,6),
  winner public.result_winner not null,
  calculation_version text not null,
  created_at timestamptz not null default now(),
  unique (scope, scope_id, calculation_version)
);

create table public.result_score_components (
  result_score_snapshot_id uuid not null references public.result_score_snapshots(id) on delete cascade,
  dilemma_id text not null,
  dilemma_version integer not null,
  subject_actual_option public.semantic_option not null,
  friend_or_human_prediction public.semantic_option,
  ai_prediction public.semantic_option,
  friend_or_human_correct boolean,
  ai_correct boolean,
  friend_or_human_weight numeric(12,6),
  ai_weight numeric(12,6),
  ai_followed_majority boolean,
  created_at timestamptz not null default now(),
  primary key (result_score_snapshot_id, dilemma_id, dilemma_version),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version)
);

create table public.email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  invitation_id uuid references public.invitations(id),
  message_type text not null,
  provider_message_id text,
  recipient_email_hash text not null,
  status public.email_status not null,
  attempt integer not null default 1 check (attempt > 0),
  sent_at timestamptz,
  delivered_at timestamptz,
  failed_at timestamptz,
  bounced_at timestamptz,
  complained_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index email_events_provider_status_unique
on public.email_events(provider_message_id, status, attempt)
where provider_message_id is not null;

create table public.invitation_share_actions (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id),
  actor_user_id uuid not null references auth.users(id),
  action public.share_action not null,
  client_platform text,
  created_at timestamptz not null default now()
);

create table public.consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  scope text not null check (scope in ('age_16', 'pair_mutual_visibility', 'circle_named_sharing', 'email_preference')),
  circle_id uuid references public.circles(id),
  invitation_id uuid references public.invitations(id),
  value boolean not null,
  policy_version text not null,
  created_at timestamptz not null default now(),
  ip_hash text
);

create table public.account_deletion_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  requested_at timestamptz not null default now(),
  status public.deletion_status not null default 'requested',
  completed_at timestamptz,
  error_code text
);

create table public.aggregate_dilemma_results (
  question_set_id uuid not null references public.question_sets(id),
  dilemma_id text not null,
  dilemma_version integer not null,
  segment_key text not null default 'global',
  segment_value text not null default 'all',
  option_a_count integer not null check (option_a_count >= 0),
  option_b_count integer not null check (option_b_count >= 0),
  eligible_count integer not null check (eligible_count >= 0),
  majority_option public.semantic_option,
  majority_share numeric check (majority_share between 0.5 and 1),
  difficulty_class public.difficulty_class,
  refreshed_at timestamptz not null default now(),
  suppressed boolean not null default true,
  primary key (question_set_id, dilemma_id, dilemma_version, segment_key, segment_value),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version),
  check (eligible_count = option_a_count + option_b_count)
);

create table public.public_board_cards (
  id uuid primary key default gen_random_uuid(),
  question_set_id uuid not null references public.question_sets(id),
  dilemma_id text,
  dilemma_version integer,
  aggregate_version text not null,
  outcome public.public_board_outcome not null,
  asset_path text not null,
  sha256 text not null,
  generated_at timestamptz not null default now(),
  status text not null check (status in ('draft', 'active', 'retired')),
  foreign key (dilemma_id, dilemma_version) references public.dilemmas(id, version)
);

create table public.admin_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id),
  action text not null,
  target_type text not null,
  target_id text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create function app_private.protect_published_content()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_locked boolean;
begin
  if tg_table_name = 'question_sets' then
    if old.status in ('published', 'retired') then
      if tg_op = 'DELETE' then
        raise exception 'published question sets are immutable' using errcode = '55000';
      end if;
      if (new.slug, new.version, new.mode, new.title, new.tagline, new.content_note,
          new.warmup_bank_version, new.content_hash)
        is distinct from
         (old.slug, old.version, old.mode, old.title, old.tagline, old.content_note,
          old.warmup_bank_version, old.content_hash) then
        raise exception 'published question-set content is immutable' using errcode = '55000';
      end if;
    end if;
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  if tg_table_name = 'dilemmas' then
    select exists (
      select 1 from public.question_set_dilemmas qsd
      join public.question_sets qs on qs.id = qsd.question_set_id
      where qsd.dilemma_id = old.id and qsd.dilemma_version = old.version
        and qs.status in ('published', 'retired')
    ) into is_locked;
  elsif tg_table_name = 'profile_questions' then
    select exists (
      select 1 from public.question_set_profile_questions qspq
      join public.question_sets qs on qs.id = qspq.question_set_id
      where qspq.profile_question_id = old.id and qspq.profile_question_version = old.version
        and qs.status in ('published', 'retired')
    ) into is_locked;
  elsif tg_table_name in ('question_set_dilemmas', 'question_set_profile_questions') then
    select exists (
      select 1 from public.question_sets qs
      where qs.id = old.question_set_id and qs.status in ('published', 'retired')
    ) into is_locked;
  end if;

  if coalesce(is_locked, false) then
    raise exception 'published content records and mappings are immutable' using errcode = '55000';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger question_sets_protect_published before update or delete on public.question_sets
for each row execute function app_private.protect_published_content();
create trigger profile_questions_protect_published before update or delete on public.profile_questions
for each row execute function app_private.protect_published_content();
create trigger question_set_profile_questions_protect_published before update or delete on public.question_set_profile_questions
for each row execute function app_private.protect_published_content();
create trigger dilemmas_protect_published before update or delete on public.dilemmas
for each row execute function app_private.protect_published_content();
create trigger question_set_dilemmas_protect_published before update or delete on public.question_set_dilemmas
for each row execute function app_private.protect_published_content();

revoke all on function app_private.protect_published_content() from public;

create index self_responses_dilemma_aggregate_idx on public.self_responses(dilemma_id, dilemma_version, aggregate_eligible, final_option);
create index dilemma_presentations_run_idx on public.dilemma_presentations(play_run_id, dilemma_id, dilemma_version, first_rendered_at);
create index friend_predictions_circle_predictor_idx on public.friend_predictions(circle_id, predictor_user_id, dilemma_id, dilemma_version);
create index friend_predictions_subject_idx on public.friend_predictions(subject_user_id, dilemma_id, dilemma_version);
create index invited_round_presentations_lookup_idx on public.invited_round_presentations(invitation_id, predictor_user_id, dilemma_id, dilemma_version, first_rendered_at);
create index friend_prediction_confidence_prediction_idx on public.friend_prediction_confidence(friend_prediction_id);
create index invitations_circle_state_idx on public.invitations(circle_id, state);
create index invitations_subject_channel_state_idx on public.invitations(subject_user_id, channel, state);
create index invitations_recipient_state_idx on public.invitations(recipient_email_hash, state);
create index invitations_token_hash_idx on public.invitations(token_hash);
create index circle_memberships_user_status_idx on public.circle_memberships(user_id, status);
create index circle_memberships_circle_status_idx on public.circle_memberships(circle_id, status);
create index ai_predictions_run_idx on public.ai_predictions(play_run_id, dilemma_id, dilemma_version);
create index play_runs_user_status_idx on public.play_runs(user_id, question_set_id, status);
create index play_runs_guest_idx on public.play_runs(guest_session_id, question_set_id);
create index profile_responses_profile_idx on public.profile_responses(prediction_profile_id, profile_question_id, profile_question_version);
create index email_events_invitation_idx on public.email_events(invitation_id, message_type);
create index email_events_provider_idx on public.email_events(provider_message_id);
create index invitation_share_actions_idx on public.invitation_share_actions(invitation_id, action, created_at);
create index base_rate_manifests_scope_idx on public.base_rate_manifests(scope, scope_id);
create index base_rate_manifest_components_lookup_idx on public.base_rate_manifest_components(manifest_id, dilemma_id, dilemma_version);
create index result_score_snapshots_scope_idx on public.result_score_snapshots(scope, scope_id, calculation_version);
create index result_score_components_lookup_idx on public.result_score_components(result_score_snapshot_id, dilemma_id, dilemma_version);
create index pilot_base_rates_lookup_idx on public.pilot_base_rates(question_set_id, dilemma_id, dilemma_version, pilot_version);

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles','guest_sessions','question_sets','profile_questions','question_set_profile_questions',
    'dilemmas','question_set_dilemmas','image_assets','pilot_base_rates','prediction_profiles',
    'play_runs','profile_responses','dilemma_presentations','self_responses','ai_predictions',
    'global_ai_forecasts','circles','invitations','circle_memberships','invited_round_presentations',
    'friend_predictions','friend_prediction_confidence','base_rate_manifests',
    'base_rate_manifest_components','result_score_snapshots','result_score_components','email_events',
    'invitation_share_actions','consent_events','account_deletion_jobs','aggregate_dilemma_results',
    'public_board_cards','admin_audit_events'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from anon, authenticated', table_name);
  end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant usage on type public.trolley_mode, public.content_status, public.play_entry_type,
  public.play_status, public.profile_status, public.semantic_option,
  public.answer_source_context, public.prediction_checkpoint, public.prediction_confidence,
  public.invitation_channel, public.invitation_state, public.relationship_label,
  public.membership_role, public.membership_status, public.friend_confidence,
  public.manifest_scope, public.base_rate_source, public.difficulty_class,
  public.result_winner, public.email_status, public.share_action,
  public.deletion_status, public.public_board_outcome to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
create policy profiles_select_own on public.profiles for select to authenticated using (user_id = auth.uid());
create policy profiles_insert_own on public.profiles for insert to authenticated with check (user_id = auth.uid());
create policy profiles_update_own on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select on public.question_sets, public.profile_questions, public.question_set_profile_questions,
  public.dilemmas, public.question_set_dilemmas, public.image_assets to anon, authenticated;

create policy question_sets_published_read on public.question_sets for select to anon, authenticated
using (status in ('published', 'retired'));
create policy profile_questions_published_read on public.profile_questions for select to anon, authenticated
using (status in ('published', 'retired'));
create policy question_set_profile_questions_published_read on public.question_set_profile_questions for select to anon, authenticated
using (exists (select 1 from public.question_sets qs where qs.id = question_set_id and qs.status in ('published', 'retired')));
create policy dilemmas_published_read on public.dilemmas for select to anon, authenticated
using (exists (
  select 1 from public.question_set_dilemmas qsd
  join public.question_sets qs on qs.id = qsd.question_set_id
  where qsd.dilemma_id = dilemmas.id and qsd.dilemma_version = dilemmas.version
    and qs.status in ('published', 'retired')
));
create policy question_set_dilemmas_published_read on public.question_set_dilemmas for select to anon, authenticated
using (exists (select 1 from public.question_sets qs where qs.id = question_set_id and qs.status in ('published', 'retired')));
create policy image_assets_published_read on public.image_assets for select to anon, authenticated
using (status = 'approved');

grant select on public.prediction_profiles, public.play_runs, public.profile_responses,
  public.dilemma_presentations, public.self_responses, public.ai_predictions to authenticated;

create policy prediction_profiles_own on public.prediction_profiles for select to authenticated using (user_id = auth.uid());
create policy play_runs_own on public.play_runs for select to authenticated using (user_id = auth.uid());
create policy profile_responses_own on public.profile_responses for select to authenticated using (
  exists (select 1 from public.prediction_profiles pp where pp.id = prediction_profile_id and pp.user_id = auth.uid())
);
create policy dilemma_presentations_own on public.dilemma_presentations for select to authenticated using (
  exists (select 1 from public.play_runs pr where pr.id = play_run_id and pr.user_id = auth.uid())
);
create policy self_responses_own on public.self_responses for select to authenticated using (user_id = auth.uid());
create policy ai_predictions_subject_own on public.ai_predictions for select to authenticated using (subject_user_id = auth.uid());

grant select on public.circles, public.circle_memberships to authenticated;
grant usage on schema app_private to authenticated;

create function app_private.current_user_is_circle_owner(target_circle_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.circles c
    where c.id = target_circle_id and c.owner_user_id = auth.uid()
  );
$$;

create function app_private.current_user_is_active_circle_member(target_circle_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.circle_memberships cm
    where cm.circle_id = target_circle_id and cm.user_id = auth.uid() and cm.status = 'active'
  );
$$;

revoke all on function app_private.current_user_is_circle_owner(uuid) from public;
revoke all on function app_private.current_user_is_active_circle_member(uuid) from public;
grant execute on function app_private.current_user_is_circle_owner(uuid) to authenticated;
grant execute on function app_private.current_user_is_active_circle_member(uuid) to authenticated;

create policy circles_relationship_read on public.circles for select to authenticated using (
  owner_user_id = auth.uid() or app_private.current_user_is_active_circle_member(id)
);
create policy circle_memberships_minimal_read on public.circle_memberships for select to authenticated using (
  user_id = auth.uid() or app_private.current_user_is_circle_owner(circle_id)
);

grant select on public.base_rate_manifests, public.base_rate_manifest_components,
  public.result_score_snapshots, public.result_score_components to authenticated;
create policy base_rate_manifests_scope_read on public.base_rate_manifests for select to authenticated using (
  (scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid()))
  or (scope = 'circle' and scope_id in (select id from public.circles where owner_user_id = auth.uid()))
);
create policy base_rate_components_scope_read on public.base_rate_manifest_components for select to authenticated using (
  exists (select 1 from public.base_rate_manifests brm where brm.id = manifest_id)
);
create policy score_snapshots_scope_read on public.result_score_snapshots for select to authenticated using (
  (scope = 'personal' and scope_id in (select id from public.play_runs where user_id = auth.uid()))
  or (scope = 'circle' and scope_id in (select id from public.circles where owner_user_id = auth.uid()))
);
create policy score_components_scope_read on public.result_score_components for select to authenticated using (
  exists (select 1 from public.result_score_snapshots rss where rss.id = result_score_snapshot_id)
);

grant select on public.account_deletion_jobs, public.consent_events to authenticated;
create policy account_deletion_jobs_own on public.account_deletion_jobs for select to authenticated using (user_id = auth.uid());
create policy consent_events_own on public.consent_events for select to authenticated using (user_id = auth.uid());

create view public.public_humanity_board
with (security_invoker = true)
as
select qs.slug, qs.version as question_set_version, qs.mode, qsd.position,
  d.id as dilemma_id, d.version as dilemma_version, d.title, d.scenario,
  pbc.outcome, pbc.asset_path, pbc.aggregate_version
from public.question_sets qs
join public.question_set_dilemmas qsd on qsd.question_set_id = qs.id
join public.dilemmas d on d.id = qsd.dilemma_id and d.version = qsd.dilemma_version
left join public.public_board_cards pbc on pbc.question_set_id = qs.id
  and pbc.dilemma_id = d.id and pbc.dilemma_version = d.version and pbc.status = 'active'
where qs.status in ('published', 'retired') and qs.public_board_enabled;

grant select on public.public_humanity_board to anon, authenticated;

grant usage on schema app_private to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema app_private to service_role;

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
