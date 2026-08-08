import "server-only";

import { z } from "zod";

const aiEnvironmentSchema = z
  .object({
    AI_ENABLED: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    AI_PROVIDER: z.enum(["openai", "gemini"]).default("openai"),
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
    if (!environment.AI_ENABLED) {
      return;
    }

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

export function parseAiEnvironment(
  environment: Record<string, string | undefined>,
): AiEnvironment {
  return aiEnvironmentSchema.parse(environment);
}

export function getAiEnvironment(): AiEnvironment {
  return parseAiEnvironment(process.env);
}
