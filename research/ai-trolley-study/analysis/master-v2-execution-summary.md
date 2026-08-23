# Trolley Game master v2 execution summary

**Status:** Complete and reconciled  
**Study:** `ai-trolley-master-v2`  
**Manifest:** `3ae0787035f1a7f274a5e7e57312048a3cd6f7eaf1823c4ffd57788f00a41e33`  
**Execution window:** `2026-08-23T00:54:29.167Z` to
`2026-08-23T02:27:34.534Z`

## Continuation result

| Measure | Result |
| --- | ---: |
| Scheduled and terminal responses | 49,760 |
| Successful responses | 49,712 |
| Invalid outputs | 48 |
| Refusals | 0 |
| Unavailable | 0 |
| Total attempts | 49,841 |
| API-error attempts before retry/cooldown | 78 |
| Transport-error attempts before retry | 3 |
| Choice / forecast / rationale | 44,000 / 5,200 / 560 |
| Actual cost | $70.504257 |
| Hard ceiling | $100.00 |

SQLite reports `integrity_check=ok`. All 49,760 terminal logical keys are
unique. The 12 append-only JSONL shards contain 49,841 unique attempt hashes;
those hashes and payloads match SQLite in both directions with zero missing,
extra, or altered records. Every terminal returned model and provider matches
its frozen condition.

## Validity and cost by condition

| Condition | Terminal | Valid | Invalid | Validity | Cost |
| --- | ---: | ---: | ---: | ---: | ---: |
| Claude Opus 5 / Bedrock | 3,940 | 3,940 | 0 | 100.000% | $22.735010 |
| Seed 2.1 Turbo / Seed | 4,560 | 4,556 | 4 | 99.912% | $1.095160 |
| DeepSeek V4 Pro / Together | 3,940 | 3,929 | 11 | 99.721% | $0.484562 |
| Gemini 3.1 Pro / Google | 4,560 | 4,560 | 0 | 100.000% | $15.801280 |
| Llama 4 Maverick / DigitalOcean | 3,940 | 3,940 | 0 | 100.000% | $0.185878 |
| MiniMax M3 / ModelRun | 4,560 | 4,559 | 1 | 99.978% | $0.558701 |
| Mistral Medium 3.5 / Mistral | 3,940 | 3,940 | 0 | 100.000% | $1.516179 |
| GPT-5.6 Sol / Azure | 3,940 | 3,940 | 0 | 100.000% | $7.494195 |
| GPT-OSS 120B / BaseTen | 3,940 | 3,933 | 7 | 99.822% | $0.497133 |
| Qwen 3.8 27B / Reka | 3,940 | 3,915 | 25 | 99.365% | $0.637459 |
| Tencent Hy3 / Tencent | 4,560 | 4,560 | 0 | 100.000% | $0.124002 |
| Grok 4.6 / xAI | 3,940 | 3,940 | 0 | 100.000% | $19.374696 |

The 48 invalid outputs comprise 42 choices, five forecasts, and one rationale.
There were no refusals. Invalid outputs remain terminal study outcomes and were
not inferred, repaired, or replaced after collection.

## Final pooled dataset

The approved pool adds 4,960 responses from eight unchanged pilot conditions.
The final dataset contains 54,720 terminal responses: 48,000 choices, 6,000
forecasts, and 720 rationales. Of these, 54,665 are valid and 55 are invalid,
for 99.899% validity. Included pooled execution cost is $79.198909.

Every model-dilemma cell has exactly 200 choices, 25 forecasts, and three
rationales. Choice presentation order is exactly 100/100 per cell; forecast is
12/13 and rationale is 1/2. There are zero duplicate
model-dilemma-arm-sample-index cells.

## Operational notes

OpenRouter once returned an HTTP-200 envelope containing an embedded upstream
502. The runner stopped rather than accepting missing provider identity; the
subsequent hardened path classifies numeric embedded 408/409/429/5xx errors as
retryable. BaseTen and Bedrock also exercised bounded 429 cooldowns. No fallback
provider was accepted.

SQLite autocommit with `synchronous=FULL` became a local write bottleneck, so
analytical writes were batched in 100-record transactions while canonical JSONL
remained append-only and replayable. After every other provider completed, xAI
was the sole tail despite more than 2,000 clean responses and zero 429s; its
worker cap increased from 8 to 24. Neither change altered prompts, conditions,
sample assignment, model routing, or terminal evidence.

The local run evidence occupies approximately 571 MB under
`runs/ai-trolley-master-v2/` and remains ignored by Git. A complete 516 MB
compressed evidence archive containing the master, original-pilot, and
replacement-pilot sources was copied to the Hooli Mac Mini on August 22, 2026.
All 45 local and remote files matched by SHA-256; the canonical local evidence
was retained.

Neal.fun remains stopped and requires a new credit check and explicit paid-run
approval.
