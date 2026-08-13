import "server-only";

import { GoogleGenAI } from "@google/genai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { CONTENT_CATALOG, LEGACY_WARMUP_QUESTIONS } from "@/content/catalog";
import type { QuestionSetManifest, SemanticOption } from "@/content/types";
import { optionalData, requireData } from "@/lib/supabase/service";

export const RESULT_COMMENTARY_PROMPT_VERSION = "trolley-result-commentary-v1";
export const RESULT_COMMENTARY_MODEL = "gemini-3.1-flash-lite";

const resultCommentarySchema = z.object({
  headline: z.string().trim().min(1).max(90),
  opening: z.string().trim().min(1).max(320),
  callouts: z.array(z.object({
    title: z.string().trim().min(1).max(70),
    commentary: z.string().trim().min(1).max(360),
  })).length(3),
  parting_shot: z.string().trim().min(1).max(240),
});

export type ResultCommentary = Readonly<z.infer<typeof resultCommentarySchema>>;

export type ResultCommentaryInput = Readonly<{
  game: string;
  warmups: readonly {
    prompt: string;
    selected_answer: string;
  }[];
  decisions: readonly {
    scenario_title: string;
    scenario: string;
    selected_choice: string;
    unselected_choice: string;
  }[];
}>;

export type GeneratedResultCommentary = Readonly<{
  commentary: ResultCommentary;
  provider: "gemini";
  model: string;
  requestId: string | null;
  latencyMs: number;
  inputTokens: number | null;
  outputTokens: number | null;
}>;

export const RESULT_COMMENTARY_SYSTEM_INSTRUCTION = [
  "You write short post-game commentary for Trolley, a fun game about hard choices.",
  "Talk directly to the player like a witty friend recapping the game. Be warm, curious, lightly cheeky, and understated.",
  "Write at about a Grade 7 reading level. Use short sentences, common words, contractions, and natural spoken English.",
  "You may comment on the moral shape of these choices: who was protected, what seemed fair, when rules mattered, and where the player's line moved from one situation to another.",
  "Always frame those comments as patterns in this game or this set of choices. Do not turn them into a diagnosis, personality type, fixed moral score, or claim about who the player truly is.",
  "Do not flatter or insult the player. Never call them a saint, the nicest, selfish, cold-hearted, a genius, good, bad, moral, immoral, or any similar ranking.",
  "Do not write identity claims beginning with 'you are' or say the choices reveal the player's unique way of seeing the world. Prefer wording such as 'In this round, you...' or 'Your choices moved between...'.",
  "The headline must name the round, the mess, or the mix of choices. It must not contain the words you or player, and it must not praise or rank anyone's morals.",
  "Do not claim the player found a choice easy, did not blink, felt comfortable, hesitated, or made it quickly. No timing data is provided.",
  "Warm-ups may add a fun contrast, but never claim they caused a choice.",
  "Do not include evidence lists. You may mention a scenario naturally when it makes the commentary clearer or funnier.",
  "Check every statement against selected_choice and unselected_choice before returning it. Never describe an unselected choice as something the player did.",
  "Avoid academic or corporate language. Never use words such as systemic, pragmatism, nexus, sanctity, equilibrium, aggregate, framework, navigate, navigation, clearly, seems, reveals, indicates, or demonstrates.",
  "Avoid game-show hype and canned excitement. Never use wow, whew, wild ride, quite a ride, quite a run, quite a trip, buckle up, roller coaster, chaotic, epic, amazing, fascinating, truly, really, or stacked up.",
  "Do not begin with an exclamation or with phrases such as 'That was' or 'Let's look'. Use no more than one exclamation mark in the entire result; using none is better.",
  "Avoid clichés such as moral compass, sleeping dogs, deep end, kept the peace, on its toes, daily commute, or lighter wallet.",
  "Use dry wit instead of cheering, praise, shock, or breathless enthusiasm.",
  "Keep every broad statement tied to this round. Do not claim the player generally behaves this way outside the game.",
  "Make each callout feel different. The parting shot should be one affectionate punchline about the amusing mix of choices.",
  "Keep the whole result under 210 words. Return only the requested JSON object.",
].join(" ");

const resultCommentaryJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["headline", "opening", "callouts", "parting_shot"],
  properties: {
    headline: { type: "string" },
    opening: { type: "string" },
    callouts: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "commentary"],
        properties: {
          title: { type: "string" },
          commentary: { type: "string" },
        },
      },
    },
    parting_shot: { type: "string" },
  },
} as const;

export function parseResultCommentary(value: unknown): ResultCommentary {
  return resultCommentarySchema.parse(value);
}

export async function loadStoredResultCommentary(
  client: SupabaseClient,
  runId: string,
): Promise<ResultCommentary | null> {
  const row = await optionalData<{ content: unknown } | null>(client.from("personal_result_commentaries")
    .select("content")
    .eq("play_run_id", runId)
    .eq("prompt_version", RESULT_COMMENTARY_PROMPT_VERSION)
    .eq("status", "ready")
    .maybeSingle());
  if (!row) return null;
  try {
    return parseResultCommentary(row.content);
  } catch {
    return null;
  }
}

export function composeResultCommentaryInput(
  set: QuestionSetManifest,
  assignments: readonly { profile_question_id: string; profile_question_version: number; position: number }[],
  warmupResponses: readonly { profile_question_id: string; profile_question_version: number; semantic_option: SemanticOption }[],
  responses: readonly { dilemma_id: string; final_option: SemanticOption }[],
): ResultCommentaryInput {
  if (
    ![4, 6].includes(assignments.length)
    || warmupResponses.length < assignments.length
    || responses.length !== set.dilemmas.length
  ) {
    throw new Error("Result commentary requires a complete warm-up profile and ten completed choices.");
  }

  const warmups = assignments.map((assignment) => {
    const question = [...CONTENT_CATALOG.warmupBank.questions, ...LEGACY_WARMUP_QUESTIONS].find(
      (candidate) => candidate.id === assignment.profile_question_id && candidate.version === assignment.profile_question_version,
    );
    const response = warmupResponses.find(
      (candidate) => candidate.profile_question_id === assignment.profile_question_id
        && candidate.profile_question_version === assignment.profile_question_version,
    );
    if (!question || !response) throw new Error("Result commentary warm-up data is incomplete.");
    return { prompt: question.prompt, selected_answer: question.options[response.semantic_option] };
  });

  const decisions = set.dilemmas.map((dilemma) => {
    const response = responses.find((candidate) => candidate.dilemma_id === dilemma.id);
    if (!response) throw new Error("Result commentary choice data is incomplete.");
    const unselected = response.final_option === "A" ? "B" : "A";
    return {
      scenario_title: dilemma.title,
      scenario: dilemma.scenario,
      selected_choice: dilemma.options[response.final_option].fullLabel,
      unselected_choice: dilemma.options[unselected].fullLabel,
    };
  });

  return { game: set.title, warmups, decisions };
}

export async function buildResultCommentaryInput(
  client: SupabaseClient,
  runId: string,
  set: QuestionSetManifest,
): Promise<ResultCommentaryInput> {
  const run = await requireData<{ prediction_profile_id: string }>(client.from("play_runs")
    .select("prediction_profile_id").eq("id", runId).single());
  const [assignments, warmupResponses, responses] = await Promise.all([
    requireData<Array<{ profile_question_id: string; profile_question_version: number; position: number }>>(client
      .from("prediction_profile_assignments")
      .select("profile_question_id,profile_question_version,position")
      .eq("prediction_profile_id", run.prediction_profile_id)
      .order("position")),
    requireData<Array<{ profile_question_id: string; profile_question_version: number; semantic_option: SemanticOption }>>(client
      .from("profile_responses")
      .select("profile_question_id,profile_question_version,semantic_option")
      .eq("prediction_profile_id", run.prediction_profile_id)),
    requireData<Array<{ dilemma_id: string; final_option: SemanticOption }>>(client
      .from("self_responses").select("dilemma_id,final_option").eq("play_run_id", runId)),
  ]);
  return composeResultCommentaryInput(set, assignments, warmupResponses, responses);
}

export async function generateResultCommentary(
  input: ResultCommentaryInput,
  apiKey: string,
  model = process.env.GEMINI_COMMENTARY_MODEL ?? RESULT_COMMENTARY_MODEL,
): Promise<GeneratedResultCommentary> {
  const startedAt = performance.now();
  const gemini = new GoogleGenAI({ apiKey });
  const response = await gemini.models.generateContent({
    model,
    contents: JSON.stringify(input),
    config: {
      systemInstruction: RESULT_COMMENTARY_SYSTEM_INSTRUCTION,
      temperature: 0.6,
      maxOutputTokens: 1_400,
      responseMimeType: "application/json",
      responseJsonSchema: resultCommentaryJsonSchema,
    },
  });
  if (!response.text) throw new Error("Gemini returned no result commentary.");
  return {
    commentary: parseResultCommentary(JSON.parse(response.text) as unknown),
    provider: "gemini",
    model,
    requestId: response.responseId ?? null,
    latencyMs: Math.round(performance.now() - startedAt),
    inputTokens: response.usageMetadata?.promptTokenCount ?? null,
    outputTokens: response.usageMetadata?.candidatesTokenCount ?? null,
  };
}
