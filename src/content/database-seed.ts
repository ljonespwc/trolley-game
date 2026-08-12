import { QUESTION_SET_DATABASE_IDS } from "./database-ids";
import { getContentHashes } from "./hash-core";
import { CONTENT_CATALOG } from "./catalog";
import { validateContentCatalog } from "./validate";
import { LOCAL_FIXTURE_BASE_RATES, LOCAL_FIXTURE_VERSION } from "../lib/scoring/fixtures";

export const CONTENT_BOOTSTRAP_VERSION = "trolley-v1-prd-1.21";

export function getDatabaseContentSeed() {
  const catalog = validateContentCatalog(CONTENT_CATALOG);
  const hashes = getContentHashes(catalog);

  const profileQuestions = catalog.warmupBank.questions.map((question) => ({
    id: question.id,
    version: question.version,
    question_type: question.questionType,
    dimension: question.dimension,
    prompt: question.prompt,
    option_a_label: question.options.A,
    option_b_label: question.options.B,
    assignment_weight: 1,
    exclusion_group: question.exclusionGroup ?? null,
    status: "draft" as const,
  }));

  const dilemmas = catalog.questionSets.flatMap((set) =>
    set.dilemmas.map((item) => ({
      id: item.id,
      version: item.version,
      title: item.title,
      scenario: item.scenario,
      option_a_short_label: item.options.A.shortLabel,
      option_a_full_label: item.options.A.fullLabel,
      option_b_short_label: item.options.B.shortLabel,
      option_b_full_label: item.options.B.fullLabel,
      dimension_tags: [...item.dimensionTags],
      observation_rules: [...item.observationRuleIds],
      // V1 scenario art is a versioned static application asset. Its complete
      // manifest participates in the catalog hash; Supabase Storage is not
      // required for the current release shape.
      image_asset_id: null,
      alt_text: null,
      safety_status: "pending" as const,
      content_status: "pending" as const,
    })),
  );

  const questionSets = catalog.questionSets.map((set) => ({
    id: QUESTION_SET_DATABASE_IDS[set.mode],
    slug: set.slug,
    version: set.version,
    mode: set.mode,
    title: set.title,
    tagline: set.framing,
    content_note: set.contentNote,
    warmup_bank_version: set.warmupBankVersion,
    status: set.status,
    content_hash: set.mode === "high_stakes" ? hashes.highStakes : hashes.socialStakes,
  }));

  const questionSetProfileQuestions = catalog.questionSets.flatMap((set) =>
    catalog.warmupBank.questions.map((question) => ({
      question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
      profile_question_id: question.id,
      profile_question_version: question.version,
      eligible: true,
      assignment_group: question.questionType,
    })),
  );

  const questionSetDilemmas = catalog.questionSets.flatMap((set) =>
    set.dilemmas.map((item) => ({
      question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
      set_slug: set.slug,
      dilemma_id: item.id,
      dilemma_version: item.version,
      position: item.order,
      checkpoint: item.order <= 5 ? "A" as const : "B" as const,
      published_option_a_code: "A" as const,
      published_option_b_code: "B" as const,
    })),
  );

  const fixtureBaseRates = catalog.questionSets.flatMap((set) =>
    LOCAL_FIXTURE_BASE_RATES[set.mode].map((rate) => ({
      question_set_id: QUESTION_SET_DATABASE_IDS[set.mode],
      dilemma_id: rate.dilemmaId,
      dilemma_version: set.dilemmas.find((dilemma) => dilemma.id === rate.dilemmaId)?.version ?? 1,
      fixture_version: LOCAL_FIXTURE_VERSION,
      option_a_count: rate.optionACount,
      option_b_count: rate.optionBCount,
    })),
  );

  return {
    bootstrapVersion: CONTENT_BOOTSTRAP_VERSION,
    catalog,
    hashes,
    profileQuestions,
    dilemmas,
    questionSets,
    questionSetProfileQuestions,
    questionSetDilemmas,
    fixtureBaseRates,
  } as const;
}
