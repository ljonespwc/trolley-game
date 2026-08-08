import "server-only";

import { z } from "zod";

const aiEnvironmentSchema = z
  .object({
    AI_PROVIDER: z.enum(["mock", "openai", "gemini"]).default("mock"),
    OPENAI_API_KEY: z.string().min(1).optional(),
    OPENAI_PREDICTION_MODEL: z.string().min(1).default("gpt-5.6-luna"),
    GEMINI_API_KEY: z.string().min(1).optional(),
    GEMINI_PREDICTION_MODEL: z
      .string()
      .min(1)
      .default("gemini-3.1-flash-lite"),
    AI_PROMPT_VERSION: z.string().min(1).default("trolley-prediction-v1"),
  })
  .superRefine((environment, context) => {
    if (environment.AI_PROVIDER === "openai" && !environment.OPENAI_API_KEY) {
      context.addIssue({
        code: "custom",
        path: ["OPENAI_API_KEY"],
        message: "OPENAI_API_KEY is required when AI_PROVIDER=openai.",
      });
    }

    if (environment.AI_PROVIDER === "gemini" && !environment.GEMINI_API_KEY) {
      context.addIssue({
        code: "custom",
        path: ["GEMINI_API_KEY"],
        message: "GEMINI_API_KEY is required when AI_PROVIDER=gemini.",
      });
    }
  });

export type AiEnvironment = z.infer<typeof aiEnvironmentSchema>;

export function getAiEnvironment(): AiEnvironment {
  return aiEnvironmentSchema.parse(process.env);
}
