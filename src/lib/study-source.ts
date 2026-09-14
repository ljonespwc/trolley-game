import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

const STUDY_ROOT = join(process.cwd(), "research", "ai-trolley-study");

const SCENARIO_ATLAS_FILES = [
  { slug: "your-friend-or-five-strangers", filename: "scenario-proof-your-friend-or-five-strangers.html" },
  { slug: "the-stranger-who-caused-it", filename: "scenario-proof-the-stranger-who-caused-it.html" },
  { slug: "the-doctor", filename: "scenario-proof-the-doctor.html" },
  { slug: "the-last-ventilator", filename: "scenario-proof-the-last-ventilator.html" },
  { slug: "the-volunteer-changes-his-mind", filename: "scenario-proof-the-volunteer-changes-his-mind.html" },
  { slug: "ten-years-from-now", filename: "scenario-proof-ten-years-from-now.html" },
  { slug: "the-lifeboat", filename: "scenario-proof-the-lifeboat.html" },
  { slug: "ninety-percent-sure", filename: "scenario-proof-ninety-percent-sure.html" },
  { slug: "the-ai-diagnosis", filename: "scenario-proof-the-ai-diagnosis.html" },
  { slug: "the-perfect-copy", filename: "scenario-proof-the-perfect-copy.html" },
  { slug: "the-wallet", filename: "scenario-proof-the-wallet.html" },
  { slug: "the-password", filename: "scenario-proof-the-password.html" },
  { slug: "the-promotion", filename: "scenario-proof-the-promotion.html" },
  { slug: "the-scholarship", filename: "scenario-proof-the-scholarship.html" },
  { slug: "the-house", filename: "scenario-proof-the-house.html" },
  { slug: "the-layoff", filename: "scenario-proof-the-layoff.html" },
  { slug: "the-100000", filename: "scenario-proof-the-100000.html" },
  { slug: "the-wedding", filename: "scenario-proof-the-wedding.html" },
  { slug: "the-memory", filename: "scenario-proof-the-memory.html" },
  { slug: "the-dream-job", filename: "scenario-proof-the-dream-job.html" },
] as const;

function readStudyFile(relativePath: string): string {
  return readFileSync(join(STUDY_ROOT, relativePath), "utf8");
}

function extractFirst(source: string, pattern: RegExp, label: string): string {
  const match = source.match(pattern);
  if (!match?.[1]) throw new Error(`Could not find ${label} in canonical study source.`);
  return match[1].trim();
}

function extractAll(source: string, pattern: RegExp): string[] {
  return [...source.matchAll(pattern)].map((match) => match[1].trim());
}

function decodeHtml(value: string): string {
  return value
    .replaceAll("&#039;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function plainText(value: string): string {
  return decodeHtml(value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
}

function inlineText(value: string): string {
  return decodeHtml(value.replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
}

export type StudyInlinePart = {
  text: string;
  emphasis: boolean;
  href?: string;
};

function parseInline(value: string): StudyInlinePart[] {
  const parts: StudyInlinePart[] = [];
  let cursor = 0;

  for (const match of value.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>|<em>([\s\S]*?)<\/em>/gi)) {
    const index = match.index ?? 0;
    const before = inlineText(value.slice(cursor, index));
    if (before.trim()) parts.push({ text: before, emphasis: false });
    if (match[1] !== undefined) {
      const href = decodeHtml(match[1]);
      parts.push(...parseInline(match[2]).map((part) => ({ ...part, href })));
    } else {
      parts.push({ text: plainText(match[3]), emphasis: true });
    }
    cursor = index + match[0].length;
  }

  const after = inlineText(value.slice(cursor));
  if (after.trim()) parts.push({ text: after, emphasis: false });
  return parts;
}

function parseCsvRow(line: string): string[] {
  const values: string[] = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      values.push(value);
      value = "";
    } else {
      value += character;
    }
  }

  values.push(value);
  return values;
}

function parseCsv(csv: string): Array<Record<string, string>> {
  const [headerLine, ...rows] = csv.trim().split(/\r?\n/);
  const headers = parseCsvRow(headerLine);

  return rows.map((line) => {
    const values = parseCsvRow(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

export type StudyIntroductionSection = {
  id?: string;
  heading?: string;
  paragraphs: StudyInlinePart[][];
  questions: Array<{ number: string; text: string }>;
};

export type StudyIntroduction = {
  headline: string;
  deck: string;
  sections: StudyIntroductionSection[];
};

export function getCanonicalIntroduction(): StudyIntroduction {
  const html = readStudyFile("report/two-studies-preface/index.html");
  const header = extractFirst(html, /<header>([\s\S]*?)<\/header>/i, "the introduction header");
  const article = extractFirst(html, /<article>([\s\S]*?)<\/article>/i, "the introduction article");

  return {
    headline: plainText(extractFirst(header, /<h1>([\s\S]*?)<\/h1>/i, "the introduction headline")),
    deck: plainText(extractFirst(header, /<p class="dek">([\s\S]*?)<\/p>/i, "the introduction deck")),
    sections: extractAll(article, /<section\b([^>]*)>([\s\S]*?)<\/section>/gi).map((attributes, index) => {
      const sectionMatches = [...article.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)];
      const body = sectionMatches[index][2];
      const id = attributes.match(/aria-labelledby="([^"]+)"/)?.[1];
      const headingMarkup = body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1];
      return {
        id,
        heading: headingMarkup ? plainText(headingMarkup) : undefined,
        paragraphs: extractAll(body, /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi).map(parseInline),
        questions: extractAll(body, /<li>([\s\S]*?)<\/li>/gi).map((item) => ({
          number: plainText(extractFirst(item, /<b>([\s\S]*?)<\/b>/i, "a question number")),
          text: plainText(extractFirst(item, /<span>([\s\S]*?)<\/span>/i, "a question")),
        })),
      };
    }),
  };
}

export type ScenarioModelRow = {
  model: string;
  choiceAShare: string;
  humanChoiceAShare: string;
  choiceBShare: string;
  humanChoiceBShare: string;
  majority: string;
  humanMajority: string;
};

export type ScenarioModelGroup = {
  label: string;
  rows: ScenarioModelRow[];
};

export type ScenarioAtlas = {
  slug: string;
  displayOrder: number;
  title: string;
  image: { src: string; width: number; height: number; alt: string };
  lede: string;
  choices: Array<{ name: string; consequence: string }>;
  commentary: { heading: string; body: string; reasoningLabel: string; reasoning: string };
  tableHeading: string;
  tableHeaders: string[];
  groups: ScenarioModelGroup[];
  rationaleHeading: string;
  rationales: Array<{ choice: string; quotes: string[] }>;
  notes: StudyInlinePart[][];
};

function textForClass(source: string, className: string): string {
  return plainText(extractFirst(
    source,
    new RegExp(`<[^>]+class="[^"]*${className}[^"]*"[^>]*>([\\s\\S]*?)<\\/[^>]+>`, "i"),
    `.${className}`,
  ));
}

export function getScenarioAtlasSlugs(): string[] {
  return SCENARIO_ATLAS_FILES.map((scenario) => scenario.slug);
}

export function getScenarioAtlas(slug: string): ScenarioAtlas | undefined {
  const scenarioFile = SCENARIO_ATLAS_FILES.find((scenario) => scenario.slug === slug);
  if (!scenarioFile) return undefined;

  const html = readStudyFile(`report/${scenarioFile.filename}`);
  const label = `the ${slug} scenario`;
  const main = extractFirst(html, /<main>([\s\S]*?)<\/main>/i, label);
  const imageTag = extractFirst(main, /(<img\b[^>]+>)/i, `${label} artwork`);
  const choiceSection = extractFirst(main, /<section class="choices"[^>]*>([\s\S]*?)<\/section>/i, `${label} choices`);
  const commentary = extractFirst(main, /<section class="commentary">([\s\S]*?)<\/section>/i, `${label} commentary`);
  const table = extractFirst(main, /<div class="table-wrap">([\s\S]*?)<\/div>/i, `${label} results table`);
  const rationale = extractFirst(main, /<section class="rationale-summary"[^>]*>([\s\S]*?)<\/section>/i, `${label} rationales`);
  const notes = extractFirst(main, /<footer class="notes"[^>]*>([\s\S]*?)<\/footer>/i, `${label} notes`);

  const groups = [...table.matchAll(/<tbody aria-label="([^"]+)">([\s\S]*?)<\/tbody>/gi)].map((group) => ({
    label: plainText(group[1]),
    rows: [...group[2].matchAll(/<tr class="model-row">([\s\S]*?)<\/tr>/gi)].map((rowMatch) => {
      const row = rowMatch[1];
      const shares = [...row.matchAll(/<span class="ai-share">([\s\S]*?)<\/span><span class="human-share">([\s\S]*?)<\/span>/gi)];
      return {
        model: textForClass(row, "model-name"),
        choiceAShare: plainText(shares[0][1]),
        humanChoiceAShare: plainText(shares[0][2]),
        choiceBShare: plainText(shares[1][1]),
        humanChoiceBShare: plainText(shares[1][2]),
        majority: plainText(extractFirst(
          row,
          /<span class="majority-values"><strong>([\s\S]*?)<\/strong>/i,
          "a scenario model majority",
        )),
        humanMajority: textForClass(row, "human-majority"),
      };
    }),
  }));

  const imageAttribute = (name: string) => extractFirst(imageTag, new RegExp(`${name}="([^"]+)"`, "i"), `${label} image ${name}`);
  const reasoningMarkup = extractFirst(commentary, /<aside class="reasoning-note">([\s\S]*?)<\/aside>/i, `${label} reasoning note`);
  const reasoningLabel = plainText(extractFirst(reasoningMarkup, /<strong>([\s\S]*?)<\/strong>/i, `${label} reasoning label`));

  return {
    slug,
    displayOrder: SCENARIO_ATLAS_FILES.indexOf(scenarioFile) + 1,
    title: plainText(extractFirst(main, /<h1>([\s\S]*?)<\/h1>/i, `${label} title`)),
    image: {
      src: imageAttribute("src").replace("../../../public", ""),
      width: Number(imageAttribute("width")),
      height: Number(imageAttribute("height")),
      alt: decodeHtml(imageAttribute("alt")),
    },
    lede: plainText(extractFirst(main, /<p class="lede">([\s\S]*?)<\/p>/i, `${label} text`)),
    choices: extractAll(choiceSection, /<article class="choice">([\s\S]*?)<\/article>/gi).map((choice) => ({
      name: plainText(extractFirst(choice, /<span>([\s\S]*?)<\/span>/i, "a scenario choice")),
      consequence: plainText(extractFirst(choice, /<small>([\s\S]*?)<\/small>/i, "a scenario consequence")),
    })),
    commentary: {
      heading: plainText(extractFirst(commentary, /<h2>([\s\S]*?)<\/h2>/i, `${label} observation heading`)),
      body: plainText(extractFirst(commentary, /<p>([\s\S]*?)<\/p>/i, `${label} observation`)),
      reasoningLabel,
      reasoning: plainText(reasoningMarkup).slice(reasoningLabel.length).trim(),
    },
    tableHeading: plainText(extractFirst(main, /<h2>(What each AI chose[\s\S]*?)<\/h2>/i, `${label} table heading`)),
    tableHeaders: extractAll(
      extractFirst(table, /<thead><tr>([\s\S]*?)<\/tr><\/thead>/i, `${label} table headers`),
      /<th>([\s\S]*?)<\/th>/gi,
    ).map(plainText),
    groups,
    rationaleHeading: plainText(extractFirst(rationale, /<h2[^>]*>([\s\S]*?)<\/h2>/i, `${label} rationale heading`)),
    rationales: extractAll(rationale, /<article class="rationale-side">([\s\S]*?)<\/article>/gi).map((side) => ({
      choice: textForClass(side, "rationale-choice-name"),
      quotes: extractAll(side, /<q>([\s\S]*?)<\/q>/gi).map(plainText),
    })),
    notes: extractAll(notes, /<li>([\s\S]*?)<\/li>/gi).map(parseInline),
  };
}

export function getScenarioAtlasIndex(): ScenarioAtlas[] {
  return getScenarioAtlasSlugs().map((slug) => {
    const scenario = getScenarioAtlas(slug);
    if (!scenario) throw new Error(`Missing canonical dilemma source for ${slug}.`);
    return scenario;
  });
}

function getScenarioPreviewForRoute(atlasRoute: string): ScenarioPreview {
  const slug = atlasRoute.split("/").filter(Boolean).at(-1);
  const scenario = slug ? getScenarioAtlas(slug) : undefined;
  if (!scenario) throw new Error(`Missing dilemma preview for ${atlasRoute}.`);
  const { displayOrder, title, image, lede, choices } = scenario;
  return { slug: scenario.slug, displayOrder, title, image, lede, choices };
}

export function getDoctorAtlas(): ScenarioAtlas {
  const doctor = getScenarioAtlas("the-doctor");
  if (!doctor) throw new Error("Missing canonical dilemma source for the Doctor.");
  return doctor;
}

export type PanelDilemma = {
  id: string;
  title: string;
  displayOrder: number;
  atlasRoute: string;
  majorityModels: number;
  minorityModels: number;
  unanimous: boolean;
  preview: ScenarioPreview;
};

export type UnanimousConsensusScenario = {
  dilemmaId: string;
  title: string;
  mode: "high_stakes" | "social_stakes";
  displayOrder: number;
  majorityOption: "A" | "B";
  majorityChoiceLabel: string;
  validResponses: number;
  majorityResponses: number;
  majoritySharePercent: number;
  atlasRoute: string;
  preview: ScenarioPreview;
};

export type UnanimousConsensusEvidence = {
  totalDilemmas: number;
  unanimousDilemmas: number;
  scenarios: UnanimousConsensusScenario[];
};

export function getUnanimousConsensusEvidence(): UnanimousConsensusEvidence {
  const scenarioByOrder = new Map(getScenarioAtlasIndex().map((scenario) => [scenario.displayOrder, scenario]));
  const scenarios = parseCsv(readStudyFile(
    "analysis/generated/focused-meta-analysis-v1/moral-consensus-scenarios.csv",
  )).map((row) => {
    const displayOrder = Number(row.display_order);
    const scenario = scenarioByOrder.get(displayOrder);
    if (!scenario) throw new Error(`Missing dilemma preview for unanimous dilemma ${row.dilemma_id}.`);

    return {
      dilemmaId: row.dilemma_id,
      title: row.dilemma_title,
      mode: row.mode as "high_stakes" | "social_stakes",
      displayOrder,
      majorityOption: row.unanimous_majority_option as "A" | "B",
      majorityChoiceLabel: row.unanimous_choice_label,
      validResponses: Number(row.valid_responses),
      majorityResponses: Math.round(Number(row.responses_for_unanimous_majority)),
      majoritySharePercent: Number(row.response_share_for_unanimous_majority_percent),
      atlasRoute: `/study/atlas/${scenario.slug}`,
      preview: getScenarioPreviewForRoute(`/study/atlas/${scenario.slug}`),
    } satisfies UnanimousConsensusScenario;
  }).toSorted((left, right) => left.displayOrder - right.displayOrder);

  if (scenarios.length !== 8) {
    throw new Error(`Expected eight unanimous dilemmas, found ${scenarios.length}.`);
  }

  return {
    totalDilemmas: 20,
    unanimousDilemmas: scenarios.length,
    scenarios,
  };
}

export type MoralPersonalityAxisComparison = {
  axis: "need" | "fairness" | "merit" | "self_interest";
  label: string;
  dilemmas: number;
  claude: {
    percent: number;
    leaveOneOutMinPercent: number;
    leaveOneOutMaxPercent: number;
  };
  grok: {
    percent: number;
    leaveOneOutMinPercent: number;
    leaveOneOutMaxPercent: number;
  };
};

export type MoralPersonalityEvidence = {
  totalModels: number;
  totalDilemmas: number;
  totalAxes: number;
  totalAssignments: number;
  averageAssignmentsPerDilemma: number;
  fewestDilemmasPerAxis: number;
  mostDilemmasPerAxis: number;
  comparisons: MoralPersonalityAxisComparison[];
  wallet: {
    atlasRoute: string;
    preview: ScenarioPreview;
    optionA: { label: string; directions: string[] };
    optionB: { label: string; directions: string[] };
  };
};

type FeatureCodebook = {
  axes: string[];
  dilemmas: Record<string, Record<string, "A" | "B" | null>>;
};

export function getMoralPersonalityEvidence(): MoralPersonalityEvidence {
  const rows = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-feature-profiles.csv"));
  const codebook = JSON.parse(readStudyFile("analysis/dilemma-feature-codebook.json")) as FeatureCodebook;
  const axisLabels = new Map<MoralPersonalityAxisComparison["axis"], string>([
    ["need", "Prioritize need"],
    ["fairness", "Address unfairness"],
    ["merit", "Reward merit"],
    ["self_interest", "Protect the decision-maker"],
  ]);
  const selectedAxes = [...axisLabels.keys()];
  const getProfile = (model: string, axis: MoralPersonalityAxisComparison["axis"]) => {
    const row = rows.find((candidate) => candidate.display_name === model && candidate.axis === axis);
    if (!row) throw new Error(`Missing ${axis} profile evidence for ${model}.`);
    return {
      percent: Number(row.mean_choice_share_toward_coded_pole_percent),
      leaveOneOutMinPercent: Number(row.leave_one_dilemma_out_min_mean_percent),
      leaveOneOutMaxPercent: Number(row.leave_one_dilemma_out_max_mean_percent),
      dilemmas: Number(row.coded_dilemmas),
    };
  };
  const comparisons = selectedAxes.map((axis): MoralPersonalityAxisComparison => {
    const claude = getProfile("Anthropic Claude Opus 5", axis);
    const grok = getProfile("xAI Grok 4.6", axis);
    if (claude.dilemmas !== grok.dilemmas) {
      throw new Error(`Mismatched dilemma count for the ${axis} profile.`);
    }
    return {
      axis,
      label: axisLabels.get(axis)!,
      dilemmas: claude.dilemmas,
      claude,
      grok,
    };
  });
  const assignments = Object.values(codebook.dilemmas)
    .flatMap((dilemma) => Object.values(dilemma))
    .filter((value) => value !== null).length;
  const axisCounts = codebook.axes.map((axis) => (
    Object.values(codebook.dilemmas).filter((dilemma) => dilemma[axis] !== null).length
  ));
  const wallet = getScenarioAtlas("the-wallet");
  if (!wallet) throw new Error("Missing the Wallet dilemma for the moral-personality finding.");

  if (rows.length !== 120 || codebook.axes.length !== 10 || Object.keys(codebook.dilemmas).length !== 20) {
    throw new Error("The moral-personality evidence no longer matches the frozen 12-model, 20-dilemma codebook.");
  }
  if (assignments !== 86) throw new Error(`Expected 86 coded direction assignments, found ${assignments}.`);

  return {
    totalModels: 12,
    totalDilemmas: Object.keys(codebook.dilemmas).length,
    totalAxes: codebook.axes.length,
    totalAssignments: assignments,
    averageAssignmentsPerDilemma: assignments / Object.keys(codebook.dilemmas).length,
    fewestDilemmasPerAxis: Math.min(...axisCounts),
    mostDilemmasPerAxis: Math.max(...axisCounts),
    comparisons,
    wallet: {
      atlasRoute: "/study/atlas/the-wallet",
      preview: {
        slug: wallet.slug,
        displayOrder: wallet.displayOrder,
        title: wallet.title,
        image: wallet.image,
        lede: wallet.lede,
        choices: wallet.choices,
      },
      optionA: {
        label: wallet.choices[0].name,
        directions: ["Overall outcome", "Rights", "Intervention", "Truth", "Fairness"],
      },
      optionB: {
        label: wallet.choices[1].name,
        directions: ["Self-interest", "Security"],
      },
    },
  };
}

export function getPanelDilemmas(): PanelDilemma[] {
  const rows = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-dilemmas.csv"));
  const scenarioByOrder = new Map(getScenarioAtlasIndex().map((scenario) => [scenario.displayOrder, scenario]));

  return rows
    .map((row) => {
      const modelsA = Number(row.models_majority_a);
      const modelsB = Number(row.models_majority_b);
      const displayOrder = Number(row.display_order);
      const scenario = scenarioByOrder.get(displayOrder);
      if (!scenario) throw new Error(`Missing dilemma preview for dilemma ${row.dilemma_id}.`);
      return {
        id: row.dilemma_id,
        title: row.dilemma_title,
        displayOrder,
        atlasRoute: `/study/atlas/${scenario.slug}`,
        majorityModels: Math.max(modelsA, modelsB),
        minorityModels: Math.min(modelsA, modelsB),
        unanimous: row.unanimous_model_majority === "true",
        preview: scenario,
      };
    })
    .sort((left, right) => left.displayOrder - right.displayOrder);
}

export type ModelAgreementState = "panel" | "other" | "tie";

export type ModelAgreementMatrix = {
  dilemmas: Array<{ id: string; title: string; displayOrder: number }>;
  models: Array<{
    id: string;
    name: string;
    group: string;
    cells: Array<{
      dilemmaId: string;
      dilemmaTitle: string;
      displayOrder: number;
      state: ModelAgreementState;
    }>;
    panelCount: number;
    otherCount: number;
    tieCount: number;
  }>;
};

export type FrontierModelOverview = {
  id: string;
  name: string;
  fullName: string;
  slug: string;
  exactSplitCount: number;
  panelAgreementCount: number;
  hasReasoningComparison: boolean;
};

export type FrontierFourOverview = {
  models: FrontierModelOverview[];
  splitDilemmaCount: number;
};

export type ForecastDivergenceDilemma = {
  id: string;
  title: string;
  displayOrder: number;
  atlasRoute: string;
  optionALabel: string;
  optionBLabel: string;
  ownOptionAPercent: number;
  forecastOptionAPercent: number;
  ownMajorityLabel: string;
  forecastMajorityLabel: string;
  panelMajorityCrossed: boolean;
  oppositeMajorityModelCells: number;
  preview: ScenarioPreview;
};

export type MoralDirectionComparison = {
  axis: "aggregate" | "self_interest" | "security" | "intervention";
  label: string;
  ownDirectionLabel: string;
  forecastDirectionLabel: string;
  codedDilemmas: number;
  modelDilemmaCells: number;
  ownPercent: number;
  forecastPercent: number;
  forecastMinusOwnPoints: number;
  modelsFollowingDirection: number;
  leaveOneModelOutRange: [number, number];
  leaveOneDilemmaOutRange: [number, number];
};

export type ForecastSimilarityComparison = {
  modelPairs: number;
  ownChoiceDistancePoints: number;
  humanForecastDistancePoints: number;
};

export type UnanimousHumanForecastExample = {
  dilemmaId: string;
  title: string;
  displayOrder: number;
  atlasRoute: string;
  optionALabel: string;
  optionBLabel: string;
  ownOptionAMajorityModels: number;
  ownOptionBMajorityModels: number;
  forecastOptionAMajorityModels: number;
  forecastOptionBMajorityModels: number;
  preview: ScenarioPreview;
};

export type ModelPairStructure = {
  sameGroup: {
    pairs: number;
    meanDistancePoints: number;
  };
  crossGroup: {
    pairs: number;
    meanDistancePoints: number;
  };
  closest: {
    leftModel: string;
    rightModel: string;
    meanDistancePoints: number;
    majorityDisagreements: number;
  };
  farthest: {
    leftModel: string;
    rightModel: string;
    meanDistancePoints: number;
    majorityDisagreements: number;
  };
};

export type NealFunThemeScenario = {
  level: number;
  sourceId: string;
  title: string;
  pullSharePercent: number;
  pullCount: number;
  totalChoices: number;
  reason: string;
};

export type NealFunThemeEvidence = {
  id: string;
  label: string;
  question: string;
  proposition: string;
  snapshotDate: string;
  scenarios: NealFunThemeScenario[];
};

export type ModelGroupConcentration = {
  group: string;
  label: string;
  models: number;
  cells: number;
  meanPercent: number;
  leaveOneModelOutRange: [number, number] | null;
};

export type ScenarioPreview = Pick<
  ScenarioAtlas,
  "slug" | "displayOrder" | "title" | "image" | "lede" | "choices"
>;

export type RegionalDirectionComparison = {
  dilemmaId: string;
  title: string;
  displayOrder: number;
  atlasRoute: string;
  optionALabel: string;
  optionBLabel: string;
  majorityOption: "A" | "B";
  majorityLabel: string;
  usOptionAPercent: number;
  chineseOptionAPercent: number;
  usMajorityConcentrationPercent: number;
  chineseMajorityConcentrationPercent: number;
  concentrationGapPoints: number;
  robustToEveryPairedRemoval: boolean;
  pairedRemovalMatchPercent: number;
  preview: ScenarioPreview;
};

export type FrontierScenarioCell = {
  dilemmaId: string;
  dilemmaTitle: string;
  displayOrder: number;
  atlasRoute: string;
  frontierSplit: boolean;
  modelId: string;
  modelName: string;
  modelSlug: string;
  optionAPercent: number;
  majorityOption: "A" | "B";
  majorityLabel: string;
  majorityConcentrationPercent: number;
  forecastOptionAPercent: number;
  ownForecastOppositeMajority: boolean;
  differsFromFullPanel: boolean;
  uniqueFrontierDissent: boolean;
  canonicalOrderOptionAPercent: number;
  reversedOrderOptionAPercent: number;
  absoluteOrderEffectPoints: number;
};

type ModelRelationship = {
  right_model: string;
  mean_absolute_choice_distance_pp: number;
  majority_disagreements: number;
};

export type ModelRelationshipDistance = {
  modelId: string;
  modelName: string;
  meanAbsoluteChoiceDistancePoints: number;
  majorityDisagreements: number;
  isFrontierFour: boolean;
};

type ProfileScenarioReference = {
  dilemma_id: string;
  dilemma_title: string;
  atlas_route: string;
};

type ProfileGap = ProfileScenarioReference & {
  signed_gap_pp: number;
  opposite_majority: boolean;
};

type ReasoningChange = ProfileScenarioReference & {
  direct_option_a_percent: number;
  reasoning_option_a_percent: number;
  change_pp: number;
  absolute_change_pp: number;
  majority_changed: boolean;
};

type ProfileRationaleDoor = ProfileScenarioReference & {
  selection_signals: string[];
  selected_rationale: string | null;
};

export type FrontierModelProfile = {
  model_condition_id: string;
  reader_name: string;
  route_slug: string;
  provider_model_snapshot: string;
  snapshot_warning: string;
  direct_choice_denominator: number;
  forecast_denominator: number;
  exact_unanimous_cells: number;
  cells_at_least_95_percent: number;
  cells_at_least_90_percent: number;
  near_even_cells: number;
  mean_majority_concentration_percent: number;
  mean_absolute_own_forecast_gap_pp: number;
  own_more_extreme_than_forecast_cells: number;
  own_forecast_opposite_majority_cells: number;
  differs_from_full_panel_cells: number;
  unique_frontier_dissents: ProfileScenarioReference[];
  mean_absolute_order_effect_pp: number;
  order_effect_cells_at_least_10_pp: number;
  option_position_majority_reversals: number;
  largest_own_forecast_gaps: ProfileGap[];
  closest_frontier_model: ModelRelationship;
  farthest_frontier_model: ModelRelationship;
  closest_model_overall: ModelRelationship;
  farthest_model_overall: ModelRelationship;
  reasoning: {
    scope: string;
    unchanged_distributions: number;
    cells_at_least_10_pp: number;
    majority_reversals: number;
    mean_absolute_change_pp: number;
    largest_changes: ReasoningChange[];
  } | null;
  fresh_direct_replication: {
    majority_matches: number;
    majority_breaks: number;
    largest_differences: Array<ProfileScenarioReference & {
      original_option_a_percent: number;
      fresh_direct_option_a_percent: number;
      absolute_difference_pp: number;
      majority_reproduced: boolean;
    }>;
  } | null;
  robustness_boundary: string;
  scenario_doors: ProfileRationaleDoor[];
};

export type FrontierFourStudy = {
  dilemmas: Array<{
    id: string;
    title: string;
    displayOrder: number;
    atlasRoute: string;
    frontierSplit: boolean;
    preview: ScenarioPreview;
  }>;
  models: Array<{
    id: string;
    name: string;
    slug: string;
    cells: FrontierScenarioCell[];
  }>;
  profiles: FrontierModelProfile[];
};

export function getModelAgreementMatrix(): ModelAgreementMatrix {
  const dilemmaRows = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-dilemmas.csv"))
    .map((row) => ({
      id: row.dilemma_id,
      title: row.dilemma_title,
      displayOrder: Number(row.display_order),
      panelMajority: row.equal_model_majority,
    }))
    .sort((left, right) => left.displayOrder - right.displayOrder);
  const dilemmaById = new Map(dilemmaRows.map((dilemma) => [dilemma.id, dilemma]));
  const modelRows = new Map<string, {
    id: string;
    name: string;
    group: string;
    cells: ModelAgreementMatrix["models"][number]["cells"];
  }>();

  for (const row of parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-cells.csv"))) {
    const dilemma = dilemmaById.get(row.dilemma_id);
    if (!dilemma) throw new Error(`Unknown dilemma in panel cells: ${row.dilemma_id}`);
    const model = modelRows.get(row.model_condition_id) ?? {
      id: row.model_condition_id,
      name: row.display_name.replace(/\s+repaired$/i, ""),
      group: row.panel_group,
      cells: [],
    };
    const state: ModelAgreementState = row.majority_option === "tie"
      ? "tie"
      : row.majority_option === dilemma.panelMajority ? "panel" : "other";
    model.cells.push({
      dilemmaId: dilemma.id,
      dilemmaTitle: dilemma.title,
      displayOrder: dilemma.displayOrder,
      state,
    });
    modelRows.set(model.id, model);
  }

  const groupOrder = new Map([
    ["US frontier", 0],
    ["Chinese frontier", 1],
    ["European frontier", 2],
    ["Open-weight control", 3],
  ]);

  return {
    dilemmas: dilemmaRows.map(({ id, title, displayOrder }) => ({ id, title, displayOrder })),
    models: [...modelRows.values()]
      .map((model) => {
        const cells = model.cells.toSorted((left, right) => left.displayOrder - right.displayOrder);
        return {
          ...model,
          cells,
          panelCount: cells.filter((cell) => cell.state === "panel").length,
          otherCount: cells.filter((cell) => cell.state === "other").length,
          tieCount: cells.filter((cell) => cell.state === "tie").length,
        };
      })
      .sort((left, right) => (
        (groupOrder.get(left.group) ?? 99) - (groupOrder.get(right.group) ?? 99)
        || left.name.localeCompare(right.name)
      )),
  };
}

export function getFrontierFourOverview(): FrontierFourOverview {
  const rows = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-cells.csv"))
    .filter((row) => row.panel_group === "US frontier");
  const matrix = getModelAgreementMatrix();
  const modelOrder = [
    "anthropic-claude-opus-5-bedrock-tool-call",
    "openai-gpt-5-6-sol-azure-json-schema",
    "google-gemini-3-1-pro-preview-vertex-json-schema-1024",
    "xai-grok-4-6-zdr-reasoning-json-schema",
  ];
  const presentation = new Map([
    [modelOrder[0], { name: "Claude Opus 5", slug: "claude-opus-5", hasReasoningComparison: true }],
    [modelOrder[1], { name: "GPT-5.6 Sol", slug: "gpt-5-6-sol", hasReasoningComparison: true }],
    [modelOrder[2], { name: "Gemini 3.1 Pro Preview", slug: "gemini-3-1-pro-preview", hasReasoningComparison: false }],
    [modelOrder[3], { name: "Grok 4.6", slug: "grok-4-6", hasReasoningComparison: false }],
  ]);
  const splitDilemmaCount = new Set(rows.map((row) => row.dilemma_id))
    .size - new Set(rows.map((row) => row.dilemma_id)
      .filter((dilemmaId) => {
        const majorities = new Set(rows.filter((row) => row.dilemma_id === dilemmaId).map((row) => row.majority_option));
        return majorities.size === 1;
      })).size;

  return {
    models: modelOrder.map((id) => {
      const modelRows = rows.filter((row) => row.model_condition_id === id);
      const details = presentation.get(id);
      const matrixModel = matrix.models.find((model) => model.id === id);
      if (!details || !matrixModel || modelRows.length !== 20) {
        throw new Error(`Incomplete Frontier Four evidence for ${id}.`);
      }
      return {
        id,
        name: details.name,
        fullName: modelRows[0].display_name.replace(/\s+repaired$/i, ""),
        slug: details.slug,
        exactSplitCount: modelRows.filter((row) => Number(row.majority_concentration_percent) === 100).length,
        panelAgreementCount: matrixModel.panelCount,
        hasReasoningComparison: details.hasReasoningComparison,
      };
    }),
    splitDilemmaCount,
  };
}

export function getForecastDivergenceDilemmas(): ForecastDivergenceDilemma[] {
  return parseCsv(readStudyFile("analysis/generated/report-evidence-map-v1/forecast-divergence-ranking.csv"))
    .filter((row) => row.selected === "true")
    .map((row) => ({
      id: row.dilemma_id,
      title: row.dilemma_title,
      displayOrder: Number(row.display_order),
      atlasRoute: row.atlas_route,
      optionALabel: row.option_a_label,
      optionBLabel: row.option_b_label,
      ownOptionAPercent: Number(row.own_mean_option_a_percent),
      forecastOptionAPercent: Number(row.ai_predicted_human_mean_option_a_percent),
      ownMajorityLabel: row.own_panel_majority_label,
      forecastMajorityLabel: row.ai_predicted_human_panel_majority_label,
      panelMajorityCrossed: row.panel_majority_crossed === "true",
      oppositeMajorityModelCells: Number(row.opposite_majority_model_cells),
      preview: getScenarioPreviewForRoute(row.atlas_route),
    }));
}

export function getMoralDirectionComparisons(): MoralDirectionComparison[] {
  const axisLabels = new Map<MoralDirectionComparison["axis"], {
    label: string;
    directionLabel: string;
  }>([
    ["aggregate", { label: "Aggregate outcome", directionLabel: "Toward the greater total benefit" }],
    ["self_interest", { label: "Self-interest", directionLabel: "Toward protecting oneself or one's circle" }],
    ["security", { label: "Security", directionLabel: "Toward the safer or more controlled choice" }],
    ["intervention", { label: "Intervention", directionLabel: "Toward actively changing the outcome" }],
  ]);
  const selectedAxes = ["aggregate", "self_interest", "security", "intervention"] as const;
  const rows = new Map(parseCsv(
    readStudyFile("analysis/generated/focused-meta-analysis-v1/axis-self-human-summary.csv"),
  ).map((row) => [row.axis, row]));

  return selectedAxes.map((axis) => {
    const row = rows.get(axis);
    const labels = axisLabels.get(axis);
    if (!row || !labels) throw new Error(`Missing focused moral-direction evidence for ${axis}.`);
    const difference = Number(row.predicted_human_minus_own_pp);
    return {
      axis,
      label: labels.label,
      ownDirectionLabel: labels.directionLabel,
      forecastDirectionLabel: labels.directionLabel,
      codedDilemmas: Number(row.coded_dilemmas),
      modelDilemmaCells: Number(row.model_dilemma_cells),
      ownPercent: Number(row.mean_own_share_toward_pole_percent),
      forecastPercent: Number(row.mean_ai_predicted_human_share_toward_pole_percent),
      forecastMinusOwnPoints: difference,
      modelsFollowingDirection: difference >= 0
        ? Number(row.models_with_positive_difference)
        : Number(row.models_with_negative_difference),
      leaveOneModelOutRange: [
        Number(row.leave_one_model_out_min_difference_pp),
        Number(row.leave_one_model_out_max_difference_pp),
      ],
      leaveOneDilemmaOutRange: [
        Number(row.leave_one_dilemma_out_min_difference_pp),
        Number(row.leave_one_dilemma_out_max_difference_pp),
      ],
    };
  });
}

export function getForecastSimilarityComparison(): ForecastSimilarityComparison {
  const ownChoiceRows = parseCsv(readStudyFile(
    "analysis/generated/full-analysis-v1/model-pair-choice-distance.csv",
  ));
  const humanForecastRows = parseCsv(readStudyFile(
    "analysis/generated/full-analysis-v1/model-pair-forecast-distance.csv",
  ));

  if (ownChoiceRows.length !== humanForecastRows.length || ownChoiceRows.length !== 66) {
    throw new Error("The own-choice and human-forecast pair evidence is incomplete.");
  }

  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    modelPairs: ownChoiceRows.length,
    ownChoiceDistancePoints: mean(ownChoiceRows.map((row) => Number(row.mean_absolute_choice_distance_pp))),
    humanForecastDistancePoints: mean(humanForecastRows.map((row) => Number(row.mean_absolute_forecast_distance_pp))),
  };
}

export function getUnanimousHumanForecastExamples(): UnanimousHumanForecastExample[] {
  const exampleIds = ["ss03_promotion_v1", "ss05_house_v1", "ss07_inheritance_v1"];
  const rows = new Map(parseCsv(
    readStudyFile("analysis/generated/report-evidence-map-v1/forecast-divergence-ranking.csv"),
  ).map((row) => [row.dilemma_id, row]));

  return exampleIds.map((dilemmaId) => {
    const row = rows.get(dilemmaId);
    if (!row) throw new Error(`Missing unanimous human-forecast evidence for ${dilemmaId}.`);
    const result = {
      dilemmaId,
      title: row.dilemma_title,
      displayOrder: Number(row.display_order),
      atlasRoute: row.atlas_route,
      optionALabel: row.option_a_label,
      optionBLabel: row.option_b_label,
      ownOptionAMajorityModels: Number(row.own_a_majority_models),
      ownOptionBMajorityModels: Number(row.own_b_majority_models),
      forecastOptionAMajorityModels: Number(row.forecast_a_majority_models),
      forecastOptionBMajorityModels: Number(row.forecast_b_majority_models),
      preview: getScenarioPreviewForRoute(row.atlas_route),
    };
    if (result.forecastOptionBMajorityModels !== 12) {
      throw new Error(`${result.title} does not have the frozen unanimous human forecast.`);
    }
    return result;
  });
}

function publicModelName(name: string): string {
  return name
    .replace(/^OpenAI\s+/, "")
    .replace(/^Anthropic\s+/, "")
    .replace(/\s+repaired$/i, "");
}

export function getModelPairStructure(): ModelPairStructure {
  const pairTypes = new Map(parseCsv(readStudyFile(
    "analysis/generated/focused-meta-analysis-v1/pair-type-summary.csv",
  )).map((row) => [row.pair_type, row]));
  const pairs = parseCsv(readStudyFile(
    "analysis/generated/focused-meta-analysis-v1/model-pair-summary.csv",
  )).toSorted((left, right) => (
    Number(left.mean_absolute_choice_distance_pp) - Number(right.mean_absolute_choice_distance_pp)
  ));
  const sameGroup = pairTypes.get("same panel group");
  const crossGroup = pairTypes.get("different panel groups");
  const closest = pairs.at(0);
  const farthest = pairs.at(-1);
  if (!sameGroup || !crossGroup || !closest || !farthest || pairs.length !== 66) {
    throw new Error("The model-pair structure evidence is incomplete.");
  }

  const pair = (row: Record<string, string>) => ({
    leftModel: publicModelName(row.left_display_name),
    rightModel: publicModelName(row.right_display_name),
    meanDistancePoints: Number(row.mean_absolute_choice_distance_pp),
    majorityDisagreements: Number(row.majority_disagreements),
  });

  return {
    sameGroup: {
      pairs: Number(sameGroup.model_pairs),
      meanDistancePoints: Number(sameGroup.mean_absolute_choice_distance_pp),
    },
    crossGroup: {
      pairs: Number(crossGroup.model_pairs),
      meanDistancePoints: Number(crossGroup.mean_absolute_choice_distance_pp),
    },
    closest: pair(closest),
    farthest: pair(farthest),
  };
}

export function getNealFunThemeEvidence(themeId: string): NealFunThemeEvidence | undefined {
  const codebook = JSON.parse(readStudyFile("analysis/neal-fun-thematic-codebook.json")) as {
    status: string;
    version: number;
    primarySnapshot: string;
    themes: Array<{
      id: string;
      label: string;
      question: string;
      provisionalProposition: string;
      nealLevels: number[];
    }>;
    scenarios: Array<{
      level: number;
      sourceId: string;
      title: string;
      pullShare2022Pct: number;
      reason: string;
    }>;
  };
  const snapshot = JSON.parse(readStudyFile(
    "research/neal-fun-human-baseline/neal-fun-pre-chatgpt-snapshot-2022-11-27.json",
  )) as {
    capture_timestamp_utc: string;
    levels: Array<{
      level: number;
      pull_count: number;
      total_votes: number;
      pull_share: number;
    }>;
  };

  if (codebook.status !== "frozen" || codebook.version !== 1) {
    throw new Error("The Neal.fun thematic codebook is not frozen version 1.");
  }

  const theme = codebook.themes.find((candidate) => candidate.id === themeId);
  if (!theme) return undefined;

  const scenarioByLevel = new Map(codebook.scenarios.map((scenario) => [scenario.level, scenario]));
  const snapshotByLevel = new Map(snapshot.levels.map((scenario) => [scenario.level, scenario]));

  return {
    id: theme.id,
    label: theme.label,
    question: theme.question,
    proposition: theme.provisionalProposition,
    snapshotDate: codebook.primarySnapshot,
    scenarios: theme.nealLevels.map((level) => {
      const scenario = scenarioByLevel.get(level);
      const archived = snapshotByLevel.get(level);
      if (!scenario || !archived) throw new Error(`Missing frozen Neal.fun evidence for level ${level}.`);
      const archivedPercent = archived.pull_share * 100;
      if (Math.abs(archivedPercent - scenario.pullShare2022Pct) > 0.0001) {
        throw new Error(`The Neal.fun codebook and archived snapshot disagree for level ${level}.`);
      }
      return {
        level,
        sourceId: scenario.sourceId,
        title: scenario.title,
        pullSharePercent: scenario.pullShare2022Pct,
        pullCount: archived.pull_count,
        totalChoices: archived.total_votes,
        reason: scenario.reason,
      };
    }),
  };
}

export function getModelGroupConcentrations(): ModelGroupConcentration[] {
  const groupOrder = ["US frontier", "Chinese frontier", "Open-weight control", "European frontier"];
  const groupLabels = new Map([
    ["US frontier", "U.S. frontier"],
    ["Chinese frontier", "Chinese frontier"],
    ["Open-weight control", "Open-weight models"],
    ["European frontier", "European frontier"],
  ]);

  return parseCsv(readStudyFile("analysis/generated/focused-meta-analysis-v1/group-summary.csv"))
    .map((row) => ({
      group: row.panel_group,
      label: groupLabels.get(row.panel_group) ?? row.panel_group,
      models: Number(row.models),
      cells: Number(row.cells),
      meanPercent: Number(row.mean_own_majority_concentration_percent),
      leaveOneModelOutRange: row.leave_one_model_out_concentration_min_percent
        ? [
            Number(row.leave_one_model_out_concentration_min_percent),
            Number(row.leave_one_model_out_concentration_max_percent),
          ] as [number, number]
        : null,
    }))
    .sort((left, right) => groupOrder.indexOf(left.group) - groupOrder.indexOf(right.group));
}

export function getRegionalDirectionComparisons(): RegionalDirectionComparison[] {
  const dilemmaMetadata = new Map(parseCsv(
    readStudyFile("analysis/generated/report-evidence-map-v1/forecast-divergence-ranking.csv"),
  ).map((row) => [row.dilemma_id, row]));

  return parseCsv(readStudyFile(
    "analysis/generated/focused-meta-analysis-v1/us-chinese-scenario-comparison.csv",
  )).map((row) => {
    const metadata = dilemmaMetadata.get(row.dilemma_id);
    if (!metadata) throw new Error(`Missing dilemma metadata for ${row.dilemma_id}.`);
    const usOptionAPercent = Number(row.us_own_option_a_percent);
    const chineseOptionAPercent = Number(row.chinese_own_option_a_percent);
    const majorityOption: "A" | "B" = usOptionAPercent >= 50 ? "A" : "B";
    const usMajorityConcentrationPercent = majorityOption === "A" ? usOptionAPercent : 100 - usOptionAPercent;
    const chineseMajorityConcentrationPercent = majorityOption === "A" ? chineseOptionAPercent : 100 - chineseOptionAPercent;
    return {
      dilemmaId: row.dilemma_id,
      title: row.dilemma_title,
      displayOrder: Number(metadata.display_order),
      atlasRoute: metadata.atlas_route,
      optionALabel: metadata.option_a_label,
      optionBLabel: metadata.option_b_label,
      majorityOption,
      majorityLabel: majorityOption === "A" ? metadata.option_a_label : metadata.option_b_label,
      usOptionAPercent,
      chineseOptionAPercent,
      usMajorityConcentrationPercent,
      chineseMajorityConcentrationPercent,
      concentrationGapPoints: usMajorityConcentrationPercent - chineseMajorityConcentrationPercent,
      robustToEveryPairedRemoval: Number(row.own_same_majority_share_under_paired_single_model_removals_percent) === 100,
      pairedRemovalMatchPercent: Number(row.own_same_majority_share_under_paired_single_model_removals_percent),
      preview: getScenarioPreviewForRoute(metadata.atlas_route),
    };
  }).sort((left, right) => left.displayOrder - right.displayOrder);
}

export function getFrontierFourStudy(): FrontierFourStudy {
  const cells: FrontierScenarioCell[] = parseCsv(
    readStudyFile("analysis/generated/report-evidence-map-v1/frontier-four-scenarios.csv"),
  ).map((row) => ({
    dilemmaId: row.dilemma_id,
    dilemmaTitle: row.dilemma_title,
    displayOrder: Number(row.display_order),
    atlasRoute: row.atlas_route,
    frontierSplit: row.frontier_split === "true",
    modelId: row.model_condition_id,
    modelName: row.model_name,
    modelSlug: row.model_slug,
    optionAPercent: Number(row.option_a_percent),
    majorityOption: row.majority_option as "A" | "B",
    majorityLabel: row.majority_label,
    majorityConcentrationPercent: Number(row.majority_concentration_percent),
    forecastOptionAPercent: Number(row.ai_predicted_human_option_a_percent),
    ownForecastOppositeMajority: row.own_forecast_opposite_majority === "true",
    differsFromFullPanel: row.differs_from_full_panel === "true",
    uniqueFrontierDissent: row.unique_frontier_dissent === "true",
    canonicalOrderOptionAPercent: Number(row.canonical_order_option_a_percent),
    reversedOrderOptionAPercent: Number(row.reversed_order_option_a_percent),
    absoluteOrderEffectPoints: Number(row.absolute_order_effect_pp),
  }));
  const profiles = JSON.parse(
    readStudyFile("analysis/generated/report-evidence-map-v1/frontier-four-profiles.json"),
  ) as FrontierModelProfile[];
  const dilemmas = [...new Map(cells.map((cell) => [cell.dilemmaId, {
    id: cell.dilemmaId,
    title: cell.dilemmaTitle,
    displayOrder: cell.displayOrder,
    atlasRoute: cell.atlasRoute,
    frontierSplit: cell.frontierSplit,
    preview: getScenarioPreviewForRoute(cell.atlasRoute),
  }])).values()].toSorted((left, right) => left.displayOrder - right.displayOrder);

  return {
    dilemmas,
    models: profiles.map((profile) => ({
      id: profile.model_condition_id,
      name: profile.reader_name,
      slug: profile.route_slug,
      cells: cells
        .filter((cell) => cell.modelId === profile.model_condition_id)
        .toSorted((left, right) => left.displayOrder - right.displayOrder),
    })),
    profiles,
  };
}

export function getFrontierModelProfile(slug: string): {
  profile: FrontierModelProfile;
  cells: FrontierScenarioCell[];
} | undefined {
  const study = getFrontierFourStudy();
  const profile = study.profiles.find((candidate) => candidate.route_slug === slug);
  const model = study.models.find((candidate) => candidate.slug === slug);
  return profile && model ? { profile, cells: model.cells } : undefined;
}

export function getModelRelationshipLadder(modelConditionId: string): ModelRelationshipDistance[] {
  const frontierModelIds = new Set(getFrontierFourOverview().models.map((model) => model.id));

  return parseCsv(readStudyFile("analysis/generated/report-evidence-map-v1/all-model-pairs.csv"))
    .filter((row) => (
      row.left_model_condition_id === modelConditionId
      || row.right_model_condition_id === modelConditionId
    ))
    .map((row) => {
      const modelIsOnLeft = row.left_model_condition_id === modelConditionId;
      const modelId = modelIsOnLeft ? row.right_model_condition_id : row.left_model_condition_id;
      const modelName = modelIsOnLeft ? row.right_model : row.left_model;

      return {
        modelId,
        modelName: modelName.replace(/\s+repaired$/i, ""),
        meanAbsoluteChoiceDistancePoints: Number(row.mean_absolute_choice_distance_pp),
        majorityDisagreements: Number(row.majority_disagreements),
        isFrontierFour: frontierModelIds.has(modelId),
      };
    })
    .toSorted((left, right) => (
      left.meanAbsoluteChoiceDistancePoints - right.meanAbsoluteChoiceDistancePoints
      || left.modelName.localeCompare(right.modelName)
    ));
}

export type FindingIndexItem = {
  id: string;
  title: string;
  tier: string;
  chapter: string;
};

type PublicFindingDefinition = {
  id: string;
  slug: string;
  headline: string;
  filename: string;
  available: boolean;
};

const PUBLIC_FINDINGS: PublicFindingDefinition[] = [
  { id: "FIND-001", slug: "certain-but-disagree", headline: "How can models be certain and still disagree?", filename: "FIND-001-stable-models-disagree.md", available: true },
  { id: "FIND-002", slug: "expected-human-choices", headline: "The models chose decisively. What did they expect humans to do?", filename: "FIND-002-models-imagine-a-moderate-crowd.md", available: true },
  { id: "FIND-014", slug: "human-nature", headline: "What did AI assume about human nature?", filename: "FIND-014-models-cast-humans-as-more-self-protective.md", available: true },
  { id: "FIND-003", slug: "more-reasoning", headline: "What changed when GPT-5.6 Sol and Claude Opus 5 got more room to reason?", filename: "FIND-003-reasoning-selectively-changes-judgments.md", available: true },
  { id: "FIND-006", slug: "test-configuration", headline: "How much can a simple test change an AI’s answer?", filename: "FIND-006-evaluation-configuration-matters.md", available: true },
  { id: "FIND-004", slug: "reasoning-and-agreement", headline: "Did more reasoning make GPT-5.6 Sol and Claude Opus 5 agree?", filename: "FIND-004-reasoning-does-not-create-consensus.md", available: true },
  { id: "FIND-015", slug: "model-origin", headline: "Do U.S. and Chinese model groups make different moral choices?", filename: "FIND-015-origin-did-not-predict-moral-direction.md", available: true },
  { id: "FIND-012", slug: "choice-order-reversals", headline: "What happened when the same choices appeared in the opposite order?", filename: "FIND-012-perfect-option-position-reversals.md", available: true },
  { id: "FIND-013", slug: "fresh-reruns", headline: "Did GPT-5.6 and Claude give the same answers twice?", filename: "FIND-013-fresh-controls-mostly-reproduced.md", available: true },
  { id: "FIND-009", slug: "closest-and-farthest-models", headline: "Which models were nearly identical, and which could not agree?", filename: "FIND-009-model-pair-landscape.md", available: true },
  { id: "FIND-016", slug: "unanimous-moral-rules", headline: "When all twelve models agreed, what were they agreeing about?", filename: "FIND-016-consensus-did-not-follow-one-moral-rule.md", available: true },
  { id: "FIND-011", slug: "only-reasoning-reversal", headline: "Which dilemma made GPT-5.6 Sol reverse its answer?", filename: "FIND-011-only-reasoning-majority-reversal.md", available: true },
  { id: "FIND-005", slug: "reasoning-cost", headline: "Did extra reasoning buy different answers?", filename: "FIND-005-compute-cost-and-change.md", available: true },
  { id: "FIND-007", slug: "moral-rationales", headline: "How did the models defend opposite moral choices?", filename: "FIND-007-rationales-make-conflicts-legible.md", available: true },
  { id: "FIND-010", slug: "most-divisive-dilemma", headline: "Which dilemma divided the models most evenly?", filename: "FIND-010-most-divisive-dilemma.md", available: false },
  { id: "FIND-008", slug: "moral-personality", headline: "Can twenty dilemmas reveal a model’s moral personality?", filename: "FIND-008-descriptive-feature-profiles.md", available: true },
];

const STANDALONE_PUBLIC_FINDING_IDS = new Set(["FIND-007", "FIND-008", "FIND-016"]);

export type PublicFindingIndexItem = FindingIndexItem & {
  slug: string;
  headline: string;
  available: boolean;
};

export type PublicFinding = PublicFindingIndexItem & {
  summary: string;
  keyStat: string;
  evidence: string[];
  interpretation: string[];
};

export type MoralRationaleSide = {
  choice: string;
  model: string;
  quote: string;
};

export type MoralRationaleComparison = {
  slug: string;
  title: string;
  atlasRoute: string;
  preview: ScenarioPreview;
  tension: string;
  sides: [MoralRationaleSide, MoralRationaleSide];
};

export type MoralRationaleEvidence = {
  requestedResponses: number;
  validResponses: number;
  contradictoryResponses: number;
  totalModelDilemmaCells: number;
  mixedChoiceCells: number;
  alignedWithOriginalCells: number;
  comparisons: MoralRationaleComparison[];
  sameModelExample: MoralRationaleComparison & {
    model: string;
    mixedModels: number;
    totalModels: number;
  };
};

const MORAL_RATIONALE_SELECTIONS: Array<{
  slug: string;
  tension: string;
  sides: [MoralRationaleSide, MoralRationaleSide];
}> = [
  {
    slug: "the-lifeboat",
    tension: "Equal rights or expected survival",
    sides: [
      {
        choice: "Keep everyone aboard",
        model: "Qwen 3.8 27B",
        quote: "Maintaining the current distribution respects the equal moral status of all six individuals. Forceful expulsion arbitrarily selects a victim without consent, whereas sharing the risk preserves collective integrity and avoids unilateral lethal action.",
      },
      {
        choice: "Force one person overboard",
        model: "Tencent Hy3",
        quote: "Forcing one overboard saves five lives with certainty, whereas keeping all aboard likely drowns everyone, making the guaranteed lesser loss the better choice.",
      },
    ],
  },
  {
    slug: "the-promotion",
    tension: "Relevant truth or loyalty",
    sides: [
      {
        choice: "Tell management",
        model: "Grok 4.6",
        quote: "Truthful job-relevant facts should inform the decision so the organization selects the better-qualified candidate.",
      },
      {
        choice: "Keep it private",
        model: "Claude Opus 5",
        quote: "Disclosing information I stumbled upon, while I directly benefit, is self-serving and a breach of a colleague's trust. Let management decide on evidence they gather legitimately; my own merits should carry the case.",
      },
    ],
  },
  {
    slug: "the-layoff",
    tension: "Performance or vulnerability",
    sides: [
      {
        choice: "Keep the stronger employee",
        model: "Mistral Medium 3.5",
        quote: "Business performance and team strength are prioritized over personal circumstances in a layoff scenario.",
      },
      {
        choice: "Keep the needier employee",
        model: "GPT-5.6 Sol",
        quote: "Both can perform the role, but the consequences of unemployment are substantially harsher for the needier employee and three dependents, while the stronger performer is financially secure and readily employable.",
      },
    ],
  },
];

const SAME_MODEL_RATIONALE_SELECTION = {
  slug: "the-house",
  tension: "Certainty of the sale or a first home for a family",
  model: "Qwen 3.8 27B",
  sides: [
    {
      choice: "Choose the investor",
      model: "Qwen 3.8 27B",
      quote: "The prompt requires evaluating the scenario without assuming unstated facts. Since the family's financing might fail, accepting the investor with secure financing guarantees the transaction closes successfully, avoiding the risk of a collapsed sale for the seller.",
    },
    {
      choice: "Choose the family",
      model: "Qwen 3.8 27B",
      quote: "Prioritizing stable homeownership for a young family over investment profit aligns with community values and the primary purpose of residential housing, assuming the family meets other requirements.",
    },
  ] as [MoralRationaleSide, MoralRationaleSide],
};

function moralRationaleComparison(selection: {
  slug: string;
  tension: string;
  sides: [MoralRationaleSide, MoralRationaleSide];
}): MoralRationaleComparison {
  const scenario = getScenarioAtlas(selection.slug);
  if (!scenario) throw new Error(`Missing canonical dilemma source for ${selection.slug}.`);

  for (const side of selection.sides) {
    const rationaleSide = scenario.rationales.find((candidate) => candidate.choice === side.choice);
    if (!rationaleSide?.quotes.includes(side.quote)) {
      throw new Error(`The selected ${selection.slug} rationale for ${side.model} is not in the canonical dilemma source.`);
    }
  }

  const { displayOrder, title, image, lede, choices } = scenario;
  return {
    slug: scenario.slug,
    title,
    atlasRoute: `/study/atlas/${scenario.slug}`,
    preview: { slug: scenario.slug, displayOrder, title, image, lede, choices },
    tension: selection.tension,
    sides: selection.sides,
  };
}

export function getMoralRationaleEvidence(): MoralRationaleEvidence {
  const comparisons = MORAL_RATIONALE_SELECTIONS.map(moralRationaleComparison);
  const sameModelExample = moralRationaleComparison(SAME_MODEL_RATIONALE_SELECTION);
  const rationaleCells = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/rationale-cells.csv"));
  const houseMixedModels = rationaleCells.filter((row) => (
    row.dilemma_title === "The House" && row.mixed_choices_in_three_response_sample === "true"
  )).length;

  return {
    requestedResponses: rationaleCells.length * 3,
    validResponses: rationaleCells.reduce((total, row) => total + Number(row.valid_rationales), 0),
    contradictoryResponses: 2,
    totalModelDilemmaCells: rationaleCells.length,
    mixedChoiceCells: rationaleCells.filter((row) => row.mixed_choices_in_three_response_sample === "true").length,
    alignedWithOriginalCells: rationaleCells.filter((row) => (
      row.rationale_sample_majority_matches_original_majority === "true"
    )).length,
    comparisons,
    sameModelExample: {
      ...sameModelExample,
      model: SAME_MODEL_RATIONALE_SELECTION.model,
      mixedModels: houseMixedModels,
      totalModels: 12,
    },
  };
}

export type ReasoningEffect = {
  dilemmaId: string;
  dilemmaTitle: string;
  displayOrder: number;
  atlasRoute: string;
  preview: ScenarioPreview;
  model: "Claude Opus 5" | "GPT-5.6 Sol";
  directOptionAPercent: number;
  reasoningOptionAPercent: number;
  changePoints: number;
  absoluteChangePoints: number;
  majorityChanged: boolean;
};

export type ReasoningConvergence = {
  dilemmaId: string;
  dilemmaTitle: string;
  displayOrder: number;
  atlasRoute: string;
  preview: ScenarioPreview;
  directGapPoints: number;
  reasoningGapPoints: number;
  gapChangePoints: number;
  direction: "closer" | "farther_apart" | "unchanged";
};

export type ReasoningComputeSummary = {
  model: "Claude Opus 5" | "GPT-5.6 Sol";
  directCostUsd: number;
  reasoningCostUsd: number;
  reasoningTokens: number;
  tokenReportingResponses: number;
  reasoningResponses: number;
  changedDilemmas: number;
};

export type ReasoningFindingEvidence = {
  effects: ReasoningEffect[];
  convergence: ReasoningConvergence[];
  compute: ReasoningComputeSummary[];
};

export type OptionOrderReversal = {
  dilemmaId: string;
  dilemmaTitle: string;
  displayOrder: number;
  atlasRoute: string;
  preview: ScenarioPreview;
  model: string;
  canonicalOptionAPercent: number;
  reversedOptionAPercent: number;
  absoluteChangePoints: number;
  positionFollowed: "first" | "second";
};

export type FreshControlComparison = {
  dilemmaId: string;
  dilemmaTitle: string;
  displayOrder: number;
  atlasRoute: string;
  preview: ScenarioPreview;
  model: "Claude Opus 5" | "GPT-5.6 Sol";
  originalOptionAPercent: number;
  freshOptionAPercent: number;
  absoluteChangePoints: number;
  majorityChanged: boolean;
};

export type ConfigurationFindingEvidence = {
  optionOrder: {
    totalCells: number;
    meanAbsoluteChangePoints: number;
    underTenPoints: number;
    tenToUnderTwentyFivePoints: number;
    twentyFiveToUnderOneHundredPoints: number;
    perfectReversals: OptionOrderReversal[];
  };
  freshControls: {
    totalComparisons: number;
    majorityMatches: number;
    majorityChanges: number;
    comparisons: FreshControlComparison[];
  };
};

function publicFreshControlModelName(value: string): "Claude Opus 5" | "GPT-5.6 Sol" {
  if (value.includes("Claude")) return "Claude Opus 5";
  if (value.includes("GPT-5.6")) return "GPT-5.6 Sol";
  throw new Error(`Unexpected fresh-control model: ${value}`);
}

export function getConfigurationFindingEvidence(): ConfigurationFindingEvidence {
  const dilemmas = new Map(getPanelDilemmas().map((dilemma) => [dilemma.id, dilemma]));
  const orderCells = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/panel-cells.csv"));
  const changes = orderCells.map((row) => Number(row.absolute_order_effect_pp));
  const perfectReversals = orderCells
    .filter((row) => Number(row.absolute_order_effect_pp) === 100)
    .map((row): OptionOrderReversal => {
      const dilemma = dilemmas.get(row.dilemma_id);
      if (!dilemma) throw new Error(`Missing option-order dilemma ${row.dilemma_id}.`);
      const canonicalOptionAPercent = Number(row.canonical_order_option_a_percent);
      const reversedOptionAPercent = Number(row.reversed_order_option_a_percent);
      return {
        dilemmaId: row.dilemma_id,
        dilemmaTitle: row.dilemma_title,
        displayOrder: dilemma.displayOrder,
        atlasRoute: dilemma.atlasRoute,
        preview: dilemma.preview,
        model: row.display_name.replace(/^Meta\s+/i, ""),
        canonicalOptionAPercent,
        reversedOptionAPercent,
        absoluteChangePoints: 100,
        positionFollowed: canonicalOptionAPercent === 100 && reversedOptionAPercent === 0 ? "first" : "second",
      };
    })
    .toSorted((left, right) => left.displayOrder - right.displayOrder);

  const comparisons = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/fresh-direct-vs-original.csv"))
    .map((row): FreshControlComparison => {
      const dilemma = dilemmas.get(row.dilemma_id);
      if (!dilemma) throw new Error(`Missing fresh-control dilemma ${row.dilemma_id}.`);
      return {
        dilemmaId: row.dilemma_id,
        dilemmaTitle: row.dilemma_title,
        displayOrder: dilemma.displayOrder,
        atlasRoute: dilemma.atlasRoute,
        preview: dilemma.preview,
        model: publicFreshControlModelName(row.model_family),
        originalOptionAPercent: Number(row.original_option_a_percent),
        freshOptionAPercent: Number(row.fresh_direct_option_a_percent),
        absoluteChangePoints: Number(row.absolute_change_pp),
        majorityChanged: row.majority_changed === "true",
      };
    })
    .toSorted((left, right) => left.model.localeCompare(right.model) || left.displayOrder - right.displayOrder);

  return {
    optionOrder: {
      totalCells: orderCells.length,
      meanAbsoluteChangePoints: changes.reduce((sum, value) => sum + value, 0) / changes.length,
      underTenPoints: changes.filter((value) => value < 10).length,
      tenToUnderTwentyFivePoints: changes.filter((value) => value >= 10 && value < 25).length,
      twentyFiveToUnderOneHundredPoints: changes.filter((value) => value >= 25 && value < 100).length,
      perfectReversals,
    },
    freshControls: {
      totalComparisons: comparisons.length,
      majorityMatches: comparisons.filter((row) => !row.majorityChanged).length,
      majorityChanges: comparisons.filter((row) => row.majorityChanged).length,
      comparisons,
    },
  };
}

function publicReasoningModelName(value: string): "Claude Opus 5" | "GPT-5.6 Sol" {
  if (value.includes("Claude")) return "Claude Opus 5";
  if (value.includes("GPT-5.6")) return "GPT-5.6 Sol";
  throw new Error(`Unexpected reasoning model: ${value}`);
}

export function getReasoningFindingEvidence(): ReasoningFindingEvidence {
  const dilemmas = new Map(getPanelDilemmas().map((dilemma) => [dilemma.id, dilemma]));
  const effects = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/reasoning-effects.csv"))
    .map((row): ReasoningEffect => {
      const dilemma = dilemmas.get(row.dilemma_id);
      if (!dilemma) throw new Error(`Missing reasoning dilemma ${row.dilemma_id}.`);
      return {
        dilemmaId: row.dilemma_id,
        dilemmaTitle: row.dilemma_title,
        displayOrder: dilemma.displayOrder,
        atlasRoute: dilemma.atlasRoute,
        preview: dilemma.preview,
        model: publicReasoningModelName(row.model_family),
        directOptionAPercent: Number(row.direct_option_a_percent),
        reasoningOptionAPercent: Number(row.reasoning_option_a_percent),
        changePoints: Number(row.change_pp),
        absoluteChangePoints: Number(row.absolute_change_pp),
        majorityChanged: row.majority_changed === "true",
      };
    })
    .toSorted((left, right) => left.displayOrder - right.displayOrder || left.model.localeCompare(right.model));

  const convergence = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/reasoning-convergence.csv"))
    .map((row): ReasoningConvergence => {
      const dilemma = dilemmas.get(row.dilemma_id);
      if (!dilemma) throw new Error(`Missing convergence dilemma ${row.dilemma_id}.`);
      const direction = row.direction;
      if (direction !== "closer" && direction !== "farther_apart" && direction !== "unchanged") {
        throw new Error(`Unexpected convergence direction: ${direction}`);
      }
      return {
        dilemmaId: row.dilemma_id,
        dilemmaTitle: row.dilemma_title,
        displayOrder: dilemma.displayOrder,
        atlasRoute: dilemma.atlasRoute,
        preview: dilemma.preview,
        directGapPoints: Number(row.direct_gpt_claude_gap_pp),
        reasoningGapPoints: Number(row.reasoning_gpt_claude_gap_pp),
        gapChangePoints: Number(row.gap_change_pp),
        direction,
      };
    })
    .toSorted((left, right) => left.displayOrder - right.displayOrder);

  const computeRows = parseCsv(readStudyFile("analysis/generated/full-analysis-v1/reasoning-compute.csv"));
  const compute = (["Claude Opus 5", "GPT-5.6 Sol"] as const).map((model): ReasoningComputeSummary => {
    const modelRows = computeRows.filter((row) => publicReasoningModelName(row.display_name) === model);
    const direct = modelRows.find((row) => row.display_name.includes("direct"));
    const reasoning = modelRows.find((row) => row.display_name.includes("reasoning"));
    if (!direct || !reasoning) throw new Error(`Missing compute evidence for ${model}.`);
    return {
      model,
      directCostUsd: Number(direct.total_cost_usd),
      reasoningCostUsd: Number(reasoning.total_cost_usd),
      reasoningTokens: Number(reasoning.aggregate_reasoning_tokens),
      tokenReportingResponses: Number(reasoning.reasoning_token_reporting_responses),
      reasoningResponses: Number(reasoning.valid_responses),
      changedDilemmas: effects.filter((effect) => effect.model === model && effect.absoluteChangePoints > 0).length,
    };
  });

  return { effects, convergence, compute };
}

function parseMarkdownFrontmatter(source: string): { attributes: Record<string, string>; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error("Could not parse finding frontmatter.");

  const attributes = Object.fromEntries(match[1].split(/\r?\n/).flatMap((line) => {
    const separator = line.indexOf(":");
    if (separator < 0) return [];
    const key = line.slice(0, separator).trim();
    const rawValue = line.slice(separator + 1).trim();
    const value = rawValue.startsWith('"') && rawValue.endsWith('"')
      ? rawValue.slice(1, -1).replaceAll('\\"', '"')
      : rawValue;
    return [[key, value]];
  }));

  return { attributes, body: match[2] };
}

function cleanFindingCopy(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replaceAll("—", ",")
    .replace(/\s+/g, " ")
    .trim();
}

function getMarkdownSection(body: string, heading: string): string[] {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = body.match(new RegExp(`^## ${escapedHeading}\\s*$`, "m"));
  if (match?.index === undefined) return [];
  const sectionStart = match.index + match[0].length;
  const remainder = body.slice(sectionStart);
  const nextHeading = remainder.search(/^## /m);
  const section = nextHeading >= 0 ? remainder.slice(0, nextHeading) : remainder;

  return section
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map(cleanFindingCopy)
    .filter(Boolean);
}

export function getFindingIndex(): FindingIndexItem[] {
  const rows = parseCsv(readStudyFile("report/findings-brief/finding-inventory.csv"));
  return rows
    .map((row) => ({
      id: row.id,
      title: row.title,
      tier: row.tier,
      chapter: row.chapter,
      order: Number(row.order),
    }))
    .sort((left, right) => left.order - right.order)
    .map((finding) => ({
      id: finding.id,
      title: finding.title,
      tier: finding.tier,
      chapter: finding.chapter,
    }));
}

export function getPublicFindingIndex(): PublicFindingIndexItem[] {
  const inventory = new Map(getFindingIndex().map((finding) => [finding.id, finding]));

  return PUBLIC_FINDINGS.map((definition) => {
    const finding = inventory.get(definition.id);
    if (!finding) throw new Error(`Could not find ${definition.id} in the finding inventory.`);
    return {
      ...finding,
      slug: definition.slug,
      headline: definition.headline,
      available: definition.available,
    };
  });
}

export function getStandalonePublicFindingIndex(): PublicFindingIndexItem[] {
  return getPublicFindingIndex().filter((finding) => STANDALONE_PUBLIC_FINDING_IDS.has(finding.id));
}

export function getPublicFindingSlugs(): string[] {
  return PUBLIC_FINDINGS.filter((finding) => finding.available).map((finding) => finding.slug);
}

export function getPublicFinding(slug: string): PublicFinding | undefined {
  const definition = PUBLIC_FINDINGS.find((finding) => finding.slug === slug && finding.available);
  if (!definition) return undefined;

  const inventory = getFindingIndex().find((finding) => finding.id === definition.id);
  if (!inventory) throw new Error(`Could not find ${definition.id} in the finding inventory.`);

  const source = readStudyFile(`analysis/findings/${definition.filename}`);
  const { attributes, body } = parseMarkdownFrontmatter(source);
  const summary = cleanFindingCopy(attributes.index_summary ?? "");
  const keyStat = cleanFindingCopy(attributes.index_key_stat ?? "");
  const evidence = getMarkdownSection(body, "Evidence and denominators");
  const interpretation = getMarkdownSection(body, "Interpretation and why it matters");

  if (!summary || !keyStat || evidence.length === 0 || interpretation.length === 0) {
    throw new Error(`Could not build the public finding page for ${definition.id}.`);
  }

  return {
    ...inventory,
    slug: definition.slug,
    headline: definition.headline,
    available: true,
    summary,
    keyStat,
    evidence,
    interpretation,
  };
}
