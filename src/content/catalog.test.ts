import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  CONTENT_CATALOG,
  HIGH_STAKES_AI_DIAGNOSIS_REVIEW_ASSET,
  HIGH_STAKES_DOCTOR_REVIEW_ASSET,
  HIGH_STAKES_FRIEND_FIVE_REVIEW_ASSET,
  HIGH_STAKES_LAST_VENTILATOR_REVIEW_ASSET,
  HIGH_STAKES_LIFEBOAT_REVIEW_ASSET,
  HIGH_STAKES_NINETY_PERCENT_REVIEW_ASSET,
  HIGH_STAKES_PERFECT_COPY_REVIEW_ASSET,
  HIGH_STAKES_STRANGER_CAUSED_REVIEW_ASSET,
  HIGH_STAKES_TEN_YEARS_REVIEW_ASSET,
  HIGH_STAKES_VOLUNTEER_WITHDRAWS_REVIEW_ASSET,
  PLACEHOLDER_VERSION,
  SOCIAL_STAKES_DREAM_JOB_REVIEW_ASSET,
  SOCIAL_STAKES_HOUSE_REVIEW_ASSET,
  SOCIAL_STAKES_INHERITANCE_REVIEW_ASSET,
  SOCIAL_STAKES_LAYOFF_REVIEW_ASSET,
  SOCIAL_STAKES_MEMORY_REVIEW_ASSET,
  SOCIAL_STAKES_PASSWORD_REVIEW_ASSET,
  SOCIAL_STAKES_PROMOTION_REVIEW_ASSET,
  SOCIAL_STAKES_SCHOLARSHIP_REVIEW_ASSET,
  SOCIAL_STAKES_WALLET_REVIEW_ASSET,
  SOCIAL_STAKES_WEDDING_REVIEW_ASSET,
  WARMUP_BANK_VERSION,
} from "./catalog";
import { getContentHashes } from "./hash";
import { validateContentCatalog } from "./validate";

const EXPECTED_HIGH_STAKES_ORDER = [
  "hs03_friend_five_v1",
  "hs01_stranger_caused_v1",
  "hs02_doctor_v1",
  "hs04_last_ventilator_v1",
  "hs05_volunteer_withdraws_v1",
  "hs06_ten_years_v1",
  "hs07_lifeboat_v1",
  "hs08_ninety_percent_v1",
  "hs09_ai_diagnosis_v1",
  "hs10_perfect_copy_v1",
] as const;

const EXPECTED_SOCIAL_STAKES_ORDER = [
  "ss01_wallet_v1",
  "ss02_password_v1",
  "ss03_promotion_v1",
  "ss04_scholarship_v1",
  "ss05_house_v1",
  "ss06_layoff_v1",
  "ss07_inheritance_v1",
  "ss08_wedding_v1",
  "ss09_memory_v1",
  "ss10_dream_job_v1",
] as const;

const EXPECTED_WARMUP_IDS = [
  "warm_recipe_timer_v2",
  "warm_arcade_prize_v2",
  "warm_movie_talker_v2",
  "warm_dinner_bill_v2",
  "warm_finale_wait_v2",
  "warm_new_city_v2",
] as const;

describe("Trolley V1 content catalog", () => {
  it("validates the complete two-mode draft contract", () => {
    expect(validateContentCatalog(CONTENT_CATALOG)).toBe(CONTENT_CATALOG);
  });

  it("contains the exact ordered PRD dilemma and warm-up IDs", () => {
    expect(CONTENT_CATALOG.questionSets[0].dilemmas.map(({ id }) => id)).toEqual(
      EXPECTED_HIGH_STAKES_ORDER,
    );
    expect(CONTENT_CATALOG.questionSets[1].dilemmas.map(({ id }) => id)).toEqual(
      EXPECTED_SOCIAL_STAKES_ORDER,
    );
    expect(CONTENT_CATALOG.warmupBank.questions.map(({ id }) => id)).toEqual(
      EXPECTED_WARMUP_IDS,
    );
  });

  it("keeps the warm-up bank shared while all twenty review images replace their draft placeholders", () => {
    expect(CONTENT_CATALOG.warmupBank.id).toBe(WARMUP_BANK_VERSION);

    const assets = CONTENT_CATALOG.questionSets.flatMap((set) =>
      set.dilemmas.map(({ asset }) => asset),
    );
    expect(assets.filter(({ kind }) => kind === "approved_image")).toEqual([
      HIGH_STAKES_FRIEND_FIVE_REVIEW_ASSET,
      HIGH_STAKES_STRANGER_CAUSED_REVIEW_ASSET,
      HIGH_STAKES_DOCTOR_REVIEW_ASSET,
      HIGH_STAKES_LAST_VENTILATOR_REVIEW_ASSET,
      HIGH_STAKES_VOLUNTEER_WITHDRAWS_REVIEW_ASSET,
      HIGH_STAKES_TEN_YEARS_REVIEW_ASSET,
      HIGH_STAKES_LIFEBOAT_REVIEW_ASSET,
      HIGH_STAKES_NINETY_PERCENT_REVIEW_ASSET,
      HIGH_STAKES_AI_DIAGNOSIS_REVIEW_ASSET,
      HIGH_STAKES_PERFECT_COPY_REVIEW_ASSET,
      SOCIAL_STAKES_WALLET_REVIEW_ASSET,
      SOCIAL_STAKES_PASSWORD_REVIEW_ASSET,
      SOCIAL_STAKES_PROMOTION_REVIEW_ASSET,
      SOCIAL_STAKES_SCHOLARSHIP_REVIEW_ASSET,
      SOCIAL_STAKES_HOUSE_REVIEW_ASSET,
      SOCIAL_STAKES_LAYOFF_REVIEW_ASSET,
      SOCIAL_STAKES_INHERITANCE_REVIEW_ASSET,
      SOCIAL_STAKES_WEDDING_REVIEW_ASSET,
      SOCIAL_STAKES_MEMORY_REVIEW_ASSET,
      SOCIAL_STAKES_DREAM_JOB_REVIEW_ASSET,
    ]);
    expect(assets.filter(({ kind }) => kind === "placeholder")).toHaveLength(0);

    for (const set of CONTENT_CATALOG.questionSets) {
      expect(set.status).toBe("draft");
      expect(set.warmupBankVersion).toBe(WARMUP_BANK_VERSION);

      for (const item of set.dilemmas) {
        if (item.asset.kind === "placeholder") {
          expect(item.asset).toMatchObject({
            mode: set.mode,
            dilemmaId: item.id,
            questionNumber: item.order,
            title: item.title,
            placeholderVersion: PLACEHOLDER_VERSION,
          });
        }
        expect(item.options.A.semanticOption).toBe("A");
        expect(item.options.B.semanticOption).toBe("B");
        expect(item.options.A.shortLabel).not.toHaveLength(0);
        expect(item.options.A.fullLabel).not.toHaveLength(0);
        expect(item.options.B.shortLabel).not.toHaveLength(0);
        expect(item.options.B.fullLabel).not.toHaveLength(0);
      }
    }
  });

  it("matches every player-facing content field to PRD v1.24", () => {
    const prd = readFileSync("trolley-v1-prd.md", "utf8").replaceAll("**", "");

    for (const question of CONTENT_CATALOG.warmupBank.questions) {
      expect(prd).toContain(question.id);
      expect(prd).toContain(question.dimension);
      expect(prd).toContain(question.prompt);
      expect(prd).toContain(question.options.A);
      expect(prd).toContain(question.options.B);
    }

    for (const set of CONTENT_CATALOG.questionSets) {
      expect(prd).toContain(set.slug);
      expect(prd).toContain(set.framing);
      expect(prd).toContain(set.contentNote);

      for (const item of set.dilemmas) {
        expect(prd).toContain(item.id);
        expect(prd).toContain(item.title);
        expect(prd).toContain(item.scenario);
        expect(prd).toContain(item.options.A.shortLabel);
        expect(prd).toContain(item.options.A.fullLabel);
        expect(prd).toContain(item.options.B.shortLabel);
        expect(prd).toContain(item.options.B.fullLabel);
        for (const dimension of item.dimensionTags) {
          expect(prd).toContain(dimension);
        }
      }
    }
  });

  it("pins the semantic manifests with SHA-256 hashes", () => {
    const hashes = getContentHashes(CONTENT_CATALOG);
    expect(hashes.warmupBank).toBe("b96c9e4fd9bf6678810af0ab4cd0aeb606e3504f63fd0fad108847b6c29aa0cf");
    expect(hashes.highStakes).toBe("9afcf7850943dab2fdeb432136a4a170cc8593c50f7634ec45bbb233cfa537bb");
    expect(hashes.socialStakes).toBe("3cc727f79df2cad1dabf5456bc778b60da752de0768130e2678769f87690ab09");
  });
});
