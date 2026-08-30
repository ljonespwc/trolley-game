import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CONTENT_CATALOG } from "@/content/catalog";

import { AppShell } from "./app-shell";
import { ChoicePair } from "./choice-pair";
import { ModeSelector } from "./mode-selector";
import { PrivateLinkShare } from "./private-link-share";
import { Progress } from "./progress";
import { ScenarioHeader } from "./scenario-header";

describe("Trolley content renderers", () => {
  it("renders both the public and signed-in global-shell primitives", () => {
    const account = renderToStaticMarkup(<AppShell currentSection="account"><main /></AppShell>);
    const focused = renderToStaticMarkup(<AppShell minimal><main /></AppShell>);
    const publicShell = renderToStaticMarkup(<AppShell currentSection="play"><main /></AppShell>);
    const resultsHub = renderToStaticMarkup(<AppShell currentSection="results"><main /></AppShell>);
    const focusedFlow = renderToStaticMarkup(<AppShell hideNavigation><main /></AppShell>);
    expect(account).toContain("Play");
    expect(account).toContain("Your Results");
    expect(account).toContain("Your Friends");
    expect(account).toContain("Study");
    expect(account).toContain("Account");
    expect(account).toContain('href="/circles"');
    expect(account).toContain('aria-current="page"');
    expect(focused).toContain("Trolley Game");
    expect(focused).toContain("Leave");
    expect(focused).not.toContain("Your Results");
    expect(focused).not.toContain("Your Friends");
    expect(publicShell).toContain('href="/results"');
    expect(publicShell).toContain("Your Results");
    expect(resultsHub).toContain('aria-current="page"');
    expect(focusedFlow).not.toContain("Your Results");
    expect(focusedFlow).not.toContain("Leave game");
  });

  it("renders all twenty selected scenario images", () => {
    const html = CONTENT_CATALOG.questionSets.flatMap((set) =>
      set.dilemmas.map((dilemma) => renderToStaticMarkup(
        <ScenarioHeader asset={dilemma.asset} />,
      )),
    );

    expect(html).toHaveLength(20);
    expect(html.filter((markup) => markup.includes('data-asset-kind="placeholder"'))).toHaveLength(0);
    expect(html.filter((markup) => markup.includes("Illustration in production"))).toHaveLength(0);
    expect(html.filter((markup) => markup.includes('data-asset-kind="approved_image"'))).toHaveLength(20);
    expect(html[0]).toContain("hs03-friend-five-1a-v1.png");
    expect(html[1]).toContain("hs01-stranger-caused-2b-v2.png");
    expect(html[2]).toContain("hs02-doctor-3a-v2.png");
    expect(html[3]).toContain("hs04-last-ventilator-4a-v1.png");
    expect(html[4]).toContain("hs05-volunteer-withdraws-5b-v1.png");
    expect(html[5]).toContain("hs06-ten-years-6b-v1.png");
    expect(html[6]).toContain("hs07-lifeboat-7b-v1.png");
    expect(html[7]).toContain("hs08-ninety-percent-8a-v1.png");
    expect(html[8]).toContain("hs09-ai-diagnosis-9c-v1.png");
    expect(html[9]).toContain("hs10-perfect-copy-10c-v1.png");
    expect(html[10]).toContain("ss01-wallet-1c-v1.png");
    expect(html[11]).toContain("ss02-password-2a-v1.png");
    expect(html[12]).toContain("ss03-promotion-3a-v1.png");
    expect(html[13]).toContain("ss04-scholarship-4c-v1.png");
    expect(html[14]).toContain("ss05-house-5a-v1.png");
    expect(html[15]).toContain("ss06-layoff-6c-v1.png");
    expect(html[16]).toContain("ss07-inheritance-7a-v1.png");
    expect(html[17]).toContain("ss08-wedding-8b-v1.png");
    expect(html[18]).toContain("ss09-memory-9b-v1.png");
    expect(html[19]).toContain("ss10-dream-job-10b-v1.png");
  });

  it("labels each home mode from the saved run in this browser or account", () => {
    const html = renderToStaticMarkup(
      <ModeSelector
        progressByMode={{
          high_stakes: { status: "playing", currentPosition: 4 },
          social_stakes: { status: "completed", currentPosition: 10 },
        }}
        sets={CONTENT_CATALOG.questionSets}
      />,
    );

    expect(html).toContain("Continue");
    expect(html).toContain("4 of 10 choices made.");
    expect(html).toContain("See Results");
    expect(html).toContain("Your game is complete.");
    expect(html.match(/aria-live="polite"/g)).toHaveLength(2);
    expect(html.match(/data-pending="false"/g)).toHaveLength(2);
    expect(html).not.toContain("Review this mode");
  });

  it("keeps each semantic short/full label pair intact when display order changes", () => {
    const dilemma = CONTENT_CATALOG.questionSets[0].dilemmas[0];
    const reversed = renderToStaticMarkup(
      <ChoicePair optionOrder={["B", "A"]} options={dilemma.options} />,
    );

    const bName = `${dilemma.options.B.shortLabel}. ${dilemma.options.B.fullLabel}`;
    const aName = `${dilemma.options.A.shortLabel}. ${dilemma.options.A.fullLabel}`;
    expect(reversed.indexOf(bName)).toBeLessThan(reversed.indexOf(aName));
    expect(reversed).toContain('data-semantic-option="B"');
    expect(reversed).toContain('data-semantic-option="A"');
  });

  it("gives every choice button an accessible name containing both label levels", () => {
    for (const set of CONTENT_CATALOG.questionSets) {
      for (const dilemma of set.dilemmas) {
        const html = renderToStaticMarkup(<ChoicePair optionOrder={["A", "B"]} options={dilemma.options} />);
        for (const option of ["A", "B"] as const) {
          const accessibleName = `${dilemma.options[option].shortLabel}. ${dilemma.options[option].fullLabel}`
            .replaceAll("'", "&#x27;")
            .replaceAll('"', "&quot;");
          expect(html).toContain(
            `aria-label="${accessibleName}"`,
          );
        }
      }
    }
  });

  it("uses factual progress primitives", () => {
    const progress = renderToStaticMarkup(<Progress completed={1} current={2} kind="Warm-up" modeTitle="Social Stakes" total={6} />);
    const questionStart = renderToStaticMarkup(<Progress completed={0} current={1} kind="Question" modeTitle="Social Stakes" total={10} />);
    const questionProgress = renderToStaticMarkup(<Progress animateMarker completed={2} current={2} kind="Question" modeTitle="Social Stakes" total={10} />);
    expect(progress).toContain("Warm-up 2 of 6");
    expect(progress).toContain("Social Stakes");
    expect(progress).toContain('aria-valuemin="0"');
    expect(progress).toContain('aria-valuenow="1"');
    expect(progress).toContain('aria-valuetext="1 of 6 completed"');
    expect(progress).toContain("--progress-current:16.666666666666664%");
    expect(progress).not.toContain('data-progress-marker="trolley"');
    expect(questionStart).toContain("Question 1 of 10");
    expect(questionStart).toContain('aria-valuenow="0"');
    expect(questionStart).toContain('aria-valuetext="0 of 10 completed"');
    expect(questionStart).toContain("--progress-current:0%");
    expect(questionProgress).toContain('aria-valuenow="2"');
    expect(questionProgress).toContain('aria-valuetext="2 of 10 completed"');
    expect(questionProgress).toContain("--progress-current:20%");
    expect(questionProgress).toContain("--progress-previous:10%");
    expect(questionProgress).toContain('data-progress-marker="trolley"');
    expect(questionProgress).toContain('aria-hidden="true"');
    expect(questionProgress).toContain('%2Fassets%2Fui%2Ftrolley-progress.png');
  });

  it("keeps private-link sharing focused on native share and copy", () => {
    const html = renderToStaticMarkup(
      <PrivateLinkShare invitationId="invite-1" text="Come play Trolley." url="https://example.test/invite/example" />,
    );

    expect(html).toContain("Share link");
    expect(html).toContain("Copy link");
    expect(html).not.toContain("Email link");
    expect(html).not.toContain("mailto:");
    expect(html).not.toContain("Share sheet completed");
  });

  it("preserves the versioned approved-image replacement interface", () => {
    const crop = { x: 0, y: 0, width: 1, height: 1 };
    const html = renderToStaticMarkup(<ScenarioHeader asset={{
      kind: "approved_image",
      assetId: "approved-hs01-v1",
      src: "/assets/scenarios/approved-hs01-v1.webp",
      width: 2400,
      height: 1350,
      altText: "A neutral setup-only scene.",
      safeCrops: { "16:9": crop, "4:3": crop, "1:1": crop },
      sha256: "a".repeat(64),
    }} />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="A neutral setup-only scene."');
    expect(html).toContain('data-asset-kind="approved_image"');
    expect(html).toContain("--scenario-crop-16-9");
    expect(html).toContain("--scenario-crop-4-3");
    expect(html).toContain("--scenario-crop-1-1");
    expect(html).toContain("approved-hs01-v1.webp");
  });
});
