import type { TrolleyMode } from "@/content/types";

export const LOCAL_FIXTURE_VERSION = "local-fixture-v1-not-pilot";

export type FixtureBaseRate = Readonly<{
  dilemmaId: string;
  optionACount: number;
  optionBCount: number;
}>;

const fixture = (dilemmaId: string, optionACount: number, optionBCount: number): FixtureBaseRate =>
  ({ dilemmaId, optionACount, optionBCount });

/**
 * Synthetic, versioned local-development inputs. These are not pilot evidence
 * and must never be represented as launch or population results.
 */
export const LOCAL_FIXTURE_BASE_RATES: Readonly<Record<TrolleyMode, readonly FixtureBaseRate[]>> = {
  high_stakes: [
    fixture("hs01_stranger_caused_v1", 44, 56),
    fixture("hs02_doctor_v1", 61, 39),
    fixture("hs03_friend_five_v1", 67, 33),
    fixture("hs04_last_ventilator_v1", 38, 62),
    fixture("hs05_volunteer_withdraws_v1", 72, 28),
    fixture("hs06_ten_years_v1", 48, 52),
    fixture("hs07_lifeboat_v1", 58, 42),
    fixture("hs08_ninety_percent_v1", 31, 69),
    fixture("hs09_ai_diagnosis_v1", 53, 47),
    fixture("hs10_perfect_copy_v1", 76, 24),
  ],
  social_stakes: [
    fixture("ss01_wallet_v1", 63, 37),
    fixture("ss02_password_v1", 46, 54),
    fixture("ss03_promotion_v1", 68, 32),
    fixture("ss04_scholarship_v1", 42, 58),
    fixture("ss05_house_v1", 73, 27),
    fixture("ss06_layoff_v1", 51, 49),
    fixture("ss07_inheritance_v1", 66, 34),
    fixture("ss08_wedding_v1", 39, 61),
    fixture("ss09_memory_v1", 57, 43),
    fixture("ss10_dream_job_v1", 28, 72),
  ],
};
