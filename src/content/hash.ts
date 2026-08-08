import "server-only";

import { createHash } from "node:crypto";

import type { ContentCatalog, QuestionSetManifest, WarmupBankManifest } from "./types";

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalize(record[key])}`)
    .join(",")}}`;
}

export function hashManifest(
  manifest: QuestionSetManifest | WarmupBankManifest,
): string {
  return createHash("sha256").update(canonicalize(manifest)).digest("hex");
}

export function getContentHashes(catalog: ContentCatalog) {
  return {
    warmupBank: hashManifest(catalog.warmupBank),
    highStakes: hashManifest(catalog.questionSets[0]),
    socialStakes: hashManifest(catalog.questionSets[1]),
  } as const;
}
