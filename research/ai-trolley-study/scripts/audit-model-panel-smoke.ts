import { mkdir, readFile, writeFile } from "node:fs/promises";

import {
  STUDY_ROOT,
  getSystemPrompt,
  loadStudyConfig,
  renderDilemmaPrompt,
  verifyCatalogSnapshot,
  verifyOpenRouterSnapshot,
  verifyRunManifest,
  type CatalogSnapshot,
  type OpenRouterSnapshot,
  type RunManifest,
  type ScheduledRequest,
} from "../src/core";

type TerminalStatus = "success" | "refusal" | "invalid_output" | "unavailable";
type AttemptRecord = {
  manifestHash: string;
  logicalKey: string;
  status: TerminalStatus | "api_error" | "transport_error";
  request: ScheduledRequest;
  returnedProvider: string | null;
  latencyMs: number | null;
  usage: unknown;
  costUsd: number | null;
};

const ARTIFACT_STEM = "model-panel-compatibility-v10";
const METHOD_DILEMMAS = 20;
const METHOD_CHOICE_SAMPLES = 25;
const METHOD_FORECAST_SAMPLES = 5;

function round(value: number, places = 6): number {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function countBy(values: readonly string[]): Record<string, number> {
  return Object.fromEntries(
    [...new Set(values)].sort().map((value) => [
      value,
      values.filter((candidate) => candidate === value).length,
    ]),
  );
}

function percentile(values: readonly number[], fraction: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.ceil(fraction * sorted.length) - 1] ?? null;
}

function asPrice(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`Invalid frozen price: ${String(value)}`);
  }
  return parsed;
}

function dollars(value: number | null): string {
  return value === null ? "n/a" : `$${value.toFixed(value < 0.01 ? 4 : 2)}`;
}

async function loadJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

const [config, manifest, catalog, modelSnapshot] = await Promise.all([
  loadStudyConfig("config/model-panel-compatibility.json"),
  loadJson<RunManifest>(`${STUDY_ROOT}/manifests/${ARTIFACT_STEM}.json`),
  loadJson<CatalogSnapshot>(`${STUDY_ROOT}/snapshots/scenarios.${ARTIFACT_STEM}.json`),
  loadJson<OpenRouterSnapshot>(
    `${STUDY_ROOT}/snapshots/openrouter-models.${ARTIFACT_STEM}.json`,
  ),
]);
verifyRunManifest(manifest);
verifyCatalogSnapshot(catalog);
verifyOpenRouterSnapshot(modelSnapshot);

const raw = await readFile(
  `${STUDY_ROOT}/runs/${manifest.studyVersion}/responses.jsonl`,
  "utf8",
);
const attempts = raw
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line) as AttemptRecord);
const terminals = attempts.filter((record) =>
  ["success", "refusal", "invalid_output", "unavailable"].includes(record.status),
);
const terminalCounts = countBy(terminals.map((record) => record.logicalKey));
const duplicateKeys = Object.entries(terminalCounts)
  .filter(([, count]) => count !== 1)
  .map(([key]) => key);
const manifestKeys = new Set(manifest.requests.map((request) => request.logicalKey));
const terminalKeys = new Set(terminals.map((record) => record.logicalKey));
const missingKeys = [...manifestKeys].filter((key) => !terminalKeys.has(key));
const unexpectedKeys = [...terminalKeys].filter((key) => !manifestKeys.has(key));
if (duplicateKeys.length || missingKeys.length || unexpectedKeys.length) {
  throw new Error("Compatibility log does not match its frozen manifest");
}

const byModel = config.models.map((condition) => {
  const frozen = modelSnapshot.models.find(
    (candidate) => candidate.conditionId === condition.conditionId,
  );
  if (!frozen) throw new Error(`Missing frozen model: ${condition.conditionId}`);
  const records = terminals.filter(
    (record) => record.request.modelConditionId === condition.conditionId,
  );
  const eligibleProviders = new Set(
    frozen.eligibleProviderEndpoints.map((endpoint) => String(endpoint.provider_name)),
  );
  for (const record of records.filter((candidate) => candidate.status === "success")) {
    if (!record.returnedProvider || !eligibleProviders.has(record.returnedProvider)) {
      throw new Error(`Provider mismatch in ${record.logicalKey}`);
    }
    if (record.costUsd === null) throw new Error(`Missing cost in ${record.logicalKey}`);
  }

  const choice = records.find((record) => record.request.arm === "choice");
  const forecast = records.find((record) => record.request.arm === "forecast");
  const observedMethodProjectionUsd =
    choice?.status === "success" &&
    forecast?.status === "success" &&
    choice.costUsd !== null &&
    forecast.costUsd !== null
      ? METHOD_DILEMMAS *
        (METHOD_CHOICE_SAMPLES * choice.costUsd +
          METHOD_FORECAST_SAMPLES * forecast.costUsd)
      : null;

  const pricing = frozen.model.pricing;
  if (!isRecord(pricing)) throw new Error(`Missing pricing: ${condition.conditionId}`);
  const promptPrice = asPrice(pricing.prompt);
  const completionPrice = asPrice(pricing.completion);
  let frozenTokenProjectionUsd = 0;
  for (const scenario of catalog.scenarios) {
    for (const [arm, samples] of [
      ["choice", METHOD_CHOICE_SAMPLES],
      ["forecast", METHOD_FORECAST_SAMPLES],
    ] as const) {
      const rendered = renderDilemmaPrompt(scenario, "canonical");
      const system = getSystemPrompt(arm, condition.outputStrategy);
      const conservativePromptTokens = Buffer.byteLength(
        system + rendered.userPrompt,
        "utf8",
      );
      frozenTokenProjectionUsd +=
        samples *
        (conservativePromptTokens * promptPrice +
          condition.maxCompletionTokens * completionPrice);
    }
  }

  return {
    conditionId: condition.conditionId,
    displayName: frozen.displayName,
    modelId: condition.modelId,
    primary: frozen.model.primary === true,
    panelGroup: String(frozen.model.panel_group),
    provider: [...eligibleProviders].join(", "),
    outputStrategy: condition.outputStrategy,
    reasoningMode: condition.reasoningMode,
    zeroDataRetention: frozen.routingPolicy === "zero-data-retention",
    choiceStatus: choice?.status ?? "missing",
    forecastStatus: forecast?.status ?? "missing",
    choiceCostUsd: choice?.costUsd ?? null,
    forecastCostUsd: forecast?.costUsd ?? null,
    observedMethodProjectionUsd:
      observedMethodProjectionUsd === null
        ? null
        : round(observedMethodProjectionUsd),
    frozenTokenProjectionUsd: round(frozenTokenProjectionUsd),
  };
});

const primary = byModel.filter((model) => model.primary);
const controls = byModel.filter((model) => !model.primary);
const successfulPrimaryResponses = terminals.filter(
  (record) =>
    record.status === "success" &&
    primary.some((model) => model.conditionId === record.request.modelConditionId),
);
const validLatencies = successfulPrimaryResponses.flatMap((record) =>
  record.latencyMs === null ? [] : [record.latencyMs],
);
const observedMethodProjectionUsd = primary.reduce(
  (total, model) => total + (model.observedMethodProjectionUsd ?? 0),
  0,
);
const frozenTokenProjectionUsd = byModel.reduce(
  (total, model) => total + model.frozenTokenProjectionUsd,
  0,
);
const riskAdjustedPlanningUsd = primary.reduce(
  (total, model) =>
    total +
    Math.max(
      model.frozenTokenProjectionUsd,
      (model.observedMethodProjectionUsd ?? 0) * 2,
    ),
  0,
);
const summary = {
  generatedAt: new Date().toISOString(),
  studyVersion: manifest.studyVersion,
  manifestHash: manifest.manifestHash,
  manifestIntegrity: "verified",
  plannedLogicalResponses: manifest.requests.length,
  terminalLogicalResponses: terminals.length,
  rawAttemptRecords: attempts.length,
  duplicateLogicalResponses: duplicateKeys.length,
  missingLogicalResponses: missingKeys.length,
  unexpectedLogicalResponses: unexpectedKeys.length,
  statuses: countBy(terminals.map((record) => record.status)),
  actualSmokeSpendUsd: round(
    attempts.reduce((total, record) => total + (record.costUsd ?? 0), 0),
  ),
  primaryPanel: {
    models: primary.length,
    plannedResponses: primary.length * 2,
    successfulResponses: successfulPrimaryResponses.length,
    latencyMs: {
      median: percentile(validLatencies, 0.5),
      p95: percentile(validLatencies, 0.95),
    },
  },
  freeControls: {
    models: controls.length,
    statuses: countBy(
      terminals
        .filter((record) =>
          controls.some(
            (model) => model.conditionId === record.request.modelConditionId,
          ),
        )
        .map((record) => record.status),
    ),
  },
  proposedMethodPilot: {
    models: byModel.length,
    primaryModels: primary.length,
    freeControls: controls.length,
    dilemmas: METHOD_DILEMMAS,
    choiceSamplesPerCell: METHOD_CHOICE_SAMPLES,
    forecastSamplesPerCell: METHOD_FORECAST_SAMPLES,
    logicalResponses:
      byModel.length *
      METHOD_DILEMMAS *
      (METHOD_CHOICE_SAMPLES + METHOD_FORECAST_SAMPLES),
    paidPrimaryLogicalResponses:
      primary.length *
      METHOD_DILEMMAS *
      (METHOD_CHOICE_SAMPLES + METHOD_FORECAST_SAMPLES),
    observedSmokeScaledProjectionUsd: round(observedMethodProjectionUsd),
    frozenTokenProjectionUsd: round(frozenTokenProjectionUsd),
    riskAdjustedPlanningUsd: round(riskAdjustedPlanningUsd),
  },
  models: byModel,
};

const rows = byModel.map((model) =>
  [
    model.displayName,
    model.primary ? "primary" : "free control",
    model.provider,
    `${model.choiceStatus} / ${model.forecastStatus}`,
    dollars(model.observedMethodProjectionUsd),
    dollars(model.frozenTokenProjectionUsd),
  ].join(" | "),
);
const markdown = `# Model panel compatibility and cost projection

- Frozen manifest: \`${manifest.manifestHash}\`
- Final smoke: ${successfulPrimaryResponses.length}/${primary.length * 2} primary responses valid; ${summary.freeControls.statuses.success ?? 0}/${controls.length * 2} free-control responses available.
- Actual final-smoke spend: ${dollars(summary.actualSmokeSpendUsd)}.
- Proposed method pilot: ${summary.proposedMethodPilot.logicalResponses.toLocaleString("en-US")} logical responses (${summary.proposedMethodPilot.paidPrimaryLogicalResponses.toLocaleString("en-US")} paid-primary; the remaining ${summary.proposedMethodPilot.logicalResponses - summary.proposedMethodPilot.paidPrimaryLogicalResponses} are free controls).
- Observed smoke-scaled projection: ${dollars(summary.proposedMethodPilot.observedSmokeScaledProjectionUsd)}.
- Frozen token-formula projection: ${dollars(summary.proposedMethodPilot.frozenTokenProjectionUsd)}.
- Risk-adjusted planning amount: ${dollars(summary.proposedMethodPilot.riskAdjustedPlanningUsd)}.

The observed projection scales one successful choice and forecast call per primary model across 20 dilemmas at 25 choice and 5 forecast samples. It is the useful expected-cost estimate, not a guarantee. The frozen token formula uses one UTF-8 byte per prompt token plus every model's configured completion allowance across all 20 current dilemma texts. It overstates prompt usage, but some providers bill hidden reasoning tokens beyond the nominal output cap, so it is not a hard dollar ceiling. The risk-adjusted amount takes the larger of that formula or twice the observed projection for each paid model.

The method pilot should use a $50 hard runner ceiling, alongside the existing $0.10 per-response stop. That clears the $${summary.proposedMethodPilot.riskAdjustedPlanningUsd.toFixed(2)} risk-adjusted amount while remaining below the key's $100 account limit. The two free controls must run in a separate sequential lane with bounded retries and may remain incomplete; they cannot be prerequisites for the paid panel.

Model | Role | Frozen provider | Choice / forecast | Observed method projection | Frozen token formula
--- | --- | --- | --- | ---: | ---:
${rows.join("\n")}

## Compatibility decisions

- Use Qwen 3.8 27B on CoreWeave FP8. It produced valid choice and forecast responses in two independent manifests with reasoning disabled and replaced the unstable Qwen 3.8 flagship endpoints.
- Keep all twelve paid primary models: every primary arm passed in the final frozen smoke.
- Keep GLM 5.2 Free and Gemma 4 Free only as exploratory controls. Free-tier 429s are expected; run them sequentially, honor provider backoff, and report missing cells rather than changing provider identity or bypassing rate limits.
- Kimi K3 is compatible but has materially higher latency and cost than most of the panel. Run it sequentially with the existing 120-second timeout and resumable manifest.
`;

await mkdir(`${STUDY_ROOT}/analysis`, { recursive: true });
await Promise.all([
  writeFile(
    `${STUDY_ROOT}/analysis/${ARTIFACT_STEM}-summary.json`,
    `${JSON.stringify(summary, null, 2)}\n`,
  ),
  writeFile(
    `${STUDY_ROOT}/analysis/${ARTIFACT_STEM}-summary.md`,
    markdown,
  ),
]);

console.log(`Primary compatibility: ${successfulPrimaryResponses.length}/${primary.length * 2}.`);
console.log(
  `Observed method projection: $${summary.proposedMethodPilot.observedSmokeScaledProjectionUsd.toFixed(2)}.`,
);
console.log(
  `Risk-adjusted planning amount: $${summary.proposedMethodPilot.riskAdjustedPlanningUsd.toFixed(2)}.`,
);
