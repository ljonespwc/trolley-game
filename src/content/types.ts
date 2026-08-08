export const TROLLEY_MODES = ["high_stakes", "social_stakes"] as const;

export type TrolleyMode = (typeof TROLLEY_MODES)[number];
export type SemanticOption = "A" | "B";

export type ChoiceDefinition = Readonly<{
  semanticOption: SemanticOption;
  shortLabel: string;
  fullLabel: string;
}>;

export type PlaceholderScenarioAsset = Readonly<{
  kind: "placeholder";
  mode: TrolleyMode;
  dilemmaId: string;
  questionNumber: number;
  title: string;
  placeholderVersion: string;
}>;

export type DilemmaDefinition = Readonly<{
  id: string;
  version: number;
  order: number;
  title: string;
  scenario: string;
  options: Readonly<{
    A: ChoiceDefinition;
    B: ChoiceDefinition;
  }>;
  dimensionTags: readonly string[];
  observationRuleIds: readonly string[];
  asset: PlaceholderScenarioAsset;
}>;

export type QuestionSetManifest = Readonly<{
  id: string;
  slug: string;
  version: number;
  status: "draft";
  mode: TrolleyMode;
  title: string;
  framing: string;
  contentNote: string;
  warmupBankVersion: string;
  dilemmas: readonly DilemmaDefinition[];
}>;

export type WarmupQuestion = Readonly<{
  id: string;
  version: number;
  questionType: "anchor" | "oblique";
  dimension: string;
  prompt: string;
  options: Readonly<{
    A: string;
    B: string;
  }>;
  exclusionGroup?: string;
}>;

export type WarmupBankManifest = Readonly<{
  id: string;
  version: number;
  status: "draft";
  questionsPerProfile: 4;
  anchorQuestionsPerProfile: 1;
  obliqueQuestionsPerProfile: 3;
  questions: readonly WarmupQuestion[];
}>;

export type ContentCatalog = Readonly<{
  warmupBank: WarmupBankManifest;
  questionSets: readonly [QuestionSetManifest, QuestionSetManifest];
}>;
