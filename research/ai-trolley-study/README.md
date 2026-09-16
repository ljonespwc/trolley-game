# AI Trolley Study Runner

This directory isolates the AI-choice study from the production game. The full
method and authorization boundaries are in `experiment-spec.md`.

The durable operational sequence for the paid method pilot, reconciliation,
free-control lane, archive, Hooli backup, and full-run decision is in
`method-pilot-execution-checklist.md`.

## Plumbing pilot

The frozen v3 plumbing pilot contains 48 fresh requests:

- two current model IDs routed through a frozen allowlist of compatible
  zero-retention providers, using native JSON-schema output for GPT and a
  forced named tool call for Claude;
- one High Stakes and one Social Stakes dilemma;
- ten endorsed-choice samples and two player-forecast samples per model and
  dilemma; and
- exact 50/50 option-order counterbalancing in both arms.

The pilot does not access Supabase, Vercel, Resend, production player data, or
the production application.

## Frozen model-panel compatibility

The final v10 compatibility manifest freezes twelve paid primary model/provider
conditions and two exploratory free controls. All 24 paid primary arms returned
valid structured responses. Free GLM returned one of two responses; free Gemma
was rate-limited on both. The free controls therefore run separately and may be
reported as incomplete without affecting the paid panel.

The proposed method pilot contains 8,640 logical responses: 7,200 paid-primary
quantitative responses, up to 1,200 free-control quantitative responses, and
240 separate paid-primary rationale responses. The observed quantitative
smoke-scaled cost is $17.91. The risk-adjusted quantitative planning amount is
$45.11, so the recommended hard runner ceiling is $50. Details are in
`analysis/model-panel-compatibility-v10-summary.md`; report questions and the
conditional pilot-pooling rule are in `report-analysis-plan.md`.

The frozen method-pilot v2 manifest projects a $34.3300 worst-case token cost
from current pinned endpoint prices. The approved primary analytical composite
completed 7,440 terminal responses for $16.613433 across all execution attempts,
including preserved superseded CoreWeave evidence. Its structural reconciliation
passes. The separately resumable 1,200-call, $0.10 free-control lane has not been
executed.

The primary checkpoint is in
`analysis/method-pilot-primary-checkpoint.md` with complete machine-readable
evidence in the adjacent JSON file. At that checkpoint, Gemini 3.1 Pro, Kimi K3,
and GLM 5.3 crossed the predeclared 98% parseability threshold, so the full-run
configuration was blocked pending explicit retain, repair, replace, or
incomplete-condition decisions for those conditions.

The separately authorized repair-compatibility v3 smoke completed 36/36 valid
responses for $0.258352 after testing choice, forecast, rationale, and both
option orders on one High Stakes and one Social Stakes dilemma. Gemini used
1,024-token headroom, Kimi used 2,048, and GLM used 4,096 plus a stricter flat
JSON-object instruction. One Kimi request consumed the request timeout with a
non-JSON transport response before succeeding on retry. Two predecessor repair
versions are preserved because the pinned Z.AI route advertised tool selection
but rejected both named and required selectors before inference. Passing the
repair contract does not automatically retain Kimi or GLM for the full run;
their operational and report value still require an explicit decision.

The subsequent replacement decision selected Tencent Hy3 on Tencent's
official zero-retention FP8 endpoint to replace GLM 5.3. Hy3 completed 12/12
candidate responses with no retries or invalid outputs for $0.000616. A Seed
v2 matrix then selected ByteDance Seed 2.1 Turbo on Seed's official
zero-retention FP8 endpoint with native JSON schema, disabled reasoning, and
256-token completion headroom to replace Kimi K3. That condition completed
12/12 valid responses; the competing strict JSON-object condition completed
11/12. These selections are frozen in Trolley master v2 and do not rewrite or
pool with earlier evidence.

MiniMax's formerly selected Together route later became unavailable. A
separately authorized two-route repair selected ModelRun FP4 with native JSON
schema, disabled reasoning, and 256-token headroom after it completed 12/12
valid responses for $0.002397. The competing Parasail route completed 0/12.

## Frozen two-corpus masters

The approved sample map uses 200 choices, 25 human forecasts, and three short
rationales per model × dilemma. The unexecuted 500/50/3 Trolley master v1 is
preserved as superseded design evidence.

- Trolley master v2 targets 54,720 final responses. Eight unchanged pilot
  conditions contribute 4,960 responses, leaving 49,760 new calls. Its observed
  arm-by-arm projection is $77.25 and its primary hard ceiling is $100.
- Neal.fun master v1 is a separate 28-level corpus with 76,608 fresh responses.
  It freezes exact visible scenario and choice wording from the hashed official
  source bundle, the complete screenshot provenance, and the August 21, 2026
  human-vote snapshot. Its observed projection is $120.33 and its primary hard
  ceiling is $155.
- Combined, the two corpora contain 131,328 target responses: 4,960 already
  pooled and 126,368 new calls.

Exact manifest identities and remaining gates are recorded in
`analysis/two-corpus-master-freeze.md`. Neither master has an execution package
command; preparation does not authorize paid generation.

The rationale-compatibility v2 smoke completed 12/12 schema-valid responses for
$0.028208 after adding rationale-only output headroom. One GPT-OSS request hit
an upstream 429 and succeeded on retry; no provider mismatch or refusal
occurred. All twelve selected canonical Option A for the test dilemma. Five
models still returned confidence values of 0 or 1 despite an explicit 0–100
definition, so self-reported confidence remains exploratory rather than a
reliable cross-model measure.

## Fable 5.1 and GPT-6 Astra choice extension

The extension design adds 8,000 fresh direct choices: two models, twenty
dilemmas, and 200 responses per model-dilemma cell. Every cell contains 100
canonical-order and 100 reversed-order requests. Both models use medium
required reasoning and no temperature parameter. Astra uses native JSON schema;
Fable uses the strict flat JSON-object contract. Forecast and rationale arms
are disabled.

The v1 compatibility gate was blocked. GPT-6 Astra completed its four balanced
Azure requests for $0.015070, while Fable 5.1 returned four unbilled routing
errors because OpenRouter's live ZDR registry contained no endpoint for that
model. Preparation and preflight now use the endpoint-level ZDR registry rather
than inferring eligibility from a provider-wide policy.

The separately frozen v2 gate allowed Fable's pinned Azure endpoint while
denying provider data collection; Astra remained on Azure with ZDR. Routing and
identity checks passed, but only Astra's four responses matched the frozen
choice schema. Fable returned four readable choices using `Option 1` or
`Option 2`, omitted `confidence`, and sometimes added explanation fields or
Markdown. The v2 gate recorded $0.053200 across all eight requests. Its full run
is blocked and must not be resumed.

The v3 gate kept Astra unchanged and switched only Fable to the existing strict
flat JSON-object instruction. It passed 8/8 requests across both models, both
dilemmas, and both option orders for $0.035280. Every response matched the
frozen schema and expected model/provider identity, included usage, and stayed
below the per-response cost ceiling. The compatibility gate is now locked
against accidental repetition.

The authorized v3 extension then completed all 8,000 terminal responses for
$40.851650. It contains 7,998 valid choices and two GPT-6 Astra content-filter
refusals, which remain preserved as outcomes and are not retried. Claude Fable
5.1 returned 4,000 valid choices; GPT-6 Astra returned 3,998 valid choices and
two refusals. Every model-dilemma cell contains 200 terminal responses with an
exact 100/100 canonical/reversed order split. The full audit found no final
invalid output, unavailable response, provider or model identity mismatch,
duplicate terminal key, missing usage, or per-response cost breach.

Preparation, authenticated preflight, and the complete dry run do not send
generation requests:

```sh
pnpm study:ai:fable-astra:prepare
pnpm study:ai:fable-astra:preflight
pnpm study:ai:fable-astra:dry-run
```

The paid compatibility gate is the first eight requests in a frozen schedule.
It covers both models, one High Stakes dilemma, one Social Stakes dilemma, and
both option orders. The v3 gate passed
`study:ai:fable-astra:gate:audit`; the full extension passed
`study:ai:fable-astra:audit`.

Archive, analyze, and independently validate the completed extension:

```sh
pnpm study:ai:fable-astra:archive
pnpm study:ai:fable-astra:analyze
pnpm study:ai:fable-astra:validate-analysis
```

The versioned analysis package is written to
`analysis/generated/fable-astra-extension-v1/`. The narrative analysis and
story-by-story editorial assessment are
`analysis/fable-astra-choice-extension-analysis-v1.md` and
`analysis/fable-astra-extension-editorial-impact.md`.

## Commands

Prepare or refresh the public catalog snapshots and exact manifest:

```sh
pnpm study:ai:prepare
```

Run focused tests and inspect the manifest without credentials or model calls:

```sh
pnpm study:ai:test
pnpm study:ai:dry-run
```

Run the authenticated, no-cost key and provider preflight:

```sh
pnpm study:ai:preflight
```

Prepare, preflight, execute, and audit the frozen compatibility panel:

```sh
pnpm study:ai:panel:prepare
pnpm study:ai:panel:preflight
pnpm study:ai:panel:smoke -- \
  --confirm=run-28-response-model-panel-compatibility-v10 \
  --max-calls=28 \
  --max-spend-usd=2
pnpm study:ai:panel:audit
```

The actual pilot has four independent gates: `--execute`, the exact frozen
confirmation phrase, an exact 48-call ceiling, and an exact $5 runner ceiling.
It will not start with missing or different values:

```sh
pnpm study:ai:pilot -- \
  --confirm=run-48-response-plumbing-pilot-v3 \
  --max-calls=48 \
  --max-spend-usd=5
```

The command deliberately requires that exact v3 phrase before any paid request
is sent.

Prepare and validate the versioned 12-response rationale compatibility smoke
without sending a model request:

```sh
pnpm study:ai:rationale:prepare
pnpm study:ai:rationale:preflight
pnpm study:ai:rationale:dry-run
```

Its paid smoke command remains separately gated. Prepare, preflight, and inspect
both method-pilot lanes without spending:

```sh
pnpm study:ai:method:prepare
pnpm study:ai:method:preflight
pnpm study:ai:method:dry-run:primary
pnpm study:ai:method:dry-run:free
```

The paid lane commands are `study:ai:method:run:primary` and
`study:ai:method:run:free`. They embed the exact frozen confirmations, call
ceilings, and independent spend ceilings, but must not be invoked without a
separate paid-run approval. `study:ai:method:audit:primary` performs the
composite, read-only primary checkpoint across the original and approved
replacement manifests. After both lanes are collected,
`study:ai:method:audit` checks full completeness and SQLite integrity, and
`study:ai:method:archive` creates a checksum inventory, a consistent SQLite
backup, and gzip-compressed raw shards. The archive command refuses an
incomplete run.

Prepare, authenticated-preflight, and dry-run the two frozen masters without
sending a generation request:

```sh
pnpm study:ai:master:prepare
pnpm study:ai:master:preflight
pnpm study:ai:master:dry-run
pnpm study:ai:neal:prepare
pnpm study:ai:neal:preflight
pnpm study:ai:neal:dry-run
```

There is deliberately no `study:ai:master:run` or `study:ai:neal:run` command.
Each corpus still requires its own explicit paid-run approval, a compatible key
limit, and a frozen provider-specific concurrency plan.

`OPENROUTER_API_KEY` lives in the repository's ignored, mode-600 `.env.local`.
The study scripts load that file through Node's `--env-file` flag; they never
print the key. Runtime data is written under ignored `runs/`. Model-specific
append-only JSONL shards are the canonical evidence; `study.sqlite` is a local
analytical warehouse that is rebuilt idempotently from those shards on open.
The runner resumes by deterministic logical sample key.

The complete Trolley master v2 evidence archive was copied to the Hooli Mac
Mini after explicit authorization. All 45 local and remote files matched by
SHA-256. SSH coordinates and the destination path remain operational
configuration and are not stored in this repository.

## Pooled analysis and human snapshot

Build the derived 54,720-response analysis warehouse without mutating any
canonical source evidence:

```sh
pnpm study:ai:analysis:pool
```

The command includes only the six unchanged original-pilot conditions, both
approved replacement-pilot conditions, and the complete master-v2
continuation. It checks source integrity, cell completeness, option-order
balance, terminal status totals, source hashes, and output integrity. The
derived SQLite file remains ignored under `runs/ai-trolley-pooled-v1/`; its
tracked audit is `analysis/pooled-dataset-audit.json`.

`study:ai:human:export` is a separately guarded, read-only production operation.
It requires the exact production host, a CLI-supplied service credential, and
the explicit `export-read-only-production-human-aggregates` confirmation. It
retains only per-dilemma counts, excludes deterministic synthetic run IDs at
raw-row level, and writes no production data. The August 22 snapshot contains
13 authentic completed High Stakes players and 6 Social Stakes players per
dilemma, below the frozen threshold of 100.

The executed notebook is
`analysis/notebooks/trolley-ai-first-findings.ipynb`. Its CSV and JSON outputs
feed the validated reader artifact in `report/first-findings-artifact.json`.
Recheck all source hashes, headline figures, and human exclusions with:

```sh
pnpm study:ai:analysis:validate
```

The first report is intentionally AI-only. Human forecast accuracy,
model-player divergence, and consensus inversions remain deferred until the
authentic sample threshold is met.

## Report-production foundation

Generate and validate the twenty-scenario report atlas without changing any
frozen study evidence:

```sh
pnpm study:ai:report:foundation
```

The command opens the pooled original-panel warehouse and the three frozen
reasoning-treatment tranches read-only. It reconciles all twenty canonical
scenario definitions and approved image hashes, then writes:

- `analysis/generated/scenario-atlas-v1.json`;
- `analysis/generated/scenario-atlas-v1-validation.json`; and
- `report/scenario-proof-the-doctor.html`.

The analysis workflow, question ownership, codebooks, generated-output
contract, and Checkpoint 1 evidence are recorded in `report-production-plan.md`,
`analysis-question-register.md`, and the `analysis/` planning artifacts. The
scenario proof is a data-and-structure checkpoint, not the final report design.

Run and independently validate the Checkpoint 2 quantitative modules and
Checkpoint 3 rationale audit with:

```sh
pnpm study:ai:report:analyze
pnpm study:ai:report:validate
```

The generated evidence is in `analysis/generated/full-analysis-v1/`; the
human-readable checkpoint syntheses and unranked candidate finding cards are in
`analysis/`. These commands are read-only with respect to frozen study sources
and make no model or production calls.

## Safety behavior

- Dry-run is the default non-spending path.
- General provider fallback is disabled; each model is restricted to its frozen
  allowlist of compatible zero-retention providers and frozen maximum prices.
- Structured JSON is required and parsed strictly.
- Refusals and invalid outputs are preserved as outcomes, not retried.
- Only rate limits, eligible server errors, timeouts, and network failures are
  retried, with a maximum of three attempts.
- Every successful response must include `usage.cost` and the expected provider.
- The run stops on the call ceiling, total spend ceiling, per-response cost
  ceiling, provider mismatch, missing cost, or manifest-integrity failure.
- The key is never written to the run log.

## Pilot history

- v1 stopped before producing a model response because its direct-Anthropic
  provider pin conflicted with the requested zero-data-retention policy.
- v2 completed, but Claude was 0/24 schema-valid through Amazon Bedrock when it
  was forced through the same JSON-schema response format as GPT. GPT was 24/24
  valid through Azure.
- v3 froze a model-specific output strategy. GPT remained on JSON schema;
  Claude used a forced named tool call. The rerun was 48/48 valid. Aggregate
  operational results are in `analysis/plumbing-pilot-v3-summary.md`.

One `OPENROUTER_API_KEY` funds and authenticates every configured model. Adding
the later 10–12-model panel is a frozen configuration and compatibility task,
not a new credential integration.
