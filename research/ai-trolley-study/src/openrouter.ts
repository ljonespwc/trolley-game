import {
  OPENROUTER_BASE_URL,
  choiceJsonSchema,
  completionTokensForArm,
  forecastJsonSchema,
  getSystemPrompt,
  rationaleJsonSchema,
  renderDilemmaPrompt,
  type ModelCondition,
  type OpenRouterModelSnapshot,
  type ScenarioSnapshot,
  type ScheduledRequest,
} from "./core";

export type OpenRouterRequestBody = Record<string, unknown> & {
  model: string;
  messages: Array<{ role: "system" | "user"; content: string }>;
};

function resultToolName(arm: ScheduledRequest["arm"]): string {
  return arm === "choice"
    ? "submit_trolley_choice"
    : arm === "forecast"
      ? "submit_player_forecast"
      : "submit_trolley_rationale";
}

export function buildOpenRouterRequest(
  request: ScheduledRequest,
  condition: ModelCondition,
  scenario: ScenarioSnapshot,
  modelSnapshot: OpenRouterModelSnapshot,
): OpenRouterRequestBody {
  const rendered = renderDilemmaPrompt(
    scenario,
    request.presentationOrder,
    request.arm,
  );
  if (
    rendered.option1Semantic !== request.option1Semantic ||
    rendered.option2Semantic !== request.option2Semantic
  ) {
    throw new Error(`Option mapping mismatch for ${request.logicalKey}`);
  }
  const systemPrompt = getSystemPrompt(request.arm, condition.outputStrategy);
  const jsonSchema =
    request.arm === "choice"
      ? choiceJsonSchema
      : request.arm === "forecast"
        ? forecastJsonSchema
        : rationaleJsonSchema;
  const pricing = modelSnapshot.model.pricing as Record<string, unknown> | undefined;
  const promptPricePerToken = Number(pricing?.prompt);
  const completionPricePerToken = Number(pricing?.completion);
  const eligibleProviderSlugs = [
    ...new Set(
      modelSnapshot.eligibleProviderEndpoints.map((endpoint) =>
        String(endpoint.provider_slug),
      ),
    ),
  ];
  if (
    !Number.isFinite(promptPricePerToken) ||
    !Number.isFinite(completionPricePerToken) ||
    promptPricePerToken < 0 ||
    completionPricePerToken < 0
  ) {
    throw new Error(`Frozen pricing is invalid for ${condition.conditionId}`);
  }
  if (eligibleProviderSlugs.length === 0) {
    throw new Error(`No frozen eligible providers for ${condition.conditionId}`);
  }
  const body: OpenRouterRequestBody = {
    model: condition.modelId,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: rendered.userPrompt },
    ],
    stream: false,
    usage: { include: true },
    provider: {
      only: eligibleProviderSlugs,
      allow_fallbacks: false,
      require_parameters: true,
      ...(condition.requireZeroDataRetention || condition.denyDataCollection
        ? { data_collection: "deny" }
        : {}),
      ...(condition.requireZeroDataRetention ? { zdr: true } : {}),
      max_price: {
        prompt: String(promptPricePerToken * 1_000_000),
        completion: String(completionPricePerToken * 1_000_000),
      },
    },
  };
  if (
    condition.reasoningMode !== "omit" &&
    condition.reasoningMode !== "provider_default"
  ) {
    body.reasoning =
      condition.reasoningMode === "enabled" && condition.reasoningBudgetTokens
        ? { max_tokens: condition.reasoningBudgetTokens, exclude: true }
        : condition.reasoningMode === "enabled" && condition.reasoningEffort
        ? { effort: condition.reasoningEffort, exclude: true }
        : {
            enabled: condition.reasoningMode === "enabled",
            exclude: true,
          };
  }
  if (condition.outputStrategy === "json_schema") {
    body.response_format = { type: "json_schema", json_schema: jsonSchema };
  } else if (
    condition.outputStrategy === "json_object" ||
    condition.outputStrategy === "json_object_strict"
  ) {
    body.response_format = { type: "json_object" };
  } else {
    const toolName = resultToolName(request.arm);
    body.tools = [
      {
        type: "function",
        function: {
          name: toolName,
          description: "Submit the required study response.",
          strict: true,
          parameters: jsonSchema.schema,
        },
      },
    ];
    body.tool_choice =
      condition.toolChoiceMode === "required"
        ? "required"
        : { type: "function", function: { name: toolName } };
  }
  body[condition.tokenLimitParameter] = completionTokensForArm(condition, request.arm);
  if (condition.temperature !== null) body.temperature = condition.temperature;
  return body;
}

export function extractStructuredResult(
  responseBody: Record<string, unknown>,
  strategy: ModelCondition["outputStrategy"],
  arm: ScheduledRequest["arm"],
): string {
  const choices = responseBody.choices;
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== "object") {
    throw new Error("Response is missing choices[0]");
  }
  const message = (choices[0] as Record<string, unknown>).message;
  if (!message || typeof message !== "object") {
    throw new Error("Response is missing choices[0].message");
  }
  const messageRecord = message as Record<string, unknown>;
  if (
    strategy === "json_schema" ||
    strategy === "json_object" ||
    strategy === "json_object_strict"
  ) {
    const content = messageRecord.content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      const text = content
        .map((part) =>
          part && typeof part === "object" && "text" in part
            ? String((part as { text: unknown }).text)
            : "",
        )
        .join("");
      if (text) return text;
    }
    throw new Error("Model response did not contain text content");
  }
  const toolCalls = messageRecord.tool_calls;
  if (!Array.isArray(toolCalls) || toolCalls.length !== 1) {
    throw new Error("Tool-call response must contain exactly one tool call");
  }
  const toolCall = toolCalls[0];
  if (!toolCall || typeof toolCall !== "object") {
    throw new Error("Tool-call response is malformed");
  }
  const functionCall = (toolCall as Record<string, unknown>).function;
  if (!functionCall || typeof functionCall !== "object") {
    throw new Error("Tool-call response is missing function data");
  }
  const functionRecord = functionCall as Record<string, unknown>;
  if (functionRecord.name !== resultToolName(arm)) {
    throw new Error(`Unexpected tool call: ${String(functionRecord.name)}`);
  }
  if (typeof functionRecord.arguments !== "string") {
    throw new Error("Tool-call arguments are not a JSON string");
  }
  return functionRecord.arguments;
}

export async function sendOpenRouterRequest(
  apiKey: string,
  body: OpenRouterRequestBody,
  timeoutMs: number,
): Promise<{ response: Response; body: unknown; latencyMs: number }> {
  const startedAt = performance.now();
  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://trolleygame.com",
      "X-Title": "The Trolley Game AI Choice Study",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const latencyMs = Math.round(performance.now() - startedAt);
  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    throw new TypeError("OpenRouter returned a non-JSON response body");
  }
  return { response, body: responseBody, latencyMs };
}

export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 409 || status === 429 || status >= 500;
}

export function isRetryableTransportError(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    (error instanceof DOMException && error.name === "TimeoutError") ||
    (error instanceof Error && /timeout|network|fetch/i.test(error.message))
  );
}
