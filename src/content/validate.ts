import { z } from "zod";

import {
  PLACEHOLDER_VERSION,
  WARMUP_BANK_VERSION,
} from "./catalog";
import type { ContentCatalog } from "./types";

const nonEmpty = z.string().trim().min(1);

const choiceSchema = z.object({
  semanticOption: z.enum(["A", "B"]),
  shortLabel: nonEmpty,
  fullLabel: nonEmpty,
});

const cropSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const scenarioAssetSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("placeholder"),
    mode: z.enum(["high_stakes", "social_stakes"]),
    dilemmaId: nonEmpty,
    questionNumber: z.number().int().min(1).max(10),
    title: nonEmpty,
    placeholderVersion: z.literal(PLACEHOLDER_VERSION),
  }),
  z.object({
    kind: z.literal("approved_image"),
    assetId: nonEmpty,
    src: z.string().startsWith("/assets/scenarios/"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    altText: nonEmpty,
    safeCrops: z.object({
      "16:9": cropSchema,
      "4:3": cropSchema,
      "1:1": cropSchema,
    }),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
  }),
]);

const dilemmaSchema = z.object({
  id: nonEmpty,
  version: z.number().int().positive(),
  order: z.number().int().min(1).max(10),
  title: nonEmpty,
  scenario: nonEmpty,
  options: z.object({
    A: choiceSchema,
    B: choiceSchema,
  }),
  dimensionTags: z.array(nonEmpty).min(1),
  observationRuleIds: z.array(nonEmpty),
  asset: scenarioAssetSchema,
});

const questionSetSchema = z.object({
  id: nonEmpty,
  slug: nonEmpty,
  version: z.number().int().positive(),
  status: z.literal("draft"),
  mode: z.enum(["high_stakes", "social_stakes"]),
  title: nonEmpty,
  framing: nonEmpty,
  contentNote: nonEmpty,
  warmupBankVersion: z.literal(WARMUP_BANK_VERSION),
  dilemmas: z.array(dilemmaSchema).length(10),
});

const warmupQuestionSchema = z.object({
  id: nonEmpty,
  version: z.number().int().positive(),
  questionType: z.enum(["anchor", "oblique"]),
  dimension: nonEmpty,
  prompt: nonEmpty,
  options: z.object({ A: nonEmpty, B: nonEmpty }),
  exclusionGroup: nonEmpty.optional(),
});

const catalogSchema = z
  .object({
    warmupBank: z.object({
      id: z.literal(WARMUP_BANK_VERSION),
      version: z.literal(2),
      status: z.literal("draft"),
      questionsPerProfile: z.literal(6),
      anchorQuestionsPerProfile: z.literal(2),
      obliqueQuestionsPerProfile: z.literal(4),
      questions: z.array(warmupQuestionSchema).length(6),
    }),
    questionSets: z.tuple([questionSetSchema, questionSetSchema]),
  })
  .superRefine((catalog, context) => {
    const warmupIds = catalog.warmupBank.questions.map(({ id }) => id);
    const anchorCount = catalog.warmupBank.questions.filter(
      ({ questionType }) => questionType === "anchor",
    ).length;

    if (new Set(warmupIds).size !== warmupIds.length) {
      context.addIssue({ code: "custom", message: "Warm-up IDs must be unique." });
    }

    if (anchorCount !== catalog.warmupBank.anchorQuestionsPerProfile) {
      context.addIssue({
        code: "custom",
        message: "The warm-up bank must contain exactly two anchors.",
      });
    }

    const modes = catalog.questionSets.map(({ mode }) => mode);
    if (
      modes[0] !== "high_stakes" ||
      modes[1] !== "social_stakes" ||
      new Set(modes).size !== 2
    ) {
      context.addIssue({
        code: "custom",
        message: "The catalog must contain High Stakes then Social Stakes.",
      });
    }

    const dilemmaIds: string[] = [];
    for (const set of catalog.questionSets) {
      const orders = set.dilemmas.map(({ order }) => order);
      if (orders.some((order, index) => order !== index + 1)) {
        context.addIssue({
          code: "custom",
          message: `${set.slug} dilemmas must be ordered 1 through 10.`,
        });
      }

      for (const item of set.dilemmas) {
        dilemmaIds.push(item.id);

        if (
          item.options.A.semanticOption !== "A" ||
          item.options.B.semanticOption !== "B"
        ) {
          context.addIssue({
            code: "custom",
            message: `${item.id} must preserve semantic A/B option codes.`,
          });
        }

        if (item.asset.kind === "placeholder") {
          if (
            item.asset.mode !== set.mode ||
            item.asset.dilemmaId !== item.id ||
            item.asset.questionNumber !== item.order ||
            item.asset.title !== item.title
          ) {
            context.addIssue({
              code: "custom",
              message: `${item.id} has a mismatched placeholder mapping.`,
            });
          }
        } else {
          for (const [cropName, crop] of Object.entries(item.asset.safeCrops)) {
            if (
              crop.x + crop.width > item.asset.width ||
              crop.y + crop.height > item.asset.height
            ) {
              context.addIssue({
                code: "custom",
                message: `${item.id} has an out-of-bounds ${cropName} crop.`,
              });
            }
          }
        }
      }
    }

    if (new Set(dilemmaIds).size !== dilemmaIds.length) {
      context.addIssue({
        code: "custom",
        message: "Dilemma IDs must be unique across both modes.",
      });
    }
  });

export function validateContentCatalog(catalog: ContentCatalog): ContentCatalog {
  catalogSchema.parse(catalog);
  return catalog;
}
