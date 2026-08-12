import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

function loadLocalEnvironment() {
  if (!existsSync(".env.local")) return;
  for (const rawLine of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const key = line.slice(0, separator);
    if (process.env[key] === undefined) {
      process.env[key] = line.slice(separator + 1).replace(/^['"]|['"]$/g, "");
    }
  }
}

function filesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

loadLocalEnvironment();

const protectedKeys = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "APP_SESSION_SECRET",
  "INVITE_TOKEN_PEPPER",
  "RECIPIENT_EMAIL_SECRET",
  "RATE_LIMIT_PEPPER",
  "UNSUBSCRIBE_TOKEN_SECRET",
  "CRON_SECRET",
  "SUPPORT_EMAIL",
];
const bundles = filesUnder(".next/static");
const leaks = [];

for (const key of protectedKeys) {
  const value = process.env[key];
  if (!value || value.length < 16) continue;
  if (bundles.some((file) => readFileSync(file).includes(value))) leaks.push(key);
}

if (leaks.length > 0) {
  console.error(`Server secret values appeared in client bundles: ${leaks.join(", ")}`);
  process.exit(1);
}

console.log(`Client-bundle secret scan passed across ${bundles.length} assets.`);
