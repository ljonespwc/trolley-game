import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function files(root) {
  return readdirSync(root).flatMap((name) => {
    const path = join(root, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const sourceFiles = files("src").filter((path) => /\.(?:ts|tsx|js|jsx)$/.test(path));
const forbidden = [
  [/dangerouslySetInnerHTML/, "raw HTML rendering"],
  [/\.innerHTML\s*=/, "innerHTML assignment"],
  [/\beval\s*\(/, "eval"],
  [/new\s+Function\s*\(/, "dynamic Function"],
  [/node:child_process/, "child process in application source"],
];
const failures = [];
for (const path of sourceFiles) {
  const source = readFileSync(path, "utf8");
  for (const [pattern, label] of forbidden) if (pattern.test(source)) failures.push(`${path}: ${label}`);
}

const mutationFiles = [
  "src/app/account/actions.ts", "src/app/auth/actions.ts", "src/app/circle/actions.ts", "src/app/invite/actions.ts",
  "src/app/invite/play-actions.ts", "src/app/play/actions.ts", "src/app/support/actions.ts",
];
for (const path of mutationFiles) {
  if (!readFileSync(path, "utf8").includes("assertSameOrigin")) failures.push(`${path}: missing same-origin boundary`);
}
const config = readFileSync("next.config.ts", "utf8");
for (const directive of ["Content-Security-Policy", "frame-ancestors 'none'", "Referrer-Policy", "no-referrer", "X-Content-Type-Options"]) {
  if (!config.includes(directive)) failures.push(`next.config.ts: missing ${directive}`);
}
const eventRoute = readFileSync("src/app/api/events/route.ts", "utf8");
if (!eventRoute.includes("sec-fetch-site")) failures.push("src/app/api/events/route.ts: missing same-site check");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Security audit passed across ${sourceFiles.length} application source files and ${mutationFiles.length} mutation boundaries.`);
