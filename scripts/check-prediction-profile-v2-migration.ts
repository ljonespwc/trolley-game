import { readFile } from "node:fs/promises";

import { getDatabaseContentSeed } from "../src/content/database-seed";

const migrationUrl = new URL(
  "../supabase/migrations/20260813130000_prediction_profile_v2.sql",
  import.meta.url,
);
const compatibilityMigrationUrl = new URL(
  "../supabase/migrations/20260813133000_preserve_legacy_warmup_runs.sql",
  import.meta.url,
);
const rolloutCompatibilityMigrationUrl = new URL(
  "../supabase/migrations/20260813140000_prediction_profile_rollout_compatibility.sql",
  import.meta.url,
);
const dilemmaCopyRefreshMigrationUrl = new URL(
  "../supabase/migrations/20260813200000_refresh_beta_dilemma_copy.sql",
  import.meta.url,
);

const migration = await readFile(migrationUrl, "utf8");
const compatibilityMigration = await readFile(compatibilityMigrationUrl, "utf8");
const rolloutCompatibilityMigration = await readFile(rolloutCompatibilityMigrationUrl, "utf8");
const dilemmaCopyRefreshMigration = await readFile(dilemmaCopyRefreshMigrationUrl, "utf8");
const seed = getDatabaseContentSeed();

const requiredFragments = [
  seed.catalog.warmupBank.id,
  ...seed.profileQuestions.flatMap((question) => [
    question.id,
    question.dimension,
    question.prompt,
    question.option_a_label,
    question.option_b_label,
  ]),
];

for (const fragment of requiredFragments) {
  if (!migration.includes(fragment.replaceAll("'", "''"))) {
    throw new Error(`Prediction-profile v2 migration is missing current catalog content: ${fragment}`);
  }
}

const refreshedDilemmaIds = new Set([
  "hs07_lifeboat_v1",
  "hs08_ninety_percent_v1",
  "ss02_password_v1",
  "ss04_scholarship_v1",
  "ss05_house_v1",
  "ss08_wedding_v1",
]);
const refreshedDilemmas = seed.dilemmas.filter((dilemma) => refreshedDilemmaIds.has(dilemma.id));

for (const fragment of [
  seed.bootstrapVersion,
  seed.hashes.highStakes,
  seed.hashes.socialStakes,
  ...refreshedDilemmas.flatMap((dilemma) => [
    dilemma.id,
    dilemma.scenario,
    dilemma.option_a_short_label,
    dilemma.option_a_full_label,
    dilemma.option_b_short_label,
    dilemma.option_b_full_label,
  ]),
]) {
  if (!dilemmaCopyRefreshMigration.includes(fragment.replaceAll("'", "''"))) {
    throw new Error(`Beta dilemma copy migration is missing current catalog content: ${fragment}`);
  }
}

const destructivePatterns = [
  /delete\s+from\s+public\.profile_questions/i,
  /delete\s+from\s+public\.profile_responses/i,
  /delete\s+from\s+public\.self_responses/i,
  /delete\s+from\s+public\.prediction_profiles/i,
  /delete\s+from\s+public\.play_runs/i,
  /truncate\s+/i,
];

for (const pattern of destructivePatterns) {
  if (
    pattern.test(migration)
    || pattern.test(compatibilityMigration)
    || pattern.test(rolloutCompatibilityMigration)
    || pattern.test(dilemmaCopyRefreshMigration)
  ) {
    throw new Error(`Prediction-profile v2 migration contains a prohibited destructive operation: ${pattern}`);
  }
}

for (const fragment of [
  "if target_run.id is not null then",
  "where pp.id = target_run.prediction_profile_id",
  "return query select target_run.id, target_profile.id",
]) {
  if (!compatibilityMigration.includes(fragment)) {
    throw new Error(`Legacy-run compatibility migration is missing: ${fragment}`);
  }
}

for (const fragment of [
  "warm_rules_outcomes_v1",
  "warm_shared_bill_v1",
  "if target_run.id is not null then",
  "p_warmup_bank_version not in ('trolley-warmups-v1', 'trolley-warmups-v2')",
  "order by (pp.warmup_bank_version = p_warmup_bank_version) desc",
]) {
  if (!rolloutCompatibilityMigration.includes(fragment)) {
    throw new Error(`Rollout compatibility migration is missing: ${fragment}`);
  }
}

console.log("Prediction-profile and beta dilemma-copy migrations match the current catalog and preserve response data.");
