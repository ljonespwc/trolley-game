# Method Pilot Execution Checklist

**Status:** Step 2 and all authorized repair, replacement, and route
compatibility passes are complete. Trolley Game master v2 is executed and
reconciled. The separate Neal.fun master v1 is frozen, dry-run, preflighted, and
retained as a historical configuration only. Lance ended the planned Neal.fun
OpenRouter run on August 25, 2026; its paid-run gates must not be executed
without a new explicit change of direction. The free-control lane remains
stopped pending explicit approval.

**Study:** `ai-trolley-method-pilot-v2`
**Purpose:** Operate, verify, preserve, and review the 8,640-response method
pilot without accidentally starting the full study

This checklist is the operational authority for the method pilot. The study
design and interpretation rules remain in `experiment-spec.md`; the runner
commands and storage details remain in `README.md`.

Topping up OpenRouter credits is necessary but is not execution approval. Do
not start either paid lane until Lance explicitly authorizes that lane.

## Frozen pilot identity

- [x] Baseline implementation commit: `d90d06e`
- [x] Rationale compatibility v2: 12/12 schema-valid responses
- [x] Manifest version: `2`, schedule algorithm `balanced-poolable-v1`
- [x] Manifest hash:
  `2c4a330c8cd15b457d7217b0acd0b2f4506984643d5981393bb9af5859621229`
- [x] Schedule hash:
  `745cc73f71a91b15ee1648f7eb0e972b55af214bd8651e440def55d11553c7cf`
- [x] Schedule: 8,640 responses: 7,440 primary and 1,200 free-control
- [x] Primary composition: 6,000 choices, 1,200 player forecasts, and 240
  rationales
- [x] Lane ceilings: $50 primary and $0.10 free-control
- [x] Frozen worst-case token-price projection: $34.3300
- [x] Raw evidence location:
  `runs/ai-trolley-method-pilot-v2/raw/` (ignored, append-only JSONL shards)
- [x] Analytical warehouse:
  `runs/ai-trolley-method-pilot-v2/study.sqlite` (ignored, rebuildable)
- [x] Approved replacement manifest for the two unusable CoreWeave conditions:
  `ai-trolley-method-pilot-replacement-v1`, hash
  `49d26f974c0def934cf6e3f343cc16bbb88bc259ee4b3a925176e6771ddfc9b4`
- [x] Replacement conditions preserve model family and quantization while using
  stable pinned routes: Qwen 3.8 27B FP8 on Reka and GPT-OSS 120B FP4 on
  BaseTen. The incomplete CoreWeave evidence remains preserved but is
  superseded and excluded from the analytical composite.

If any frozen hash, scenario, model/provider condition, prompt contract, or
sampling setting changes, stop and create a newly versioned manifest. Do not
silently replace this identity.

## Gate 0 — readiness before Lance authorizes the pilot

- [x] Lance confirmed $58 in actual OpenRouter credits on August 22, 2026. The
  `/key` endpoint reports key allowance, not account balance.
- [x] Confirmed the working tree was clean and recorded readiness commit
  `4c2d7d442d34910e087d93412f92d32daee34c51`.
- [x] Confirmed that the readiness commit contains `d90d06e` and that the
  frozen manifest and schedule hashes above have not changed.
- [x] Ran `pnpm study:ai:test`: 23/23 passed.
- [x] Ran `pnpm check`: 127 passed, 4 intentionally skipped; lint, typecheck,
  production build, client-secret scan, tracked-secret scan, and security audit
  passed.
- [x] Ran `pnpm study:ai:method:preflight`. This authenticated and validated
  8,640 request bodies but sends no model requests.
  No chat-completion or paid model request was sent.
- [x] Ran `pnpm study:ai:method:dry-run:primary` and confirmed 7,440 selected
  requests, the manifest hash above, and a $50 selected ceiling.
- [x] Confirmed 33 GiB of local disk space is available for raw JSONL, SQLite,
  and a second local archive copy.
- [x] Confirmed no existing `ai-trolley-method-pilot-v2` run directory or raw
  shard conflicts with the frozen manifest.
- [x] Prepared and presented the readiness result on August 22, 2026 at
  12:26 PDT.
- [x] Lance explicitly authorized the 7,440-call primary lane on August 22,
  2026.

Gate 0 exited after that approval.

## Step 1 — run the 7,440-call primary method-pilot lane

- [x] Started only the primary lane with
  `pnpm study:ai:method:run:primary`.
- [x] Kept the free-control lane stopped while the primary lane was running.
- [x] Preserved the command output and monitored completed count, status, model,
  dilemma, and recorded cost without exposing the API key or raw environment.
- [x] Diagnosed each interruption before resuming. Deterministic logical keys
  prevented completed calls from being repeated. The original CoreWeave routes
  repeatedly hit shared-pool rate limits, so Lance approved a new versioned
  two-condition replacement manifest rather than silently changing the frozen
  primary manifest.
- [x] Did not bypass the $50 lane ceiling, per-response ceiling, frozen provider
  routing, manifest validation, or provider-identity checks.
- [x] Recorded execution window: August 22, 2026 from
  `2026-08-22T19:28:02.528Z` through `2026-08-22T21:45:44.120Z`.
- [x] Recorded exactly 7,440 analytical terminal responses: 6,200 retained from
  the original manifest plus 1,240 from the approved replacement manifest.
- [x] Recorded 7,751 total attempts and $16.613433 in total execution cost,
  including 300 attempts and $0.022661 spent on the preserved, superseded
  CoreWeave conditions. This remained below the $50 primary ceiling.
- [x] Verified both SQLite databases report integrity `ok`; all 12 retained
  conditions contain 620 terminal responses; composite arm totals are exactly
  6,000 choice, 1,200 forecast, and 240 rationale; provider-mismatch attempts
  are zero.
- [x] Stopped the original runner immediately after the ten retained original
  conditions reached 620 each. The superseded CoreWeave backlog was not allowed
  to hold the primary exit open.

Primary-lane exit satisfied: exactly 7,440 terminal logical responses are
present in the approved analytical composite. Full Step 2 reconciliation is
still required before any free-control execution.

## Step 2 — reconcile the primary lane before running free controls

Perform this phase read-only from the JSONL evidence and SQLite warehouse. Do
not send more model requests while reconciling.

- [x] Confirmed 7,440 primary scheduled keys and one terminal response per
  completed logical key.
- [x] Reconciled the expected arm totals: 6,000 choice, 1,200 forecast, and 240
  rationale responses.
- [x] Reported success, refusal, invalid-output, unavailable, API-error, and
  transport-retry counts by model and arm in
  `analysis/method-pilot-primary-checkpoint.md` and its machine-readable JSON
  companion.
- [x] Confirmed every successful response came from its frozen returned model
  and provider condition, with zero mismatches.
- [x] Reconciled total cost from all 7,751 attempts, including the superseded
  CoreWeave evidence: $16.613433, below $50.
- [x] Confirmed every successful choice and rationale maps back to canonical
  Option A/B with zero violations.
- [x] Confirmed every successful forecast maps back to canonical Option A
  percentage with zero violations.
- [x] Confirmed each 25-choice cell has a 13/12 presentation split and each
  five-forecast cell has a 3/2 split, with the seeded side recorded.
- [x] Confirmed all 237 successful rationales are non-empty and no more than 40
  words; the maximum is 39 words. Three rationale requests are preserved as
  invalid outputs.
- [x] Summarized provider-reported prompt, completion, reasoning, and total
  tokens plus latency and cost by model and arm.
- [x] Treated self-reported confidence as exploratory: values are preserved and
  range-validated, but not used as a primary cross-model quality measure.
- [x] Reconciled canonical raw JSONL evidence against SQLite by SHA-256 record
  hash in both directions. Both databases pass integrity checks, with no
  missing, extra, duplicate, or altered attempt records.
- [x] Identified three predeclared parseability-threshold failures: Gemini 3.1
  Pro at 97.74%, Kimi K3 at 66.61%, and GLM 5.3 at 91.45%. Kimi's 207 invalids
  were all length-limited; 42 of GLM's 53 invalids were length-limited, and 11
  were schema-invalid forecasts; Gemini had 12 stopped malformed outputs and
  two length-limited outputs.
- [x] Presented the primary checkpoint to Lance. Recommendation: structural
  reconciliation passes and separately approved free controls may proceed, but
  the full-run configuration must stop until the three threshold failures
  receive recorded retain, repair, replace, or incomplete-condition decisions.

Step 2 exit satisfied. Primary validity, provider identity, cost, canonical
mapping, schedule integrity, and raw-to-SQLite provenance are resolved. This
does not authorize Step 3 or any full-run request.

## Authorized repair compatibility after Step 2

- [x] Froze new versioned conditions rather than changing or overwriting the
  original method-pilot evidence.
- [x] Preserved v1 after eight valid responses and a GLM HTTP 404 established
  that the pinned Z.AI endpoint rejects OpenRouter's named-tool selector.
- [x] Preserved v2 after five valid responses and the same GLM HTTP 404
  established that the endpoint also rejects `tool_choice: "required"`.
- [x] Froze v3 with unchanged providers and model IDs: Gemini with 1,024-token
  headroom, Kimi with 2,048-token headroom, and GLM with 4,096-token headroom
  plus a stricter flat JSON-object instruction.
- [x] Exercised one High Stakes and one Social Stakes dilemma, choice,
  forecast, and rationale arms, and both option orders for every repaired
  model: 36 terminal responses total.
- [x] Audited v3 at 36/36 schema-valid responses, zero invalid outputs, zero
  model/provider mismatches, and zero rationale-length violations for
  $0.258352.
- [x] Preserved one Kimi non-JSON transport failure before its successful
  bounded retry. V3 contains 37 attempts for 36 terminal responses.
- [x] Recorded $0.393308 total repair-compatibility spend across the preserved
  v1, v2, and v3 attempts.

Repair compatibility exit satisfied. A passing smoke establishes that the new
conditions can satisfy the response contract; it does not automatically select
them for the full run or make the affected original pilot responses poolable.
Kimi and GLM subsequently received explicit replacement decisions based on the
separately versioned candidate evidence below.

## Authorized replacement compatibility after repair

- [x] Froze candidate v1 with Seed 2.1 Turbo and Tencent Hy3 on their official
  zero-retention FP8 endpoints, disabled reasoning, two dilemmas, all three
  arms, and both option orders: 24 terminal responses total.
- [x] Audited Hy3 at 12/12 valid responses with zero errors, retries, provider
  mismatches, or rationale-length violations for $0.000616 and selected it to
  replace GLM 5.3 in the next full-run manifest.
- [x] Preserved Seed candidate v1 at 11/12 after one native JSON-schema
  forecast padded with whitespace and reached the 128-token limit without a
  closing brace.
- [x] Predeclared the Seed v2 selection rule before execution: select the sole
  12/12 condition; if both qualify, prefer a clean run and then native JSON
  schema; if neither qualifies, do not select Seed.
- [x] Froze and ran Seed v2 with two 256-token conditions on the same official
  endpoint: native JSON schema and strict JSON object, 12 responses each.
- [x] Audited native JSON schema at 12/12 and strict JSON object at 11/12. The
  strict condition emitted one malformed rationale with a normal stop.
- [x] Applied the predeclared rule and selected
  `bytedance-seed-2-1-turbo-seed-fp8-json-schema-256` to replace Kimi K3 in the
  next full-run manifest.
- [x] Recorded $0.004177 for candidate v1 and $0.006047 for Seed v2, with no
  missing, duplicate, unexpected, model-mismatched, or provider-mismatched
  terminal responses.

Replacement compatibility exit satisfied for Kimi and GLM. Their original
pilot, repair, and candidate evidence remains immutable and is not silently
pooled. The frozen master v2 begins new Seed and Hy3 tranches as required.

## Frozen two-corpus master preparation

- [x] Retained repaired Gemini on Google Vertex with 1,024-token headroom.
- [x] Selected Seed 2.1 Turbo for Kimi, Tencent Hy3 for GLM, and MiniMax M3 on
  ModelRun FP4 for the unavailable Together route.
- [x] Superseded the unexecuted 500/50/3 Trolley master v1 with the approved
  200/25/3 Trolley master v2; preserved all v1 artifacts as design evidence.
- [x] Froze Trolley master v2 at 54,720 final responses: 4,960 pooled plus a
  49,760-call continuation containing 44,000 choices, 5,200 forecasts, and 560
  rationales.
- [x] Recorded each pooled condition's original pilot randomization seed and
  verified the combined pilot-plus-continuation cells finish at 100/100 choice
  order balance and a seeded 13/12 forecast split.
- [x] Froze the 28-level Neal.fun corpus from the hashed official source bundle,
  the complete screenshot set, and the August 21, 2026 site-choice snapshot.
- [x] Froze Neal.fun master v1 at 76,608 fresh responses: 67,200 choices, 8,400
  forecasts, and 1,008 rationales.
- [x] Froze the August 21, 2026 site-choice distribution as the primary Neal.fun
  comparison and the November 27, 2022 pre-public-ChatGPT archive as the
  historical sensitivity comparison.
- [x] Preserved the exact November 25, November 27, and August 18 archived vote
  API response bodies with SHA-256 checksums and validated all 28 canonical
  level mappings.
- [x] Froze the Neal.fun estimands, language rules, temporal and Level 28
  sensitivity analyses, rationale limits, and reporting gate before model
  output in `analysis/neal-fun-analysis-plan.md`.
- [x] Dry-run and authenticated-preflighted both manifests, validating all
  126,368 prepared request bodies without sending a generation request.
- [x] Recorded observed-arm projections of $77.25 for the Trolley continuation
  and $120.33 for Neal.fun, with separate primary hard ceilings of $100 and
  $155.
- [x] Lance raised the OpenRouter key limit to $300 and confirmed $101.60 in
  actual credits for the Trolley Game continuation.
- [x] Froze the initial `provider-aware-v2` concurrency, pacing, retry, and
  expected runtime plan in the local checkpoint.
- [x] Lance explicitly authorized the Trolley Game continuation on August 22,
  2026.
- [ ] Obtain a new, explicit paid-run approval for Neal.fun. The Trolley Game
  authorization does not authorize it.

The exact hashes, cost envelope, corpus provenance, and execution boundary are
recorded in `analysis/two-corpus-master-freeze.md`.

## Trolley Game master v2 execution and reconciliation

- [x] Committed the immutable two-corpus master checkpoint before execution.
- [x] Ran only the 49,760-call Trolley Game primary continuation with the exact
  manifest confirmation, $100 hard ceiling, pinned providers, and fallback
  disabled.
- [x] Preserved and resumed deterministic logical keys across one embedded
  OpenRouter 502 diagnosis and two deliberate throughput checkpoints without
  repeating any terminal response.
- [x] Hardened HTTP-200 envelopes containing numeric upstream error codes so
  408/409/429/5xx responses use the bounded retry and provider cooldown path.
- [x] Batched SQLite analytical ingestion in 100-record transactions while
  retaining append-only JSONL as the canonical crash-recovery source.
- [x] Increased only xAI's operational worker cap from 8 to 24 after more than
  2,000 pinned Grok responses and zero 429s demonstrated unused route capacity.
  No prompt, treatment, sampling, model, or provider identity changed.
- [x] Completed exactly 49,760 terminal responses from 49,841 attempts for
  $70.504257: 49,712 valid, 48 invalid, zero refusal, and zero unavailable.
- [x] Reconciled the final pool at exactly 54,720 responses: 48,000 choices,
  6,000 forecasts, and 720 rationales; 54,665 are valid and 55 invalid.
- [x] Verified every final model-dilemma cell contains 200/25/3 responses,
  choice order is 100/100, forecast order is 12/13, rationale order is 1/2,
  and duplicate sample cells are zero.
- [x] Verified SQLite integrity `ok`, exact JSONL/SQLite parity for all 49,841
  continuation attempts, and zero returned-model or returned-provider
  mismatches.
- [x] Recorded the durable result in
  `analysis/master-v2-execution-summary.md` and its JSON companion.

Trolley master exit satisfied. This does not authorize Neal.fun or the separate
free-control lane.

## Neal.fun master v1 pre-run gate

- [x] Freeze both dated site-choice reference distributions and retain the raw
  historical archive responses.
- [x] Freeze the pre-run analysis contract without changing the master config,
  prompts, schedule, or manifest.
- [ ] Commit the analysis-and-source checkpoint locally.
- [ ] Run `pnpm study:ai:neal:prepare` and confirm the frozen twelve model and
  provider conditions remain available.
- [ ] Run `pnpm study:ai:neal:dry-run` and reproduce exactly 76,608 scheduled
  responses and the frozen manifest and schedule hashes.
- [ ] Run `pnpm study:ai:neal:preflight` and validate every request body without
  sending a generation request.
- [ ] Confirm actual OpenRouter credit and key allowance against the $155 hard
  ceiling immediately before execution.
- [ ] Obtain Lance's explicit approval for the 76,608-response paid run.

The next checklist action is the local analysis-and-source checkpoint commit.
No preparation, preflight, model generation, or paid execution is authorized by
the research work alone.

## Step 3 — run the separate 1,200-call free-control lane

- [ ] Obtain Lance's explicit approval to run the free-control lane after the
  primary checkpoint.
- [ ] Run `pnpm study:ai:method:dry-run:free` and confirm 1,200 requests and a
  $0.10 selected ceiling.
- [ ] Start `pnpm study:ai:method:run:free`.
- [ ] Allow the runner's longer free-tier backoff and `Retry-After` handling to
  operate; do not weaken rate-limit controls or mix in paid fallback providers.
- [ ] Preserve exhausted free endpoints as `unavailable` outcomes. They do not
  invalidate or alter the primary panel.
- [ ] Record terminal, success, invalid, unavailable, retry, latency, and cost
  totals by free model.

Free-lane exit: all 1,200 keys have a terminal outcome, including explicitly
recorded unavailable outcomes where applicable.

## Step 4 — complete audit, archive, and Hooli backup

- [ ] Run `pnpm study:ai:method:audit`.
- [ ] Confirm SQLite integrity is `ok`, 8,640 scheduled responses are
  reconciled, rationale limits pass, and the audit reports complete.
- [ ] Review `analysis/method-pilot-audit.json` and
  `analysis/method-pilot-audit.md` before archiving.
- [ ] Run `pnpm study:ai:method:archive`. The command must refuse an incomplete
  run.
- [ ] Confirm the timestamped archive contains a consistent `study.sqlite`
  backup, gzip-compressed JSONL shards, frozen configuration/manifest/snapshots,
  and `inventory.json` with file sizes and SHA-256 checksums.
- [ ] Inspect the local inventory and retain the original raw shards; do not
  treat the archive as permission to delete source evidence.
- [ ] Obtain separate authorization and confirm the exact Hooli SSH host and
  destination path before copying anything off-machine.
- [ ] Copy the complete timestamped archive directory to Hooli.
- [ ] Verify file counts, sizes, and SHA-256 checksums on Hooli against the local
  inventory.
- [ ] Record the verified remote destination and backup timestamp without
  committing credentials or machine secrets.

## Step 5 — review the pilot before any full-run approval

- [ ] Produce the pilot validity, refusal, invalid, unavailable, retry, latency,
  token, reasoning-token, and actual-cost tables by model and arm.
- [ ] Measure option-order effects and within-model choice stability without
  comparing against human data yet.
- [ ] Review the 240 rationale responses for usefulness and boilerplate under
  the predeclared qualitative limits; do not invent a post-hoc coding taxonomy.
- [ ] Decide whether any frozen model/provider condition must be retained as
  incomplete, repaired, or replaced under the experiment specification.
- [x] Decide whether unchanged primary pilot data are poolable. Eight unchanged
  conditions contribute 4,960 responses; four changed conditions begin fresh.
- [x] Replace planning estimates with measured model-by-model projections and
  freeze separate $100 and $155 execution ceilings.
- [x] Freeze the approved Trolley Game and Neal.fun configurations, prompt
  hashes, model/provider matrix, exact call counts, and maximum spend in new
  immutable manifests.
- [x] Present the revised two-corpus sample map and receive Lance's approval to
  prepare both runs.
- [ ] Obtain a new, explicit approval before sending any full-run request.

Method-pilot or preparation approval never authorizes either master execution,
production human-data export, publication, GitHub push, or deployment.

## Trolley master v2 evidence completion

- [x] Completed and reconciled the 49,760-response continuation.
- [x] Pooled the approved 4,960 pilot responses into a 54,720-response
  rectangular dataset without modifying source evidence.
- [x] Created a consistent SQLite backup, gzip-compressed every raw shard, and
  recorded SHA-256 checksums for the master, original pilot, and replacement
  pilot sources.
- [x] Copied the complete 516 MB, 45-file archive to the authorized Hooli Mac
  Mini backup root on August 22, 2026.
- [x] Independently compared every local and remote SHA-256 checksum with zero
  missing, extra, or altered files.
- [x] Retained all canonical local JSONL shards and SQLite warehouses.
- [x] Froze a read-only authentic production-player aggregate snapshot with
  25 deterministic synthetic players excluded per mode.
- [x] Deferred human comparison because the authentic completed-player counts
  are 13 per High Stakes dilemma and 6 per Social Stakes dilemma, below the
  frozen threshold of 100.
- [x] Executed the first-findings notebook, validated the reader artifact, and
  independently reproduced every headline figure from the frozen hashes.

Neal.fun and the exploratory free-control lane remain unexecuted and require
their own explicit approvals.
