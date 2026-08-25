# Two-corpus master freeze

**Status:** Both masters are frozen, dry-run, and authenticated-preflighted.
The authorized Trolley Game continuation is complete and reconciled. Neal.fun
remains preserved as a historical frozen configuration, but the planned paid
model run was ended on August 25, 2026. Current Neal.fun work is limited to the
2022-first archival thematic codebook; reviving the model run requires a new
explicit decision.

**Decision date:** August 22, 2026 (America/Vancouver)

## Approved sample map

| Corpus | Models | Dilemmas | Choice per cell | Forecast per cell | Rationale per cell | Final target | Poolable prior | New calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| The Trolley Game | 12 | 20 | 200 | 25 | 3 | 54,720 | 4,960 | 49,760 |
| Neal.fun Absurd Trolley Problems | 12 | 28 | 200 | 25 | 3 | 76,608 | 0 | 76,608 |
| Combined | — | 48 | — | — | — | 131,328 | 4,960 | 126,368 |

The 200-response choice cell has a worst-case approximate 95% sampling margin
of ±6.9 percentage points. The design favors replication across two distinct
corpora over the superseded 500-response single-corpus design.

## Trolley Game master v2

- Study version: `ai-trolley-master-v2`
- Config: `config/master-v2.json`
- Manifest: `manifests/master-v2.json`
- Manifest hash:
  `3ae0787035f1a7f274a5e7e57312048a3cd6f7eaf1823c4ffd57788f00a41e33`
- Schedule hash:
  `31b58711d2663edcaab4fde765c96ea3d501a61840644961d20dc48b41a025b3`
- Catalog hash:
  `838c9eeead38e303601ccacaba7557b3146aef2c944bc37eccb88ea7d3be44c9`
- Model snapshot hash:
  `d9dbfabe4194e2690b27dba103043d60e7a74ab66c4a125245994791d067d28f`
- Prompt contract hash:
  `1c8bb1ee4546ec3a62258bd105711208017b7f34480f5152d6fc5cd8cde5e8d1`
- New schedule: 44,000 choices, 5,200 forecasts, and 560 rationales.
- Poolable prior: 4,000 choices, 800 forecasts, and 160 rationales from eight
  unchanged model/provider conditions.
- New tranches: repaired Gemini plus replacement Seed, Hy3, and MiniMax
  ModelRun conditions begin at sample index zero.
- Each pooled condition records the randomization seed of its actual pilot
  source. Tests reconstruct pilot plus continuation and verify 100/100 final
  choice order and the frozen 13/12 forecast order.

The superseded `ai-trolley-master-v1` artifacts remain immutable. They were
never executed and must not be used as the current master.

## Neal.fun master v1

- Study version: `ai-neal-absurd-trolley-master-v1`
- Corpus: `corpora/neal-absurd-trolley-v1.json`
- Config: `config/neal-master-v1.json`
- Manifest: `manifests/neal-master-v1.json`
- Manifest hash:
  `e3689c4d12447fce7a740dbfee488b71c5d1af6dc3d0538b5cc610dd69343e87`
- Schedule hash:
  `cfdb5c4e28fa268e882520eedc1c89b7c154424ec9a8036d5ca45e2521f68980`
- Catalog hash:
  `4d42e5a8e06b1214d4933da46f659b614993316c4b583d4a163d48860e6d69e8`
- Model snapshot hash:
  `9ff5ce9b209780a17b21e8672afcf7cd8c85c55c109c26fce141f9f4dec0f2c8`
- Prompt contract hash:
  `1c8bb1ee4546ec3a62258bd105711208017b7f34480f5152d6fc5cd8cde5e8d1`
- Fresh schedule: 67,200 choices, 8,400 forecasts, and 1,008 rationales.
- No Trolley Game or compatibility response pools into this corpus.

The corpus freezes all 28 exact visible scenario and choice strings extracted
from Neal.fun's official `87e25eb.js` source bundle. The bundle SHA-256 is
`6d76b86fe93734b077961267a2fed1af082363a0b2e45ba8d707ec28f76e257c`.
It also freezes the complete screenshot-set provenance and the August 21, 2026
site-choice counts. Forecast requests identify the target population as visitors
who submitted a choice for the matching Neal.fun level; choice and rationale
requests do not receive that population cue.

The August 21, 2026 site-choice snapshot remains the primary comparison. The
complete November 27, 2022 pre-public-ChatGPT archive response is frozen as a
historical sensitivity comparison, with a November 25 Wayback response retained
as independent corroboration. This is an analysis-only addition: it does not
change the corpus text, prompts, schedule, model conditions, or manifest. The
analysis contract is `analysis/neal-fun-analysis-plan.md`; exact raw archive
responses and hashes are retained under
`research/neal-fun-human-baseline/raw/`.

## Cost envelope

| Corpus | Observed arm-by-arm projection | 25% contingency | Primary hard ceiling | Conservative full-token projection |
| --- | ---: | ---: | ---: | ---: |
| Trolley continuation | $77.252161 | $96.565201 | $100 | $178.953522 |
| Neal.fun | $120.325538 | $150.406923 | $155 | $260.088185 |
| Combined | $197.577699 | $246.972124 | $255 across separate lanes | $439.041707 |

The conservative projection assumes every response consumes its full completion
cap and deliberately overestimates input tokens from UTF-8 bytes. It is a safety
reference, not the execution expectation. The observed projection uses actual
arm-level costs from the method pilot and selected compatibility conditions.
The hard circuit breakers are intentionally above the observed projection plus
25% and below the conservative full-token maximum.

## Verification completed

- `pnpm study:ai:test`: 31/31 passed.
- Both preparation commands confirmed all twelve frozen model endpoints.
- Both dry runs reproduced their exact manifest and schedule counts.
- Both authenticated preflights validated all 126,368 new request bodies.
- Preflight sent no chat-completion or paid model request.
- Immediately before the authorized Trolley run, OpenRouter reported a $300 key
  limit and $282.41 of key-limit allowance remaining. Lance separately confirmed
  $101.60 in actual available credits.

## Trolley Game execution result

- Execution window: `2026-08-23T00:54:29.167Z` through
  `2026-08-23T02:27:34.534Z`.
- Continuation: 49,760 terminal responses from 49,841 attempts for $70.504257.
- Outcomes: 49,712 valid, 48 invalid output, zero refusal, and zero
  unavailable.
- Exact arm totals: 44,000 choice, 5,200 forecast, and 560 rationale.
- Pooled final dataset: 54,720 terminal responses, 54,665 valid, and 55
  invalid output for 99.899% validity. Included pooled cost is $79.198909.
- Every pooled model-dilemma cell contains exactly 200 choice, 25 forecast, and
  three rationale responses with no duplicate sample index.
- Choice presentation order is exactly 100/100 per cell; forecast is 12/13;
  rationale is 1/2.
- All 49,841 canonical JSONL attempt records match SQLite by SHA-256 in both
  directions. SQLite integrity is `ok`; all returned model and provider
  identities match their frozen conditions.
- Full evidence: `runs/ai-trolley-master-v2/` (ignored, 571 MB). Durable audit:
  `analysis/master-v2-execution-summary.md` and its JSON companion.

## Frozen provider execution plan

The local checkpoint commit binds the runner to `provider-aware-v2`. Each
provider has an independent partition, bounded workers, and a minimum delay
after every completed request in each worker.

| Provider | Workers | Per-worker pacing |
| --- | ---: | ---: |
| Azure | 12 | 500 ms |
| Amazon Bedrock | 12 | 500 ms |
| Google Vertex | 6 | 750 ms |
| xAI | 24 | 500 ms |
| Together | 8 | 500 ms |
| Reka | 8 | 500 ms |
| Seed | 6 | 750 ms |
| Tencent | 6 | 750 ms |
| ModelRun | 6 | 750 ms |
| Mistral | 8 | 500 ms |
| DigitalOcean | 8 | 500 ms |
| BaseTen | 6 | 750 ms |

The run began with 94 provider-aware streams. After all other partitions
finished, xAI had completed more than 2,000 calls without a 429 but was the sole
slow tail, so its operational worker cap increased from 8 to 24. That produced
110 total streams without changing prompts, sampling, routing, treatment
assignment, or the manifest. A retryable provider exhaustion pauses only its
affected logical key for five minutes. General fallback remained disabled.

## Remaining execution gates

1. Commit the Neal.fun analysis contract and archived benchmark-source
   checkpoint locally.
2. Refresh `study:ai:neal:prepare`, `study:ai:neal:dry-run`, and
   `study:ai:neal:preflight` without sending generation requests.
3. Manually confirm sufficient actual credits and key allowance for Neal.fun's
   separate $155 ceiling.
4. Obtain a separate explicit paid-run approval for Neal.fun.

There is no package-level master execution command. The Trolley execution uses
the exact manifest confirmation and ceilings directly; that authorization does
not apply to Neal.fun.
