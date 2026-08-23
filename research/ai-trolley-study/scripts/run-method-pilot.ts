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
if ([replacement, master, nealMaster].filter(Boolean).length > 1) {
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
    continueOnEndpointUnavailable: lane === "free_control",
  },
  nealMaster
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
