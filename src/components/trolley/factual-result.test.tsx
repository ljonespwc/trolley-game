import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";
import type { PersonalScoreSummary } from "@/lib/scoring/personal";

import { FactualResult } from "./factual-result";

const set = CONTENT_CATALOG.questionSets[0];
const answers = set.dilemmas.map((dilemma) => ({ dilemma, finalOption: "A" as const, responseMs: 1_000 }));

function score(aiEligible: number): PersonalScoreSummary {
  return {
    snapshotId: "snapshot",
    aiCorrect: aiEligible === 10 ? 7 : 0,
    aiEligible,
    weightedAiScore: aiEligible === 10 ? 3.25 : 0,
    fixtureComponentCount: 10,
    components: set.dilemmas.map((dilemma, index) => ({
      dilemmaId: dilemma.id,
      actualOption: "A",
      aiPrediction: index < aiEligible ? "A" : null,
      aiConfidence: index < aiEligible ? "medium" : null,
      aiCorrect: index < aiEligible ? true : null,
      aiWeight: index < aiEligible ? 0.5 : null,
      aiFollowedMajority: index < aiEligible ? true : null,
      difficultyClass: "split",
      baseRateSource: "fixture",
    })),
  };
}

describe("complete solo result content", () => {
  it("renders raw score, evidence, score-powered challenge, Humanity access, and non-gating copy", () => {
    const html = renderToStaticMarkup(<FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} score={score(10)} />);
    expect(html).toContain("The AI predicted 7 of 10 choices");
    expect(html).toContain("Who knows you well enough to beat 7?");
    expect(html).toContain("Why am I seeing this?");
    expect(html).toContain(`/humanity/${set.slug}`);
    expect(html).toContain("Sharing is optional. It does not unlock or change your result.");
    expect(html).toContain("No identity, invitation, email, link copy, or share action is required.");
  });

  it("uses the exact score-free challenge when fewer than eight predictions are eligible", () => {
    const html = renderToStaticMarkup(<FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} score={score(0)} />);
    expect(html).toContain("Who knows your choices better than AI does?");
    expect(html).not.toContain("Who knows you well enough to beat");
  });
});
