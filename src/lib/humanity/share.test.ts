import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { buildHumanityShareCard } from "./share";

describe("static Humanity share payloads", () => {
  it("contains only mode, non-directional outcome, running score, brand, and CTA", () => {
    for (const set of CONTENT_CATALOG.questionSets) {
      for (const dilemma of set.dilemmas) {
        for (const outcome of ["AI was right", "Humanity surprised the AI", "Still gathering answers"] as const) {
          const card = buildHumanityShareCard(set.title, { dilemmaTitle: dilemma.title, outcome, aiWins: 2, humanityWins: 3 });
          const serialized = JSON.stringify(card);
          expect(Object.keys(card).sort()).toEqual([
            "brand", "callToAction", "dilemmaTitle", "headline", "modeTitle", "outcome", "runningScore",
          ]);
          expect(serialized).not.toMatch(/email|guest_session|user_id|participant_share|predicted_option|personal_result/i);
        }
      }
    }
  });
});
