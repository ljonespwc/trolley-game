import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";

import { createClient } from "@supabase/supabase-js";

import { CONTENT_CATALOG } from "../../../src/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "../../../src/content/database-ids";
import {
  PLAYER_RESULTS_DEMO_PLAYER_COUNT,
  playerResultsDemoRunId,
  type PlayerResultsDemoSetSlug,
} from "../../../src/lib/results/demo";
import {
  TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
} from "../../../src/lib/results/demo-target";
import { STUDY_ROOT } from "../src/core";

const CONFIRMATION = "export-read-only-production-human-aggregates";
const OUTPUT_PATH = `${STUDY_ROOT}/analysis/human-player-snapshot.json`;
const PAGE_SIZE = 1_000;
const SOURCE_CONTEXT_PUBLICATION_FLOOR = 10;

type ResponseRow = {
  play_run_id: string;
  final_option: "A" | "B";
  source_context: "direct" | "invited";
  play_runs: {
    question_set_id: string;
    status: string;
    aggregate_eligible: boolean;
    entry_type: string;
    completed_at: string | null;
  };
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function stableHash(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function publishableCount(count: number): number | null {
  return count === 0 || count >= SOURCE_CONTEXT_PUBLICATION_FLOOR ? count : null;
}

if (process.env.TROLLEY_HUMAN_EXPORT_CONFIRMATION !== CONFIRMATION) {
  throw new Error("The read-only production human-export confirmation is missing or incorrect.");
}

const supabaseUrl = required("TROLLEY_HUMAN_EXPORT_SUPABASE_URL");
const expectedHostname = `${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`;
if (new URL(supabaseUrl).hostname !== expectedHostname) {
  throw new Error(`Refusing human export from non-production host: ${new URL(supabaseUrl).hostname}`);
}

const client = createClient(
  supabaseUrl,
  required("TROLLEY_HUMAN_EXPORT_SERVICE_ROLE_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const cutoff = new Date().toISOString();
const questionSets = [];

for (const set of CONTENT_CATALOG.questionSets) {
  const questionSetId = QUESTION_SET_DATABASE_IDS[set.mode];
  const setSlug = set.slug as PlayerResultsDemoSetSlug;
  const demoRunIds = new Set(
    Array.from(
      { length: PLAYER_RESULTS_DEMO_PLAYER_COUNT },
      (_, index) => playerResultsDemoRunId(index, setSlug),
    ),
  );

  const aggregateResult = await client
    .from("aggregate_dilemma_results")
    .select("dilemma_id,dilemma_version,eligible_count,option_a_count,option_b_count")
    .eq("question_set_id", questionSetId)
    .eq("segment_key", "global")
    .eq("segment_value", "all");
  if (aggregateResult.error) throw new Error(aggregateResult.error.message);
  const aggregateByDilemma = new Map(
    (aggregateResult.data ?? []).map((row) => [row.dilemma_id, row]),
  );

  const dilemmas = [];
  for (const dilemma of set.dilemmas) {
    const rawEligibleCountResult = await client
      .from("self_responses")
      .select("id,play_runs!inner(question_set_id)", { count: "exact", head: true })
      .eq("dilemma_id", dilemma.id)
      .eq("dilemma_version", dilemma.version)
      .eq("aggregate_eligible", true)
      .eq("play_runs.question_set_id", questionSetId);
    if (rawEligibleCountResult.error) throw new Error(rawEligibleCountResult.error.message);
    const rawEligibleCount = rawEligibleCountResult.count ?? 0;

    const rows: ResponseRow[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const page = await client
        .from("self_responses")
        .select(`
          play_run_id,
          final_option,
          source_context,
          play_runs!inner(
            question_set_id,
            status,
            aggregate_eligible,
            entry_type,
            completed_at
          )
        `)
        .eq("dilemma_id", dilemma.id)
        .eq("dilemma_version", dilemma.version)
        .eq("aggregate_eligible", true)
        .eq("play_runs.question_set_id", questionSetId)
        .eq("play_runs.status", "completed")
        .eq("play_runs.aggregate_eligible", true)
        .lte("play_runs.completed_at", cutoff)
        .order("play_run_id")
        .range(from, from + PAGE_SIZE - 1);
      if (page.error) throw new Error(page.error.message);
      const pageRows = (page.data ?? []) as unknown as ResponseRow[];
      rows.push(...pageRows);
      if (pageRows.length < PAGE_SIZE) break;
    }

    const syntheticRows = rows.filter((row) => demoRunIds.has(row.play_run_id));
    const authenticRows = rows.filter((row) => !demoRunIds.has(row.play_run_id));
    const optionACount = authenticRows.filter((row) => row.final_option === "A").length;
    const optionBCount = authenticRows.filter((row) => row.final_option === "B").length;
    const directCount = authenticRows.filter((row) => row.source_context === "direct").length;
    const invitedCount = authenticRows.filter((row) => row.source_context === "invited").length;
    const aggregate = aggregateByDilemma.get(dilemma.id);
    if (!aggregate) throw new Error(`Missing production aggregate for ${dilemma.id}`);
    if (
      aggregate.dilemma_version !== dilemma.version ||
      aggregate.eligible_count !== rawEligibleCount ||
      aggregate.option_a_count + aggregate.option_b_count !== rawEligibleCount
    ) {
      throw new Error(`Raw-to-aggregate reconciliation failed for ${dilemma.id}`);
    }
    if (syntheticRows.length !== PLAYER_RESULTS_DEMO_PLAYER_COUNT) {
      throw new Error(
        `${dilemma.id} has ${syntheticRows.length} deterministic synthetic rows; expected ${PLAYER_RESULTS_DEMO_PLAYER_COUNT}`,
      );
    }
    if (optionACount + optionBCount !== authenticRows.length) {
      throw new Error(`Authentic option counts failed to reconcile for ${dilemma.id}`);
    }

    dilemmas.push({
      dilemmaId: dilemma.id,
      dilemmaVersion: dilemma.version,
      title: dilemma.title,
      optionACount,
      optionBCount,
      authenticEligibleCount: authenticRows.length,
      deterministicSyntheticRowsExcluded: syntheticRows.length,
      completedEligibleCountIncludingSynthetic: rows.length,
      rawAggregateEligibleCount: rawEligibleCount,
      incompleteOrRunIneligibleRowsExcluded: rawEligibleCount - rows.length,
      sourceContextCounts: {
        direct: publishableCount(directCount),
        invited: publishableCount(invitedCount),
        suppressionFloor: SOURCE_CONTEXT_PUBLICATION_FLOOR,
      },
      rawAggregateReconciled: true,
    });
  }

  questionSets.push({
    questionSetId,
    questionSetSlug: set.slug,
    questionSetVersion: set.version,
    mode: set.mode,
    title: set.title,
    dilemmas,
  });
}

const snapshotWithoutHash = {
  snapshotVersion: 1,
  generatedAt: cutoff,
  frozenCutoff: cutoff,
  sourceProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
  source: "Read-only Supabase aggregate export reconciled to eligible raw self responses",
  inclusionRule:
    "Completed, aggregate-eligible Personal runs matching the exact question-set, dilemma IDs, and versions at the frozen cutoff.",
  exclusionRule:
    "All deterministic 25-player demo run IDs per mode are excluded at raw-row level. No additional test/staff marker exists in the production schema, so no unmarked runs are guessed away.",
  privacy:
    "Only per-dilemma aggregate counts are retained. No player, guest, invitation, timing, email, IP, or row-level data is written.",
  publicationThreshold: 100,
  questionSets,
};
const snapshot = {
  ...snapshotWithoutHash,
  snapshotSha256: stableHash(snapshotWithoutHash),
};

await writeFile(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, { mode: 0o600 });
console.log(JSON.stringify({
  outputPath: "analysis/human-player-snapshot.json",
  cutoff,
  snapshotSha256: snapshot.snapshotSha256,
  modes: questionSets.map((set) => ({
    mode: set.mode,
    authenticEligibleCounts: set.dilemmas.map((dilemma) => dilemma.authenticEligibleCount),
    publicationThresholdMet: set.dilemmas.every(
      (dilemma) => dilemma.authenticEligibleCount >= snapshot.publicationThreshold,
    ),
  })),
}, null, 2));
