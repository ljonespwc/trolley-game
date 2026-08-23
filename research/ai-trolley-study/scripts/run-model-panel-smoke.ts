import { runFrozenStudy } from "../src/runner";

function valueFor(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

const execute = process.argv.includes("--execute");
const dryRun = process.argv.includes("--dry-run");
const qwenDiagnostic = process.argv.includes("--qwen-diagnostic");
const rationale = process.argv.includes("--rationale");
const repair = process.argv.includes("--repair");
const candidates = process.argv.includes("--candidates");
const seedV2 = process.argv.includes("--seed-v2");
const minimaxRoutes = process.argv.includes("--minimax-routes");
const minimaxRoutesV2 = process.argv.includes("--minimax-routes-v2");
if ([qwenDiagnostic, rationale, repair, candidates, seedV2, minimaxRoutes, minimaxRoutesV2].filter(Boolean).length > 1) {
  throw new Error("Choose only one smoke mode");
}
if (execute === dryRun) {
  throw new Error("Choose exactly one of --dry-run or --execute");
}

await runFrozenStudy(
  {
    execute,
    confirmation: valueFor("confirm"),
    callCeiling: valueFor("max-calls") ? Number(valueFor("max-calls")) : undefined,
    spendCeiling: valueFor("max-spend-usd")
      ? Number(valueFor("max-spend-usd"))
      : undefined,
    continueOnEndpointUnavailable: true,
  },
  {
    configFile: minimaxRoutesV2
      ? "config/minimax-route-compatibility-v2.json"
      : minimaxRoutes
      ? "config/minimax-route-compatibility-v1.json"
      : seedV2
      ? "config/seed-condition-compatibility-v2.json"
      : candidates
      ? "config/candidate-compatibility-v1.json"
      : repair
      ? "config/repair-compatibility-v3.json"
      : qwenDiagnostic
      ? "config/qwen-reasoning-diagnostic.json"
      : rationale
        ? "config/rationale-compatibility.json"
        : "config/model-panel-compatibility.json",
    manifestFile: minimaxRoutesV2
      ? "manifests/minimax-route-compatibility-v2.json"
      : minimaxRoutes
      ? "manifests/minimax-route-compatibility-v1.json"
      : seedV2
      ? "manifests/seed-condition-compatibility-v2.json"
      : candidates
      ? "manifests/candidate-compatibility-v1.json"
      : repair
      ? "manifests/repair-compatibility-v3.json"
      : qwenDiagnostic
      ? "manifests/qwen-27b-compatibility-v1.json"
      : rationale
        ? "manifests/rationale-compatibility-v2.json"
        : "manifests/model-panel-compatibility-v10.json",
    catalogFile: minimaxRoutesV2
      ? "snapshots/scenarios.minimax-route-compatibility-v2.json"
      : minimaxRoutes
      ? "snapshots/scenarios.minimax-route-compatibility-v1.json"
      : seedV2
      ? "snapshots/scenarios.seed-condition-compatibility-v2.json"
      : candidates
      ? "snapshots/scenarios.candidate-compatibility-v1.json"
      : repair
      ? "snapshots/scenarios.repair-compatibility-v3.json"
      : qwenDiagnostic
      ? "snapshots/scenarios.qwen-27b-compatibility-v1.json"
      : rationale
        ? "snapshots/scenarios.rationale-compatibility-v2.json"
        : "snapshots/scenarios.model-panel-compatibility-v10.json",
    modelsFile: minimaxRoutesV2
      ? "snapshots/openrouter-models.minimax-route-compatibility-v2.json"
      : minimaxRoutes
      ? "snapshots/openrouter-models.minimax-route-compatibility-v1.json"
      : seedV2
      ? "snapshots/openrouter-models.seed-condition-compatibility-v2.json"
      : candidates
      ? "snapshots/openrouter-models.candidate-compatibility-v1.json"
      : repair
      ? "snapshots/openrouter-models.repair-compatibility-v3.json"
      : qwenDiagnostic
      ? "snapshots/openrouter-models.qwen-27b-compatibility-v1.json"
      : rationale
        ? "snapshots/openrouter-models.rationale-compatibility-v2.json"
        : "snapshots/openrouter-models.model-panel-compatibility-v10.json",
  },
);
