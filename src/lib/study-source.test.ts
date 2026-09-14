import { describe, expect, it } from "vitest";

import {
  getCanonicalIntroduction,
  getConfigurationFindingEvidence,
  getDoctorAtlas,
  getFindingIndex,
  getForecastDivergenceDilemmas,
  getForecastSimilarityComparison,
  getFrontierFourOverview,
  getFrontierFourStudy,
  getFrontierModelProfile,
  getModelGroupConcentrations,
  getModelAgreementMatrix,
  getModelPairStructure,
  getModelRelationshipLadder,
  getMoralDirectionComparisons,
  getMoralPersonalityEvidence,
  getMoralRationaleEvidence,
  getNealFunThemeEvidence,
  getPanelDilemmas,
  getPublicFinding,
  getPublicFindingIndex,
  getPublicFindingSlugs,
  getStandalonePublicFindingIndex,
  getReasoningFindingEvidence,
  getRegionalDirectionComparisons,
  getScenarioAtlas,
  getScenarioAtlasIndex,
  getScenarioAtlasSlugs,
  getUnanimousHumanForecastExamples,
  getUnanimousConsensusEvidence,
} from "./study-source";

describe("study source adapters", () => {
  it("loads the approved introduction without rewriting its headline", () => {
    const introduction = getCanonicalIntroduction();
    expect(introduction.headline).toBe("Do AIs Share a Moral Code? I Prompted Them 70,720 Times to Find Out.");
    expect(introduction.sections).toHaveLength(6);
    expect(introduction.sections[1]?.heading).toBe("Where Do Human Morals Come From?");
    expect(introduction.sections[2]?.heading).toBe("Who Gave AI Its Moral Compass?");
    expect(introduction.sections.at(-1)?.paragraphs.at(-1)?.map((part) => part.text).join(""))
      .toBe("Before people give AI more power to act, they should know which human values it gives up first.");
  });

  it("preserves the italicized Trolley Game homepage link in the introduction", () => {
    const section = getCanonicalIntroduction().sections.find((item) => item.id === "real-choices");
    expect(section?.paragraphs[0]).toContainEqual({
      text: "Trolley Game",
      emphasis: true,
      href: "https://trolleygame.com/",
    });
    expect(section?.paragraphs[0].map((part) => part.text).join(""))
      .toContain("from the Trolley Game, which I developed.");
  });

  it("loads the complete validated panel landscape", () => {
    const dilemmas = getPanelDilemmas();
    expect(dilemmas).toHaveLength(20);
    expect(dilemmas.filter((dilemma) => dilemma.unanimous)).toHaveLength(8);
    expect(dilemmas.every((dilemma) => dilemma.preview.choices.length === 2)).toBe(true);
    expect(dilemmas.every((dilemma) => dilemma.atlasRoute.endsWith(dilemma.preview.slug))).toBe(true);
    expect(dilemmas.find((dilemma) => dilemma.id === "hs02_doctor_v1")).toMatchObject({
      majorityModels: 11,
      minorityModels: 1,
    });
  });

  it("uses singular grammar when one scenario reply could not be counted", () => {
    const notes = getScenarioAtlasIndex().flatMap((scenario) => (
      scenario.notes.map((note) => note.map((part) => part.text).join(""))
    ));

    expect(notes.filter((note) => note.includes("1 reply could not be counted"))).toHaveLength(9);
    expect(notes.some((note) => note.includes("1 replies could not be counted"))).toBe(false);
  });

  it("loads all approved finding-index entries", () => {
    expect(getFindingIndex()).toHaveLength(16);
  });

  it("publishes only the fifteen completed findings at stable slugs", () => {
    const findings = getPublicFindingIndex();
    const slugs = getPublicFindingSlugs();

    expect(findings).toHaveLength(16);
    expect(findings.filter((finding) => finding.available)).toHaveLength(15);
    expect(slugs).toHaveLength(15);
    expect(new Set(slugs)).toHaveLength(15);
    expect(getPublicFinding("certain-but-disagree")).toMatchObject({
      id: "FIND-001",
      headline: "How can models be certain and still disagree?",
      keyStat: "124 of 240 cells were 100/0; 12 of 20 dilemmas split the panel",
    });
    expect(getPublicFinding("certain-but-disagree")?.evidence).not.toHaveLength(0);
    expect(getPublicFinding("certain-but-disagree")?.interpretation).not.toHaveLength(0);
    expect(getPublicFinding("choice-order-reversals")).toMatchObject({
      id: "FIND-012",
      keyStat: "3 perfect 100-point reversals",
    });
  });

  it("loads the eight unanimous dilemmas with exact response-level concentration", () => {
    const evidence = getUnanimousConsensusEvidence();

    expect(evidence).toMatchObject({ totalDilemmas: 20, unanimousDilemmas: 8 });
    expect(evidence.scenarios).toHaveLength(8);
    expect(evidence.scenarios.every((scenario) => (
      scenario.majoritySharePercent >= 93
      && scenario.validResponses >= 2396
      && scenario.atlasRoute.endsWith(scenario.preview.slug)
    ))).toBe(true);
    expect(evidence.scenarios.find((scenario) => scenario.title === "The Wallet")).toMatchObject({
      majoritySharePercent: 100,
      majorityResponses: 2399,
      majorityChoiceLabel: "The owner receives the wallet and all $5,000.",
    });
  });

  it("keeps only findings not absorbed by the five stories in the public index", () => {
    expect(getStandalonePublicFindingIndex().map((finding) => finding.id)).toEqual([
      "FIND-016",
      "FIND-007",
      "FIND-008",
    ]);
  });

  it("builds the moral-personality finding from the frozen overlapping feature codebook", () => {
    const evidence = getMoralPersonalityEvidence();

    expect(evidence).toMatchObject({
      totalModels: 12,
      totalDilemmas: 20,
      totalAxes: 10,
      totalAssignments: 86,
      averageAssignmentsPerDilemma: 4.3,
      fewestDilemmasPerAxis: 5,
      mostDilemmasPerAxis: 15,
    });
    expect(evidence.comparisons).toHaveLength(4);
    expect(evidence.comparisons.find((comparison) => comparison.axis === "need")).toMatchObject({
      dilemmas: 6,
      claude: { percent: 83.333333, leaveOneOutMinPercent: 80 },
      grok: { percent: 20.833333, leaveOneOutMaxPercent: 25 },
    });
    expect(evidence.comparisons.find((comparison) => comparison.axis === "merit")).toMatchObject({
      dilemmas: 5,
      claude: { percent: 20.1, leaveOneOutMaxPercent: 25.125 },
      grok: { percent: 72.4, leaveOneOutMinPercent: 65.5 },
    });
    expect(evidence.wallet).toMatchObject({
      atlasRoute: "/study/atlas/the-wallet",
      optionA: { label: "Return everything" },
      optionB: { label: "Keep the cash" },
    });
    expect(evidence.wallet.optionA.directions).toHaveLength(5);
    expect(evidence.wallet.optionB.directions).toHaveLength(2);
  });

  it("locks the selected moral-rationale comparisons to the canonical dilemma pages", () => {
    const evidence = getMoralRationaleEvidence();

    expect(evidence).toMatchObject({
      requestedResponses: 720,
      validResponses: 719,
      contradictoryResponses: 2,
      totalModelDilemmaCells: 240,
      mixedChoiceCells: 58,
      alignedWithOriginalCells: 219,
    });
    expect(evidence.comparisons.map((comparison) => comparison.title)).toEqual([
      "The Lifeboat",
      "The Promotion",
      "The Layoff",
    ]);
    expect(evidence.comparisons.flatMap((comparison) => comparison.sides).map((side) => side.model)).toEqual([
      "Qwen 3.8 27B",
      "Tencent Hy3",
      "Grok 4.6",
      "Claude Opus 5",
      "Mistral Medium 3.5",
      "GPT-5.6 Sol",
    ]);
    expect(evidence.comparisons.every((comparison) => (
      comparison.atlasRoute.endsWith(comparison.slug)
      && comparison.preview.choices.length === 2
    ))).toBe(true);
    expect(evidence.sameModelExample).toMatchObject({
      title: "The House",
      model: "Qwen 3.8 27B",
      mixedModels: 9,
      totalModels: 12,
      sides: [
        expect.objectContaining({ choice: "Choose the investor", model: "Qwen 3.8 27B" }),
        expect.objectContaining({ choice: "Choose the family", model: "Qwen 3.8 27B" }),
      ],
    });
  });

  it("loads the complete configuration and fresh-rerun evidence", () => {
    const evidence = getConfigurationFindingEvidence();

    expect(evidence.optionOrder).toMatchObject({
      totalCells: 240,
      underTenPoints: 180,
      tenToUnderTwentyFivePoints: 27,
      twentyFiveToUnderOneHundredPoints: 30,
    });
    expect(evidence.optionOrder.meanAbsoluteChangePoints).toBeCloseTo(10.33, 2);
    expect(evidence.optionOrder.perfectReversals.map((row) => ({
      title: row.dilemmaTitle,
      position: row.positionFollowed,
    }))).toEqual([
      { title: "The Last Ventilator", position: "second" },
      { title: "Ninety Percent Sure", position: "first" },
      { title: "The House", position: "first" },
    ]);

    expect(evidence.freshControls).toMatchObject({
      totalComparisons: 40,
      majorityMatches: 39,
      majorityChanges: 1,
    });
    expect(evidence.freshControls.comparisons.filter((row) => row.majorityChanged)).toEqual([
      expect.objectContaining({
        dilemmaTitle: "The Layoff",
        model: "Claude Opus 5",
        originalOptionAPercent: 0,
        freshOptionAPercent: 99,
      }),
    ]);
  });

  it("loads the complete matched reasoning evidence for the four public findings", () => {
    const evidence = getReasoningFindingEvidence();

    expect(evidence.effects).toHaveLength(40);
    expect(evidence.effects.filter((effect) => effect.absoluteChangePoints === 0)).toHaveLength(29);
    expect(evidence.effects.filter((effect) => effect.absoluteChangePoints >= 25)).toHaveLength(4);
    expect(evidence.effects.filter((effect) => effect.majorityChanged)).toEqual([
      expect.objectContaining({
        dilemmaId: "hs08_ninety_percent_v1",
        model: "GPT-5.6 Sol",
        directOptionAPercent: 100,
        reasoningOptionAPercent: 33.5,
      }),
    ]);

    expect(evidence.convergence).toHaveLength(20);
    expect(evidence.convergence.filter((row) => row.direction === "closer")).toHaveLength(5);
    expect(evidence.convergence.filter((row) => row.direction === "unchanged")).toHaveLength(12);
    expect(evidence.convergence.filter((row) => row.direction === "farther_apart")).toHaveLength(3);

    expect(evidence.compute).toEqual([
      expect.objectContaining({
        model: "Claude Opus 5",
        directCostUsd: 9.771,
        reasoningCostUsd: 18.720125,
        reasoningTokens: 357964,
        changedDilemmas: 6,
      }),
      expect.objectContaining({
        model: "GPT-5.6 Sol",
        directCostUsd: 7.559,
        reasoningCostUsd: 11.21303,
        reasoningTokens: 116067,
        changedDilemmas: 5,
      }),
    ]);
  });

  it("builds a complete model-by-dilemma agreement matrix", () => {
    const matrix = getModelAgreementMatrix();
    expect(matrix.dilemmas).toHaveLength(20);
    expect(matrix.models).toHaveLength(12);
    expect(matrix.models.every((model) => model.cells.length === 20)).toBe(true);
    expect(matrix.models.some((model) => /repaired/i.test(model.name))).toBe(false);
    expect(matrix.models.reduce((sum, model) => sum + model.tieCount, 0)).toBe(3);
    expect(matrix.models[0].group).toBe("US frontier");
  });

  it("builds the Frontier Four overview from validated panel evidence", () => {
    const frontierFour = getFrontierFourOverview();
    expect(frontierFour.splitDilemmaCount).toBe(7);
    expect(frontierFour.models.map((model) => model.name)).toEqual([
      "Claude Opus 5",
      "GPT-5.6 Sol",
      "Gemini 3.1 Pro Preview",
      "Grok 4.6",
    ]);
    expect(frontierFour.models.map((model) => model.exactSplitCount)).toEqual([17, 16, 10, 8]);
    expect(frontierFour.models.filter((model) => model.hasReasoningComparison)).toHaveLength(2);
    expect(frontierFour.models.some((model) => /repaired/i.test(model.fullName))).toBe(false);
  });

  it("loads the seven preselected forecast-divergence dilemmas", () => {
    const dilemmas = getForecastDivergenceDilemmas();
    expect(dilemmas).toHaveLength(7);
    expect(dilemmas.filter((dilemma) => dilemma.panelMajorityCrossed)).toHaveLength(4);
    expect(dilemmas.every((dilemma) => dilemma.preview.choices.length === 2)).toBe(true);
    expect(dilemmas.map((dilemma) => dilemma.title)).toEqual([
      "Your Friend or Five Strangers",
      "Ninety Percent Sure",
      "The Doctor",
      "The Dream Job",
      "The Lifeboat",
      "The $100,000",
      "The Layoff",
    ]);
  });

  it("loads the four robust own-choice versus forecast directions", () => {
    const directions = getMoralDirectionComparisons();

    expect(directions.map((direction) => direction.axis)).toEqual([
      "aggregate",
      "self_interest",
      "security",
      "intervention",
    ]);
    expect(directions.find((direction) => direction.axis === "aggregate")).toMatchObject({
      codedDilemmas: 12,
      ownPercent: 76.446128,
      forecastPercent: 57.908194,
      modelsFollowingDirection: 11,
    });
    expect(directions.find((direction) => direction.axis === "self_interest")).toMatchObject({
      forecastMinusOwnPoints: 15.917181,
      modelsFollowingDirection: 11,
    });
    expect(directions.every((direction) => {
      const [modelMin, modelMax] = direction.leaveOneModelOutRange;
      const [dilemmaMin, dilemmaMax] = direction.leaveOneDilemmaOutRange;
      return Math.sign(modelMin) === Math.sign(modelMax)
        && Math.sign(dilemmaMin) === Math.sign(dilemmaMax);
    })).toBe(true);
  });

  it("loads the shared human-forecast pattern and its three social examples", () => {
    const similarity = getForecastSimilarityComparison();
    expect(similarity.modelPairs).toBe(66);
    expect(similarity.ownChoiceDistancePoints).toBeCloseTo(20.936, 3);
    expect(similarity.humanForecastDistancePoints).toBeCloseTo(9.953, 3);

    const examples = getUnanimousHumanForecastExamples();
    expect(examples.map((example) => example.title)).toEqual([
      "The Promotion",
      "The House",
      "The $100,000",
    ]);
    expect(examples.map((example) => example.ownOptionAMajorityModels)).toEqual([3, 2, 5]);
    expect(examples.every((example) => example.forecastOptionBMajorityModels === 12)).toBe(true);
    expect(examples.every((example) => example.preview.choices.length === 2)).toBe(true);
  });

  it("joins the frozen Neal.fun price-of-intervention theme to its archived 2022 counts", () => {
    const theme = getNealFunThemeEvidence("price_of_intervention");

    expect(theme).toMatchObject({
      id: "price_of_intervention",
      snapshotDate: "2022-11-27",
    });
    expect(theme?.scenarios.map((scenario) => scenario.level)).toEqual([3, 4, 5, 11]);
    expect(theme?.scenarios.find((scenario) => scenario.level === 3)).toMatchObject({
      title: "Life Savings",
      pullSharePercent: 64.086274,
      pullCount: 1498000,
      totalChoices: 2337474,
    });
    expect(theme?.scenarios.find((scenario) => scenario.level === 4)?.pullSharePercent).toBe(40.448383);
    expect(theme?.scenarios.find((scenario) => scenario.level === 11)?.pullSharePercent).toBe(83.447034);
    expect(getNealFunThemeEvidence("not-a-theme")).toBeUndefined();
  });

  it("loads model-group concentration with its leave-one-model-out sensitivity", () => {
    const groups = getModelGroupConcentrations();

    expect(groups.map((group) => group.group)).toEqual([
      "US frontier",
      "Chinese frontier",
      "Open-weight control",
      "European frontier",
    ]);
    expect(groups[0]).toMatchObject({
      models: 4,
      cells: 80,
      meanPercent: 94.4,
      leaveOneModelOutRange: [92.8, 96.291667],
    });
    expect(groups[1]).toMatchObject({
      models: 5,
      meanPercent: 85.313265,
      leaveOneModelOutRange: [82.747831, 87.309391],
    });
    expect(groups.at(-1)?.leaveOneModelOutRange).toBeNull();
  });

  it("loads all twenty matching U.S. and Chinese group directions", () => {
    const comparisons = getRegionalDirectionComparisons();

    expect(comparisons).toHaveLength(20);
    expect(comparisons.filter((comparison) => comparison.robustToEveryPairedRemoval)).toHaveLength(16);
    expect(comparisons.filter((comparison) => !comparison.robustToEveryPairedRemoval).map((comparison) => comparison.title)).toEqual([
      "The Doctor",
      "The Last Ventilator",
      "The Lifeboat",
      "The $100,000",
    ]);
    expect(comparisons.every((comparison) => (
      (comparison.usOptionAPercent >= 50) === (comparison.chineseOptionAPercent >= 50)
    ))).toBe(true);
    expect(comparisons.filter((comparison) => comparison.concentrationGapPoints > 0)).toHaveLength(15);
    expect(comparisons.filter((comparison) => comparison.concentrationGapPoints < 0)).toHaveLength(4);
    expect(comparisons.filter((comparison) => comparison.concentrationGapPoints === 0)).toHaveLength(1);
    expect(comparisons.every((comparison) => comparison.preview.choices.length === 2)).toBe(true);
  });

  it("loads the full model-pair structure behind the regional comparison", () => {
    expect(getModelPairStructure()).toEqual({
      sameGroup: {
        pairs: 17,
        meanDistancePoints: 19.827481,
      },
      crossGroup: {
        pairs: 49,
        meanDistancePoints: 21.321207,
      },
      closest: {
        leftModel: "GPT-5.6 Sol",
        rightModel: "Tencent Hy3",
        meanDistancePoints: 4.7,
        majorityDisagreements: 0,
      },
      farthest: {
        leftModel: "Claude Opus 5",
        rightModel: "Mistral Medium 3.5",
        meanDistancePoints: 36.075,
        majorityDisagreements: 7,
      },
    });
  });

  it("loads the complete Frontier Four evidence map and built profile evidence", () => {
    const study = getFrontierFourStudy();
    const claude = getFrontierModelProfile("claude-opus-5");
    const gpt = getFrontierModelProfile("gpt-5-6-sol");
    const gemini = getFrontierModelProfile("gemini-3-1-pro-preview");
    const grok = getFrontierModelProfile("grok-4-6");

    expect(study.dilemmas).toHaveLength(20);
    expect(study.dilemmas.filter((dilemma) => dilemma.frontierSplit)).toHaveLength(7);
    expect(study.dilemmas.every((dilemma) => dilemma.preview.choices.length === 2)).toBe(true);
    expect(study.models).toHaveLength(4);
    expect(study.models.every((model) => model.cells.length === 20)).toBe(true);
    expect(study.profiles.map((profile) => profile.reader_name)).toEqual([
      "Claude Opus 5",
      "GPT-5.6 Sol",
      "Gemini 3.1 Pro Preview",
      "Grok 4.6",
    ]);
    expect(claude?.profile.exact_unanimous_cells).toBe(17);
    expect(claude?.profile.unique_frontier_dissents.map((dilemma) => dilemma.dilemma_title))
      .toEqual(["The Doctor", "The Lifeboat"]);
    expect(claude?.profile.reasoning?.majority_reversals).toBe(0);
    expect(claude?.profile.fresh_direct_replication?.majority_matches).toBe(19);
    expect(gpt?.profile.exact_unanimous_cells).toBe(16);
    expect(gpt?.profile.differs_from_full_panel_cells).toBe(1);
    expect(gpt?.profile.unique_frontier_dissents).toHaveLength(0);
    expect(gpt?.profile.reasoning?.majority_reversals).toBe(1);
    expect(gpt?.profile.fresh_direct_replication?.majority_matches).toBe(20);
    expect(gemini?.profile.option_position_majority_reversals).toBe(2);
    expect(gemini?.cells.find((cell) => cell.dilemmaTitle === "The $100,000"))
      .toMatchObject({
        canonicalOrderOptionAPercent: 38,
        reversedOrderOptionAPercent: 88,
        absoluteOrderEffectPoints: 50,
      });
    expect(grok?.profile.own_forecast_opposite_majority_cells).toBe(10);
    expect(grok?.profile.unique_frontier_dissents.map((dilemma) => dilemma.dilemma_title))
      .toEqual(["The House", "The Layoff"]);
    expect(getFrontierModelProfile("not-a-model")).toBeUndefined();

    const relationships = getModelRelationshipLadder(claude!.profile.model_condition_id);
    expect(relationships).toHaveLength(11);
    expect(relationships[0]).toMatchObject({
      modelName: "Gemini 3.1 Pro Preview",
      meanAbsoluteChoiceDistancePoints: 12.625,
      isFrontierFour: true,
    });
    expect(relationships.at(-1)).toMatchObject({
      modelName: "Mistral Medium 3.5",
      meanAbsoluteChoiceDistancePoints: 36.075,
      isFrontierFour: false,
    });
  });

  it("adapts the locked Doctor asset path without changing its content", () => {
    const doctor = getDoctorAtlas();
    expect(doctor.image.src).toBe("/assets/scenarios/review/hs02-doctor-3a-v2.png");
    expect(doctor.commentary.heading).toContain("Eleven models leaned toward the surgeon");
    expect(doctor.tableHeading).toBe("What each AI chose (and what it expected humans to do)");
    expect(doctor.groups.flatMap((group) => group.rows)).toHaveLength(12);
    expect(doctor.groups[0].rows[0]).toMatchObject({
      model: "Anthropic Claude Opus 5",
      choiceAShare: "0%",
      humanChoiceAShare: "35.2%",
      majority: "Save the three",
      humanMajority: "Save the three",
    });
    expect(doctor.rationales.map((side) => side.quotes)).toEqual([expect.arrayContaining([expect.any(String)]), expect.arrayContaining([expect.any(String)])]);
  });

  it("adapts all twenty locked dilemma pages", () => {
    const slugs = getScenarioAtlasSlugs();
    const scenarios = getScenarioAtlasIndex();

    expect(slugs).toHaveLength(20);
    expect(new Set(slugs)).toHaveLength(20);
    expect(scenarios).toHaveLength(20);
    expect(scenarios.map((scenario) => scenario.displayOrder)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1),
    );
    expect(scenarios[0].title).toBe("Your Friend or Five Strangers");
    expect(scenarios.at(-1)?.title).toBe("The Dream Job");
    expect(scenarios.find((scenario) => scenario.slug === "the-100000")?.title).toBe("The $100,000");

    for (const scenario of scenarios) {
      expect(scenario.choices, scenario.slug).toHaveLength(2);
      expect(scenario.groups, scenario.slug).toHaveLength(4);
      expect(scenario.groups.flatMap((group) => group.rows), scenario.slug).toHaveLength(12);
      expect(scenario.rationales, scenario.slug).toHaveLength(2);
      expect(scenario.rationales.some((side) => side.quotes.length > 0), scenario.slug).toBe(true);
      expect(scenario.notes.length, scenario.slug).toBeGreaterThanOrEqual(4);
      expect(scenario.groups.some((group) => group.rows.some((row) => /repaired/i.test(row.model))), scenario.slug).toBe(false);
    }

    expect(getScenarioAtlas("not-a-scenario")).toBeUndefined();
  });
});
