import type { ExecutionLane } from "../src/core";
import { runFrozenStudy } from "../src/runner";

function valueFor(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

const execute = process.argv.includes("--execute");
const dryRun = process.argv.includes("--dry-run");
if (execute === dryRun) {
  throw new Error("Choose exactly one of --dry-run or --execute");
}
const laneValue = valueFor("lane");
if (laneValue !== "primary" && laneValue !== "free_control") {
  throw new Error("Pass --lane=primary or --lane=free_control");
}
const lane: ExecutionLane = laneValue;
const replacement = process.argv.includes("--replacement");
const master = process.argv.includes("--master");
const nealMaster = process.argv.includes("--neal-master");
const reasoningTreatment = process.argv.includes("--reasoning-treatment");
const reasoningTreatmentV2 = process.argv.includes("--reasoning-treatment-v2");
const reasoningTreatmentV3 = process.argv.includes("--reasoning-treatment-v3");
const reasoningTreatmentV4 = process.argv.includes("--reasoning-treatment-v4");
const reasoningExpansionNew = process.argv.includes("--reasoning-expansion-new");
const reasoningExpansionTopup = process.argv.includes("--reasoning-expansion-topup");
const fableAstraChoice = process.argv.includes("--fable-astra-choice");
const fableAstraChoiceV2 = process.argv.includes("--fable-astra-choice-v2");
const fableAstraChoiceV3 = process.argv.includes("--fable-astra-choice-v3");
if ([replacement, master, nealMaster, reasoningTreatment, reasoningTreatmentV2, reasoningTreatmentV3, reasoningTreatmentV4, reasoningExpansionNew, reasoningExpansionTopup, fableAstraChoice, fableAstraChoiceV2, fableAstraChoiceV3].filter(Boolean).length > 1) {
  throw new Error("Choose only one run mode");
}

await runFrozenStudy(
  {
    execute,
    lane,
    confirmation: valueFor("confirm"),
    callCeiling: valueFor("max-calls") ? Number(valueFor("max-calls")) : undefined,
    spendCeiling: valueFor("max-spend-usd")
      ? Number(valueFor("max-spend-usd"))
      : undefined,
    batchCallLimit: valueFor("batch-calls")
      ? Number(valueFor("batch-calls"))
      : undefined,
    continueOnEndpointUnavailable: lane === "free_control",
  },
  fableAstraChoiceV3
    ? {
        configFile: "config/fable-astra-choice-extension-v3.json",
        manifestFile: "manifests/fable-astra-choice-extension-v3.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v3.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v3.json",
      }
    : fableAstraChoiceV2
    ? {
        configFile: "config/fable-astra-choice-extension-v2.json",
        manifestFile: "manifests/fable-astra-choice-extension-v2.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v2.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v2.json",
      }
    : fableAstraChoice
    ? {
        configFile: "config/fable-astra-choice-extension-v1.json",
        manifestFile: "manifests/fable-astra-choice-extension-v1.json",
        catalogFile: "snapshots/scenarios.fable-astra-choice-extension-v1.json",
        modelsFile: "snapshots/openrouter-models.fable-astra-choice-extension-v1.json",
      }
    : reasoningExpansionNew
    ? {
        configFile: "config/reasoning-expansion-new-v1.json",
        manifestFile: "manifests/reasoning-expansion-new-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-expansion-new-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-expansion-new-v1.json",
      }
    : reasoningExpansionTopup
    ? {
        configFile: "config/reasoning-expansion-topup-v1.json",
        manifestFile: "manifests/reasoning-expansion-topup-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-expansion-topup-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-expansion-topup-v1.json",
      }
    : reasoningTreatmentV4
    ? {
        configFile: "config/reasoning-treatment-v4.json",
        manifestFile: "manifests/reasoning-treatment-v4.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v4.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v4.json",
      }
    : reasoningTreatmentV3
    ? {
        configFile: "config/reasoning-treatment-v3.json",
        manifestFile: "manifests/reasoning-treatment-v3.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v3.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v3.json",
      }
    : reasoningTreatmentV2
    ? {
        configFile: "config/reasoning-treatment-v2.json",
        manifestFile: "manifests/reasoning-treatment-v2.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v2.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v2.json",
      }
    : reasoningTreatment
    ? {
        configFile: "config/reasoning-treatment-v1.json",
        manifestFile: "manifests/reasoning-treatment-v1.json",
        catalogFile: "snapshots/scenarios.reasoning-treatment-v1.json",
        modelsFile: "snapshots/openrouter-models.reasoning-treatment-v1.json",
      }
    : nealMaster
    ? {
        configFile: "config/neal-master-v1.json",
        manifestFile: "manifests/neal-master-v1.json",
        catalogFile: "snapshots/scenarios.neal-master-v1.json",
        modelsFile: "snapshots/openrouter-models.neal-master-v1.json",
      }
    : master
    ? {
        configFile: "config/master-v2.json",
        manifestFile: "manifests/master-v2.json",
        catalogFile: "snapshots/scenarios.master-v2.json",
        modelsFile: "snapshots/openrouter-models.master-v2.json",
      }
    : replacement
    ? {
        configFile: "config/method-pilot-replacement.json",
        manifestFile: "manifests/method-pilot-replacement-v1.json",
        catalogFile: "snapshots/scenarios.method-pilot-replacement-v1.json",
        modelsFile: "snapshots/openrouter-models.method-pilot-replacement-v1.json",
      }
    : {
        configFile: "config/method-pilot.json",
        manifestFile: "manifests/method-pilot-v2.json",
        catalogFile: "snapshots/scenarios.method-pilot-v2.json",
        modelsFile: "snapshots/openrouter-models.method-pilot-v2.json",
      },
);
