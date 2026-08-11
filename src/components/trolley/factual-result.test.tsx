import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";
import type { PersonalScoreSummary } from "@/lib/scoring/personal";

import { FactualResult } from "./factual-result";

const set = CONTENT_CATALOG.questionSets[0];
const answers = set.dilemmas.map((dilemma) => ({
  dilemma,
  finalOption: "A" as const,
  responseMs: 1_000,
  playerComparison: { optionACount: 67, optionBCount: 53, eligibleCount: 120 },
}));

function readableText(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:#x27|apos);/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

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
  it("renders the visual result summary, shared scenario assets, challenge, and clear next steps", () => {
    const html = renderToStaticMarkup(<FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} score={score(10)} />);
    const text = readableText(html);
    expect(text).toContain("High Stakes Your ten Trolley decisions.");
    expect(text).toContain("The AI predicted 7 of 10");
    expect(html).toContain("Compare choices with a friend.");
    expect(html).toContain("When they finish, you can see exactly where your decisions matched.");
    expect(html).toContain("Invite a Friend");
    expect(text).toContain(set.dilemmas[0].scenario);
    expect(text).toContain("56% chose as you did (120 responses)");
    expect(text.match(/\(120 responses\)/g) ?? []).toHaveLength(10);
    expect(text).not.toContain("Other players");
    expect(text).not.toContain("With most players");
    expect(html).toContain("Save Your Results");
    expect(html).toContain("Play Social Stakes");
    expect(html).toContain('name="setSlug"');
    expect(html).toContain('value="social-stakes-v1"');
    expect(html).not.toContain('href="/play/social-stakes-v1"');
    expect(html).not.toContain("/humanity/");
    expect((html.match(/data-asset-kind="placeholder"/g) ?? [])).toHaveLength(0);
    expect((html.match(/data-asset-kind="approved_image"/g) ?? [])).toHaveLength(10);
    expect(html).toContain("hs03-friend-five-1a-v1.png");
    expect(html).toContain("hs01-stranger-caused-2b-v2.png");
    expect(html).toContain("hs02-doctor-3a-v2.png");
    expect(html).toContain("hs04-last-ventilator-4a-v1.png");
    expect(html).toContain("hs05-volunteer-withdraws-5b-v1.png");
    expect(html).toContain("hs06-ten-years-6b-v1.png");
    expect(html).toContain("hs07-lifeboat-7b-v1.png");
    expect(html).toContain("hs08-ninety-percent-8a-v1.png");
    expect(html).toContain("hs09-ai-diagnosis-9c-v1.png");
    expect(html).toContain("hs10-perfect-copy-10c-v1.png");
    expect(html).not.toContain("Question and full choices");
    expect(html).not.toContain("A few things you chose");
    expect(html).not.toContain("This factual trail is saved");
    expect(html).not.toContain("Review Social Stakes");
    expect(html).not.toContain("href=\"#personal-result\"");
  });

  it("keeps the friend invitation focused on comparing choices when AI is unavailable", () => {
    const html = renderToStaticMarkup(<FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} score={score(0)} />);
    expect(html).toContain("No eligible AI predictions were created for this run.");
    expect(html).toContain("When they finish, you can see exactly where your decisions matched.");
    expect(html).not.toContain("try to beat the AI’s");
  });

  it("places saved Gemini commentary before the ten-decision trail", () => {
    const html = renderToStaticMarkup(<FactualResult
      answers={answers}
      initialCommentary={{
        headline: "Rules met a moving target",
        opening: "This round changed its mind about what fair meant more than once.",
        callouts: [
          { title: "Rules had limits", commentary: "The outcome won a few arguments." },
          { title: "People mattered", commentary: "Existing ties carried weight." },
          { title: "Uncertainty stayed", commentary: "A few risks were left alone." },
        ],
        parting_shot: "The rulebook survived, but it has notes in the margins.",
      }}
      modeSlug={set.slug}
      modeTitle={set.title}
      runId="completed-run"
      score={score(10)}
    />);

    expect(html).toContain("AI comments on your choices");
    expect(html).toContain("Rules met a moving target");
    expect(html.indexOf("Rules met a moving target")).toBeLessThan(html.indexOf('id="personal-result"'));
  });

  it("leads an invited player from their Personal result into the completed Pair comparison", () => {
    const html = renderToStaticMarkup(<FactualResult
      answers={answers}
      modeSlug={set.slug}
      modeTitle={set.title}
      pairResult={{ href: "/pair/invitation-id", friendName: "Alex" }}
      score={score(10)}
      verified
    />);

    expect(html).toContain("Now compare with Alex.");
    expect(html).toContain("See Your Comparison");
    expect(html).toContain('href="/pair/invitation-id"');
    expect(html).toContain("Invite a Friend");
    expect(html).toContain("Start your own private comparison.");
    expect(html).toContain(`href="/invite/new/${set.slug}"`);
  });

  it("opens an already completed other game instead of offering to start it again", () => {
    const html = renderToStaticMarkup(
      <FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} otherModeState="completed" score={score(10)} verified />,
    );

    expect(html).toContain("View Social Stakes Results");
    expect(html).toContain("Revisit your other ten decisions.");
    expect(html).toContain('href="/play/social-stakes-v1"');
    expect(html).not.toContain('name="setSlug"');
    expect(html).not.toContain("Play Social Stakes");
  });

  it("continues an unfinished other game without submitting a new start", () => {
    const html = renderToStaticMarkup(
      <FactualResult answers={answers} modeSlug={set.slug} modeTitle={set.title} otherModeState="in_progress" score={score(10)} verified />,
    );

    expect(html).toContain("Continue Social Stakes");
    expect(html).toContain("Pick up where you left off.");
    expect(html).toContain('href="/play/social-stakes-v1"');
    expect(html).not.toContain('name="setSlug"');
  });

  it("does not present time spent away from an open question as decision time", () => {
    const timings = set.dilemmas.map((dilemma, index) => ({
      dilemma,
      finalOption: "A" as const,
      responseMs: index === 0 ? 799_100 : (index + 1) * 1_000,
      playerComparison: null,
    }));
    const html = renderToStaticMarkup(
      <FactualResult answers={timings} modeSlug={set.slug} modeTitle={set.title} score={score(10)} />,
    );
    const text = readableText(html);
    const ignoredTiming = set.dilemmas[0];

    expect(text).not.toContain("799.1 sec");
    expect(text).toContain("Slowest decision 10 sec The Perfect Copy");
    expect(text).toContain(`${ignoredTiming.title} ${ignoredTiming.scenario} You chose ${ignoredTiming.options.A.shortLabel} AI prediction Right`);
    expect(text).not.toContain("Timing unavailable");
  });

  it("rounds decision times to whole seconds throughout the result", () => {
    const timings = set.dilemmas.map((dilemma, index) => ({
      dilemma,
      finalOption: "A" as const,
      responseMs: index === 0 ? 13_900 : index === 9 ? 23_200 : (index + 1) * 1_000,
      playerComparison: null,
    }));
    const html = renderToStaticMarkup(
      <FactualResult answers={timings} modeSlug={set.slug} modeTitle={set.title} score={score(10)} />,
    );
    const text = readableText(html);

    expect(text).toContain("14 sec");
    expect(text).toContain("23 sec");
    expect(text).not.toMatch(/\d+\.\d+ sec/);
  });

  it("formats legitimate minute-long decisions as minutes", () => {
    const timings = set.dilemmas.map((dilemma, index) => ({
      dilemma,
      finalOption: "A" as const,
      responseMs: index === 9 ? 72_400 : (index + 1) * 1_000,
      playerComparison: null,
    }));
    const html = renderToStaticMarkup(
      <FactualResult answers={timings} modeSlug={set.slug} modeTitle={set.title} score={score(10)} />,
    );

    expect(readableText(html)).toContain("Slowest decision 1m 12s The Perfect Copy");
  });
});
