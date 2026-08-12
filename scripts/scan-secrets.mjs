import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const trackedFiles = execFileSync("git", ["ls-files", "-z"], {
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean)
  .filter((file) => file !== "scripts/scan-secrets.mjs");

const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/,
  /\bAIza[A-Za-z0-9_-]{24,}\b/,
  /(?:SERVICE_ROLE_KEY|APP_SESSION_SECRET|TOKEN_PEPPER|RECIPIENT_EMAIL_SECRET|RATE_LIMIT_PEPPER|UNSUBSCRIBE_TOKEN_SECRET|CRON_SECRET)[ \t]*=[ \t]*[^\s#]{16,}/,
];

const findings = [];
let scannedFileCount = 0;
for (const file of trackedFiles) {
  if (!existsSync(file)) continue;
  const buffer = readFileSync(file);
  scannedFileCount += 1;
  if (buffer.includes(0)) continue;
  const text = buffer.toString("utf8");
  if (secretPatterns.some((pattern) => pattern.test(text))) findings.push(file);
}

if (findings.length > 0) {
  console.error(`Potential secret material detected in: ${findings.join(", ")}`);
  process.exit(1);
}

console.log(`Secret scan passed across ${scannedFileCount} tracked text/binary paths.`);
