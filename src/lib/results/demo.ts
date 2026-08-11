import { createHash } from "node:crypto";

import type { SemanticOption } from "@/content/types";

export const PLAYER_RESULTS_DEMO_SET_SLUG = "high-stakes-v1";
export const PLAYER_RESULTS_DEMO_PLAYER_COUNT = 25;
export const PLAYER_RESULTS_DEMO_COOKIE_PREFIX = "trolley-player-results-demo-high-stakes-v1-";

// Rounded from the explicitly synthetic local fixture rates in catalog order.
// These rows make threshold-safe UI review possible; they are not pilot evidence.
const TARGET_OPTION_A_COUNTS = [17, 11, 15, 10, 18, 12, 15, 8, 13, 19] as const;

function indexedUuid(prefix: string, index: number): string {
  if (!Number.isInteger(index) || index < 1 || index > 999_999_999_999) {
    throw new Error("Demo record index is outside the supported range.");
  }
  return `${prefix}-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

export function playerResultsDemoGuestId(playerIndex: number): string {
  return indexedUuid("d3000000", playerIndex + 1);
}

export function playerResultsDemoRunId(playerIndex: number): string {
  return indexedUuid("d4000000", playerIndex + 1);
}

export function playerResultsDemoResponseId(playerIndex: number, dilemmaIndex: number): string {
  return indexedUuid("d5000000", (playerIndex + 1) * 100 + dilemmaIndex + 1);
}

export function playerResultsDemoIdempotencyKey(playerIndex: number, dilemmaIndex: number): string {
  return indexedUuid("d6000000", (playerIndex + 1) * 100 + dilemmaIndex + 1);
}

export function playerResultsDemoPredictionId(dilemmaIndex: number): string {
  return indexedUuid("d7000000", dilemmaIndex + 1);
}

export function playerResultsDemoCookieHash(playerIndex: number): string {
  const digest = createHash("sha256")
    .update(`${PLAYER_RESULTS_DEMO_COOKIE_PREFIX}${playerIndex + 1}`)
    .digest("hex");
  return `${PLAYER_RESULTS_DEMO_COOKIE_PREFIX}${digest}`;
}

export function playerResultsDemoOption(playerIndex: number, dilemmaIndex: number): SemanticOption {
  const targetOptionACount = TARGET_OPTION_A_COUNTS[dilemmaIndex];
  if (targetOptionACount === undefined) throw new Error("Unknown demo dilemma position.");
  const rank = (playerIndex * 37 + dilemmaIndex * 17) % PLAYER_RESULTS_DEMO_PLAYER_COUNT;
  return rank < targetOptionACount ? "A" : "B";
}

export function playerResultsDemoOptionACount(dilemmaIndex: number): number {
  const count = TARGET_OPTION_A_COUNTS[dilemmaIndex];
  if (count === undefined) throw new Error("Unknown demo dilemma position.");
  return count;
}

export function isPlayerResultsDemoRequest(value: string | string[] | undefined, nodeEnvironment: string | undefined): boolean {
  return nodeEnvironment !== "production" && value === "1";
}
