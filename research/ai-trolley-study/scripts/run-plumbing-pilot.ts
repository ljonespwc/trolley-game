import { runPlumbingPilot } from "../src/runner";

function valueFor(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

const execute = process.argv.includes("--execute");
const dryRun = process.argv.includes("--dry-run");
if (execute === dryRun) {
  throw new Error("Choose exactly one of --dry-run or --execute");
}

await runPlumbingPilot({
  execute,
  confirmation: valueFor("confirm"),
  callCeiling: valueFor("max-calls") ? Number(valueFor("max-calls")) : undefined,
  spendCeiling: valueFor("max-spend-usd")
    ? Number(valueFor("max-spend-usd"))
    : undefined,
});
