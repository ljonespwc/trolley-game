import { spawnSync } from "node:child_process";

// plpgsql_check analyzes each statement outside the transaction-scoped temporary
// tables created earlier in these functions. Their behavior is covered by pgTAP;
// keep this exception exact so every other database diagnostic still fails CI.
const KNOWN_TEMP_TABLE_FALSE_POSITIVES = new Map([
  [
    "app_private.ensure_invited_personal_score",
    'relation "invited_selected_rates" does not exist',
  ],
  [
    "public.freeze_personal_base_rate_manifest",
    'relation "selected_rates" does not exist',
  ],
]);

const result = spawnSync(
  "supabase",
  ["db", "lint", "--local", "--level", "warning", "--fail-on", "none"],
  { encoding: "utf8", env: { ...process.env, SUPABASE_TELEMETRY_DISABLED: "1" } },
);

const stdout = result.stdout?.trim() ?? "";
const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(output);
  process.exit(result.status ?? 1);
}

let report;
try {
  report = JSON.parse(stdout);
} catch {
  process.stderr.write(output);
  throw new Error("Supabase database lint did not return its expected JSON report.");
}

const findings = Array.isArray(report) ? report : report.results;
if (!Array.isArray(findings)) {
  process.stderr.write(output);
  throw new Error("Supabase database lint did not return its expected findings array.");
}

const unexpected = [];
const acknowledged = [];

for (const finding of findings) {
  for (const issue of finding.issues ?? []) {
    if (KNOWN_TEMP_TABLE_FALSE_POSITIVES.get(finding.function) === issue.message) {
      acknowledged.push(`${finding.function}: ${issue.message}`);
    } else {
      unexpected.push({ function: finding.function, ...issue });
    }
  }
}

if (unexpected.length > 0) {
  console.error("Unexpected database lint findings:");
  console.error(JSON.stringify(unexpected, null, 2));
  process.exit(1);
}

console.log(
  `Database lint passed; ${acknowledged.length} exact temporary-table false positive(s) acknowledged.`,
);
