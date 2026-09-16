# Fable 5.1 and GPT-6 Astra Choice Extension Plan

**Status:** v3 full extension complete and reconciled<br>
**Created:** September 12, 2026<br>
**Prepared:** September 15, 2026<br>
**Experiment authority:** `experiment-spec.md`<br>
**Runner authority:** `README.md`

## Objective

Add Claude Fable 5.1 and GPT-6 Astra to the Trolley Game study's direct-choice
evidence. Run the same twenty dilemmas and preserve the original option-order
control. This extension does not include player forecasts, requested
rationales, or a separate reasoning treatment.

## Frozen design

- Two models.
- Twenty canonical dilemmas.
- 200 independent direct-choice responses per model and dilemma.
- 100 responses in canonical option order and 100 in reversed option order.
- One fresh request for every response, with no conversation history.
- The original direct-choice prompt, response schema, semantic option mapping,
  and validity rules. The Azure endpoints do not advertise a temperature
  parameter, so the runner does not send one.
- A deterministic randomized schedule that guarantees the 100/100 order split.
- Exact versioned model identifiers and compatible provider routes frozen before
  execution. Do not use moving aliases.
- One new study version with append-only raw evidence. Do not overwrite or pool
  the original twelve-model run silently.

**Target:** 8,000 terminal logical responses.

Both models currently require reasoning. The extension freezes medium reasoning
for both models and uses it for every request. Do not describe this extension
as a reasoning-off condition.

## Cost envelope

The closest historical comparison is the completed 4,000-response
reasoning-enabled choice condition for each predecessor model. Repricing those
observed workloads at current Fable 5.1 and GPT-6 Astra rates produces this
planning range:

| Execution mode | Expected API spend | Hard ceiling |
| --- | ---: | ---: |
| Standard | $56-$60 | $75 |
| Batch, if compatible | $28-$30 | $40 |

The hard ceiling includes room for compatibility requests, invalid outputs,
and bounded retries. The runner must stop before crossing the selected lane
ceiling.

Credit balance is a readiness gate, not execution approval. The live balance
after the completed v3 extension was $42.191957 on September 15, 2026. The run
finished below its $75 hard ceiling.

## Readiness gates

Complete these steps before requesting run authorization:

1. [x] Create a new versioned configuration and manifest for the two-model,
   choice-only extension.
2. [x] Snapshot current model pricing, supported parameters, reasoning controls,
   exact provider endpoints, and data-retention terms.
3. [x] Run an unpaid preflight that builds and validates every scheduled
   request body without sending inference requests.
4. [x] Run the frozen eight-request paid compatibility gate for both models and both option
   orders. Confirm structured-output validity, returned model identity,
   semantic option mapping, reasoning settings, token limits, and recorded
   usage.
5. [x] Use the compatibility sample to confirm or lower the $75 standard or $40
   batch ceiling.
6. [x] Dry-run the complete 8,000-request schedule and record its manifest and
   schedule hashes.
7. [x] Confirm the live OpenRouter balance exceeds the selected hard ceiling.
8. [x] Obtain Lance's explicit authorization for the paid compatibility gate.
9. [x] After the gate passes, obtain Lance's explicit authorization for the
   remaining paid run.

The first eight requests in the frozen schedule are the compatibility gate:
two models, two dilemmas, and both option orders. Successful gate responses
remain part of the final 8,000-response extension.

## Compatibility gate result

The September 15 gate stopped after OpenRouter applied its live data-policy
filter:

- GPT-6 Astra returned four valid Azure responses across both dilemmas and both
  option orders for $0.015070 total.
- Claude Fable 5.1 returned four unbilled HTTP 404 routing errors. OpenRouter's
  live ZDR registry currently lists no endpoint for this model.
- No remaining requests were started.
- The four Astra responses and four Fable errors remain preserved in append-only
  raw evidence and in the rebuilt SQLite database.

The public provider policy was insufficient to establish endpoint-level ZDR.
Preparation and authenticated preflight now check OpenRouter's endpoint-level
ZDR registry directly, and both paid commands run that preflight before they
can send requests.

The next decision is either to wait for a Fable 5.1 ZDR endpoint or create a new
study version that permits a specifically reviewed non-ZDR Fable endpoint. Do
not resume this v1 manifest.

### v2 gate

The separately frozen v2 gate pinned both models to Azure, denied provider data
collection for Fable without asserting unavailable ZDR, and retained ZDR for
Astra. It completed eight requests for $0.053200 with no routing or identity
mismatch:

- GPT-6 Astra returned four valid choices across both dilemmas and option
  orders.
- Claude Fable 5.1 returned four readable choices, but none matched the frozen
  response contract. It used `Option 1` or `Option 2` instead of `option_1` or
  `option_2`, omitted `confidence`, and sometimes added explanation fields or
  Markdown despite the advertised JSON-schema support.
- All terminal records remain in the v2 append-only raw evidence and rebuilt
  SQLite database.
- No remaining requests were started.

Do not normalize or pool the four v2 Fable outputs, and do not resume the v2
manifest.

### v3 gate

The v3 configuration kept Astra's successful JSON-schema contract unchanged
and switched only Fable to the existing strict flat JSON-object instruction.
The September 15 gate passed:

- 8/8 schema-valid responses with one attempt each.
- Four valid Fable choices and four valid Astra choices.
- Both selected dilemmas and both option orders represented once per model.
- Exact requested model IDs and Azure provider identity returned on every call.
- No missing usage, per-response cost breach, retry, or identity mismatch.
- $0.035280 total recorded spend: $0.018760 for Fable and $0.016520 for Astra.

The gate responses remain the first eight records in the final 8,000-response
extension. The gate command is audit-only to prevent accidental repetition.

## Full extension result

The authorized v3 run completed and passed full reconciliation:

- 8,000 terminal logical responses and 8,002 append-only attempts.
- 7,998 valid choices and two GPT-6 Astra content-filter refusals.
- Claude Fable 5.1: 4,000 terminal responses, all valid, for $19.622000.
- GPT-6 Astra: 4,000 terminal responses, 3,998 valid and two refusals, for
  $21.229650.
- Forty complete model-dilemma cells, each with 200 terminal responses.
- Every cell contains exactly 100 canonical-order and 100 reversed-order
  responses.
- One zero-cost Azure abort and one zero-cost transport error were retried with
  their original append-only attempt evidence preserved.
- No final invalid output, unavailable response, identity mismatch, duplicate
  terminal key, missing usage, or per-response cost breach.
- Total recorded spend: $40.851650.
- OpenRouter balance after completion: $42.191957.

The two refusals remain in their scheduled cells and use the valid-response
denominator for analysis. They were not retried because a provider content
filter is a substantive terminal outcome rather than an operational failure.

## Execution and reconciliation

- Run only the authorized choice lane.
- Preserve completed logical keys so interrupted runs resume without repeating
  successful requests.
- Monitor response count, model and provider identity, validity, retries,
  latency, token use, and accumulated cost.
- Stop on an identity mismatch, incompatible output pattern, configuration
  drift, or projected ceiling breach.
- Reconcile exactly 4,000 terminal responses per model and exactly 200 per
  model-dilemma cell.
- Verify every cell contains 100 canonical-order and 100 reversed-order
  responses.
- Preserve invalid outputs and bounded retry evidence rather than deleting
  them.
- Produce a short completion summary and machine-readable operational totals
  before updating any public analysis or microsite copy.

## Explicitly outside this run

- Player forecasts.
- Requested rationales.
- A direct-versus-reasoning comparison.
- A low-versus-high reasoning experiment.
- Automatic revision or publication of existing findings, charts, stories, or
  model profiles.

## Post-run analysis checkpoint

The September 15 post-run sequence is complete through editorial assessment:

1. **Local evidence archive:** Complete and verified. The timestamped package
   is `runs/ai-trolley-fable-astra-choice-extension-v3/archives/2026-09-15T17-59-34-592Z`.
   Its 26-file inventory totals 96,314,901 bytes. Every recorded size and
   SHA-256 hash matched, every gzip stream tested successfully, and all three
   archived SQLite databases returned `PRAGMA integrity_check = ok`.
2. **Versioned analysis:** Complete in
   `analysis/generated/fable-astra-extension-v1/` with a narrative summary in
   `analysis/fable-astra-choice-extension-analysis-v1.md`.
3. **Independent calculation validation:** Passed. The machine-readable result
   is `analysis/generated/fable-astra-extension-v1/validation.json`.
4. **Eight-story editorial impact assessment:** Complete in
   `analysis/fable-astra-extension-editorial-impact.md`.
5. **Public report layering:** Complete on the selected surfaces. The original
   twelve-model findings remain intact, with the extension identified separately
   on the Study homepage, Findings index, Frontier Four page, Methods page, and
   the five stories the newer results could directly inform.

The verified archive currently lives inside the local ignored run directory.
An off-machine copy needs an explicitly selected destination; no remote target
was inferred during this checkpoint.
