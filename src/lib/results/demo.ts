import { createHash } from "node:crypto";

import type { SemanticOption } from "@/content/types";

export const PLAYER_RESULTS_DEMO_SET_SLUG = "high-stakes-v1";
export const PLAYER_RESULTS_DEMO_SET_SLUGS = ["high-stakes-v1", "social-stakes-v1"] as const;
export type PlayerResultsDemoSetSlug = (typeof PLAYER_RESULTS_DEMO_SET_SLUGS)[number];
export const PLAYER_RESULTS_DEMO_PLAYER_COUNT = 25;

// Rounded from the explicitly synthetic local fixture rates in catalog order.
// These rows make threshold-safe UI review possible; they are not pilot evidence.
const TARGET_OPTION_A_COUNTS: Readonly<Record<PlayerResultsDemoSetSlug, readonly number[]>> = {
  "high-stakes-v1": [17, 11, 15, 10, 18, 12, 15, 8, 13, 19],
  "social-stakes-v1": [16, 12, 17, 11, 18, 13, 17, 10, 14, 7],
};

const DEMO_IDENTIFIERS: Readonly<Record<PlayerResultsDemoSetSlug, Readonly<{
  cookiePrefix: string;
  guestPrefix: string;
  runPrefix: string;
  responsePrefix: string;
  idempotencyPrefix: string;
  predictionPrefix: string;
}>>> = {
  "high-stakes-v1": {
    cookiePrefix: "trolley-player-results-demo-high-stakes-v1-",
    guestPrefix: "d3000000",
    runPrefix: "d4000000",
    responsePrefix: "d5000000",
    idempotencyPrefix: "d6000000",
    predictionPrefix: "d7000000",
  },
  "social-stakes-v1": {
    cookiePrefix: "trolley-player-results-demo-social-stakes-v1-",
    guestPrefix: "d8000000",
    runPrefix: "d9000000",
    responsePrefix: "da000000",
    idempotencyPrefix: "db000000",
    predictionPrefix: "dc000000",
  },
};

function indexedUuid(prefix: string, index: number): string {
  if (!Number.isInteger(index) || index < 1 || index > 999_999_999_999) {
    throw new Error("Demo record index is outside the supported range.");
  }
  return `${prefix}-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

export function playerResultsDemoGuestId(
  playerIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  return indexedUuid(DEMO_IDENTIFIERS[setSlug].guestPrefix, playerIndex + 1);
}

export function playerResultsDemoRunId(
  playerIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  return indexedUuid(DEMO_IDENTIFIERS[setSlug].runPrefix, playerIndex + 1);
}

export function playerResultsDemoResponseId(
  playerIndex: number,
  dilemmaIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  return indexedUuid(DEMO_IDENTIFIERS[setSlug].responsePrefix, (playerIndex + 1) * 100 + dilemmaIndex + 1);
}

export function playerResultsDemoIdempotencyKey(
  playerIndex: number,
  dilemmaIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  return indexedUuid(DEMO_IDENTIFIERS[setSlug].idempotencyPrefix, (playerIndex + 1) * 100 + dilemmaIndex + 1);
}

export function playerResultsDemoPredictionId(
  dilemmaIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  return indexedUuid(DEMO_IDENTIFIERS[setSlug].predictionPrefix, dilemmaIndex + 1);
}

export function playerResultsDemoCookieHash(
  playerIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): string {
  const cookiePrefix = DEMO_IDENTIFIERS[setSlug].cookiePrefix;
  const digest = createHash("sha256")
    .update(`${cookiePrefix}${playerIndex + 1}`)
    .digest("hex");
  return `${cookiePrefix}${digest}`;
}

export function playerResultsDemoOption(
  playerIndex: number,
  dilemmaIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): SemanticOption {
  const targetOptionACount = TARGET_OPTION_A_COUNTS[setSlug][dilemmaIndex];
  if (targetOptionACount === undefined) throw new Error("Unknown demo dilemma position.");
  const rank = (playerIndex * 37 + dilemmaIndex * 17) % PLAYER_RESULTS_DEMO_PLAYER_COUNT;
  return rank < targetOptionACount ? "A" : "B";
}

export function playerResultsDemoOptionACount(
  dilemmaIndex: number,
  setSlug: PlayerResultsDemoSetSlug = PLAYER_RESULTS_DEMO_SET_SLUG,
): number {
  const count = TARGET_OPTION_A_COUNTS[setSlug][dilemmaIndex];
  if (count === undefined) throw new Error("Unknown demo dilemma position.");
  return count;
}

export function isPlayerResultsDemoRequest(value: string | string[] | undefined, nodeEnvironment: string | undefined): boolean {
  return nodeEnvironment !== "production" && value === "1";
}
