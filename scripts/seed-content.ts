import { createClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "../src/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "../src/content/database-ids";
import { getContentHashes } from "../src/content/hash-core";
import { validateContentCatalog } from "../src/content/validate";
import { LOCAL_FIXTURE_BASE_RATES, LOCAL_FIXTURE_VERSION } from "../src/lib/scoring/fixtures";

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

const catalog = validateContentCatalog(CONTENT_CATALOG);
const hashes = getContentHashes(catalog);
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
    client.from("question_sets").select("id,status").in("id", Object.values(QUESTION_SET_DATABASE_IDS)),
  )) ?? [];
if (existingSets.some(({ status }) => status === "published" || status === "retired")) {
  throw new Error("The draft seed refuses to overwrite a published or retired set.");
}

await expectSuccess(
  client.from("profile_questions").upsert(
    catalog.warmupBank.questions.map((question) => ({
      id: question.id,
      version: question.version,
      question_type: question.questionType,
      dimension: question.dimension,
      prompt: question.prompt,
      option_a_label: question.options.A,
      option_b_label: question.options.B,
      assignment_weight: 1,
      exclusion_group: question.exclusionGroup ?? null,
      status: "draft",
    })),
    { onConflict: "id,version" },
  ),
);

await expectSuccess(
  client.from("dilemmas").upsert(
    catalog.questionSets.flatMap((set) =>
      set.dilemmas.map((item) => ({
        id: item.id,
        version: item.version,
        title: item.title,
        scenario: item.scenario,
        option_a_short_label: item.options.A.shortLabel,
        option_a_full_label: item.options.A.fullLabel,
        option_b_short_label: item.options.B.shortLabel,
        option_b_full_label: item.options.B.fullLabel,
        dimension_tags: [...item.dimensionTags],
        observation_rules: [...item.observationRuleIds],
        image_asset_id: null,
        alt_text: null,
        safety_status: "pending",
        content_status: "pending",
      })),
    ),
    { onConflict: "id,version" },
  ),
);

await expectSuccess(
  client.from("question_sets").upsert(
    catalog.questionSets.map((set) => ({
      id: QUESTION_SET_DATABASE_IDS[set.mode],
      slug: set.slug,
      version: set.version,
      mode: set.mode,
      title: set.title,
      tagline: set.framing,
      content_note: set.contentNote,
      warmup_bank_version: set.warmupBankVersion,
      status: "draft",
      content_hash:
        set.mode === "high_stakes" ? hashes.highStakes : hashes.socialStakes,
    })),
    { onConflict: "id" },
  ),
);

for (const set of catalog.questionSets) {
  const questionSetId = QUESTION_SET_DATABASE_IDS[set.mode];
  await expectSuccess(
    client.from("question_set_profile_questions").upsert(
      catalog.warmupBank.questions.map((question) => ({
        question_set_id: questionSetId,
        profile_question_id: question.id,
        profile_question_version: question.version,
        eligible: true,
        assignment_group: question.questionType,
      })),
      { onConflict: "question_set_id,profile_question_id,profile_question_version" },
    ),
  );
  await expectSuccess(
    client.from("question_set_dilemmas").delete().eq("question_set_id", questionSetId),
  );
  await expectSuccess(
    client.from("question_set_dilemmas").insert(
      set.dilemmas.map((item) => ({
        question_set_id: questionSetId,
        dilemma_id: item.id,
        dilemma_version: item.version,
        position: item.order,
        checkpoint: item.order <= 5 ? "A" : "B",
        published_option_a_code: "A",
        published_option_b_code: "B",
      })),
    ),
  );
}

await expectSuccess(
  client.from("fixture_base_rates").upsert(
    catalog.questionSets.flatMap((set) =>
      LOCAL_FIXTURE_BASE_RATES[set.mode].map((rate) => ({
        question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
        dilemma_id: rate.dilemmaId,
        dilemma_version: set.dilemmas.find((dilemma) => dilemma.id === rate.dilemmaId)?.version ?? 1,
        fixture_version: LOCAL_FIXTURE_VERSION,
        option_a_count: rate.optionACount,
        option_b_count: rate.optionBCount,
      })),
    ),
    { onConflict: "question_set_id,dilemma_id,dilemma_version,fixture_version" },
  ),
);

await expectSuccess(
  client.from("admin_audit_events").insert({
    actor_user_id: null,
    action: "seed_draft_content",
    target_type: "content_catalog",
    target_id: "trolley-v1-prd-1.5",
    reason: "M1B deterministic local seed from the validated typed catalog",
  }),
);

const [setsResult, questionsResult, dilemmasResult] = await Promise.all([
  expectSuccess(client.from("question_sets").select("id", { count: "exact" })),
  expectSuccess(client.from("profile_questions").select("id", { count: "exact" })),
  expectSuccess(client.from("dilemmas").select("id", { count: "exact" })),
]);
const sets = setsResult ?? [];
const questions = questionsResult ?? [];
const dilemmas = dilemmasResult ?? [];

if (sets.length !== 2 || questions.length !== 10 || dilemmas.length !== 20) {
  throw new Error(`Unexpected seed counts: ${sets.length}/${questions.length}/${dilemmas.length}.`);
}

console.log("Seeded draft content: 2 sets, 10 warm-ups, 20 dilemmas, 20 local fixture rates.");
console.log(`Manifest hashes: ${hashes.warmupBank} ${hashes.highStakes} ${hashes.socialStakes}`);
