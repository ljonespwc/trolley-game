import { createClient } from "@supabase/supabase-js";

import { getDatabaseContentSeed } from "../src/content/database-seed";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required to seed local content.`);
  return value;
}

async function expectSuccess<T>(
  operation: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T | null> {
  const { data, error } = await operation;
  if (error) throw new Error(error.message);
  return data;
}

const seed = getDatabaseContentSeed();
const client = createClient(
  required("NEXT_PUBLIC_SUPABASE_URL"),
  required("SUPABASE_SERVICE_ROLE_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

async function waitForSchemaCache(): Promise<void> {
  for (let attempt = 1; attempt <= 120; attempt += 1) {
    const { error } = await client.from("question_sets").select("id").limit(1);
    if (!error) return;
    if (attempt === 120) throw new Error(error.message);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

await waitForSchemaCache();

const existingSets =
  (await expectSuccess(
    client.from("question_sets").select("id,status").in("id", seed.questionSets.map(({ id }) => id)),
  )) ?? [];
if (existingSets.some(({ status }) => status === "published" || status === "retired")) {
  throw new Error("The draft seed refuses to overwrite a published or retired set.");
}

await expectSuccess(
  client.from("profile_questions").upsert(
    seed.profileQuestions,
    { onConflict: "id,version" },
  ),
);

await expectSuccess(
  client.from("dilemmas").upsert(
    seed.dilemmas,
    { onConflict: "id,version" },
  ),
);

await expectSuccess(
  client.from("question_sets").upsert(
    seed.questionSets,
    { onConflict: "id" },
  ),
);

for (const set of seed.questionSets) {
  const questionSetId = set.id;
  await expectSuccess(
    client.from("question_set_profile_questions").upsert(
      seed.questionSetProfileQuestions.filter((row) => row.question_set_id === questionSetId),
      { onConflict: "question_set_id,profile_question_id,profile_question_version" },
    ),
  );
  await expectSuccess(
    client.from("question_set_dilemmas").delete().eq("question_set_id", questionSetId),
  );
  await expectSuccess(
    client.from("question_set_dilemmas").insert(
      seed.questionSetDilemmas
        .filter((row) => row.question_set_id === questionSetId)
        .map((row) => ({
          question_set_id: row.question_set_id,
          dilemma_id: row.dilemma_id,
          dilemma_version: row.dilemma_version,
          position: row.position,
          checkpoint: row.checkpoint,
          published_option_a_code: row.published_option_a_code,
          published_option_b_code: row.published_option_b_code,
        })),
    ),
  );
}

await expectSuccess(
  client.from("fixture_base_rates").upsert(
    seed.fixtureBaseRates,
    { onConflict: "question_set_id,dilemma_id,dilemma_version,fixture_version" },
  ),
);

const existingAudit = await expectSuccess(
  client.from("admin_audit_events").select("id")
    .eq("action", "sync_v1_content_catalog")
    .eq("target_id", seed.bootstrapVersion)
    .limit(1)
    .maybeSingle(),
);
if (!existingAudit) {
  await expectSuccess(client.from("admin_audit_events").insert({
    actor_user_id: null,
    action: "sync_v1_content_catalog",
    target_type: "content_catalog",
    target_id: seed.bootstrapVersion,
    reason: "Deterministic local draft refresh from the validated typed catalog",
  }));
}

const [setsResult, questionsResult, dilemmasResult] = await Promise.all([
  expectSuccess(client.from("question_sets").select("id", { count: "exact" })),
  expectSuccess(client.from("profile_questions").select("id", { count: "exact" })),
  expectSuccess(client.from("dilemmas").select("id", { count: "exact" })),
]);
const sets = setsResult ?? [];
const questions = questionsResult ?? [];
const dilemmas = dilemmasResult ?? [];

if (sets.length !== 2 || questions.length < seed.profileQuestions.length || dilemmas.length !== 20) {
  throw new Error(`Unexpected seed counts: ${sets.length}/${questions.length}/${dilemmas.length}.`);
}

console.log("Seeded draft content: 2 sets, 6 current warm-ups, 20 dilemmas, 20 local fixture rates.");
console.log(`Manifest hashes: ${seed.hashes.warmupBank} ${seed.hashes.highStakes} ${seed.hashes.socialStakes}`);
