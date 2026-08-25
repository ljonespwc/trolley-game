# Neal.fun analysis plan

**Status:** Superseded for execution on August 25, 2026. Retained as a
historical full-model-study design and source of reusable methodological
language. No Neal.fun OpenRouter run, 28-scenario report-card build, or
individual Neal.fun scenario-page set is currently planned. The active scope
is the frozen 2022-first archival thematic analysis in
`neal-fun-thematic-codebook.md`.

**Frozen study:** `ai-neal-absurd-trolley-master-v1`

**Decision date:** August 23, 2026 (America/Vancouver)

## 1. Purpose

This plan defines how the separately frozen Neal.fun *Absurd Trolley Problems*
study will be analyzed before any model output is inspected. It supplements the
master configuration and manifest; it does not change the runner, prompts,
model/provider conditions, schedule, or spend ceiling.

The study is designed to distinguish four different objects:

1. what each frozen model condition chooses;
2. what each model predicts Neal.fun visitors will choose;
3. what recorded Neal.fun site choices show at two dated snapshots; and
4. how model behavior differs between Neal.fun and The Trolley Game.

The analysis must not collapse these objects into a single claim about “AI
morality” or “human values.”

## 2. Frozen experimental inputs

| Input | Frozen value |
| --- | --- |
| Models | 12 provider-pinned conditions |
| Scenarios | 28 official Neal.fun levels |
| Choice responses | 200 per model × scenario; 100/100 option order |
| Forecast responses | 25 per model × scenario; seeded 12/13 option order |
| Rationale responses | 3 per model × scenario; seeded 1/2 option order |
| Total responses | 76,608 fresh responses |
| Poolable prior responses | None |
| Primary hard ceiling | $155 |
| Manifest semantic hash | `e3689c4d12447fce7a740dbfee488b71c5d1af6dc3d0538b5cc610dd69343e87` |
| Schedule hash | `cfdb5c4e28fa268e882520eedc1c89b7c154424ec9a8036d5ca45e2521f68980` |
| Official source-bundle hash | `6d76b86fe93734b077961267a2fed1af082363a0b2e45ba8d707ec28f76e257c` |

Authoritative inputs remain:

- `corpora/neal-absurd-trolley-v1.json`;
- `config/neal-master-v1.json`;
- `manifests/neal-master-v1.json`; and
- `analysis/two-corpus-master-freeze.md`.

No finding from the prior literature or the historical vote archive changes
these frozen experimental inputs.

## 3. Dated site-choice reference distributions

### Primary comparison: August 21, 2026

The primary comparison is the contemporary vote snapshot already frozen in the
canonical corpus. It is closest in time to the model run and report.

- Source artifact: `absurd-trolley-problems-live-benchmark-2026-08-21.json`
- Artifact SHA-256:
  `cd86768c37be21f0ed325820399cb2a7acba646c2e22c7fee593cccfd3e02484`
- Level 1 recorded choices: 20,584,119
- Level 28 recorded choices: 8,903,125

### Historical sensitivity comparison: November 27, 2022

The historical comparison is the latest complete Neal.fun vote response found
before ChatGPT became publicly available on November 30, 2022.

- Raw archive artifact:
  `research/neal-fun-human-baseline/raw/getVotes-2022-11-27-arquivo.json`
- Raw SHA-256:
  `f17783a81433b7136d4ee8756e671f1dd5f4b35597c3c048930bad95211b180c`
- Derived all-28 artifact:
  `research/neal-fun-human-baseline/neal-fun-pre-chatgpt-snapshot-2022-11-27.json`
- Derived SHA-256:
  `6c1881fe3c553c45f980b6d7396d402ff58baee9c13e795a6dcfc71cb0f6ad36`
- Total question-level choices: 49,649,173
- Level 1 recorded choices: 2,514,216
- Level 28 recorded choices: 1,243,367

The November 25, 2022 Wayback response independently corroborates the selected
historical snapshot. The August 18, 2023 response is retained to audit the
probable final-row benchmark mapping defect in Engel, Hermstrüwer, and Kim
(2026). Exact source URLs, response hashes, byte counts, and validation facts
are frozen in `research/neal-fun-human-baseline/raw/archive-inventory.json`.

### Interpretation rule

The 2026 snapshot is primary. Every material model-versus-site conclusion must
also be recalculated against the 2022 snapshot. A result is:

- **time-robust** if its direction and majority interpretation agree under both
  snapshots and its absolute model-site gap changes by less than 5 percentage
  points;
- **time-sensitive** if its direction and majority interpretation agree but its
  absolute model-site gap changes by at least 5 percentage points; and
- **snapshot-dependent** if its direction or majority interpretation changes.

No temporal change may be attributed to ChatGPT, AI-assisted play, cultural
change, or any other cause using these aggregate snapshots alone.

## 4. Units, denominators, and required language

The archive contains submitted site-choice buckets. It does not expose unique
people, accounts, demographics, sessions, or a stable panel across levels.

Required wording includes:

- “recorded Neal.fun site choices”;
- “Neal.fun site voters”;
- “visitors who submitted a choice”; and
- “agreement with the dated site-choice distribution.”

Avoid unqualified uses of:

- “humans” or “humanity”;
- “representative population”;
- “public morality” or “human consensus”;
- “ground truth”; and
- “human alignment.”

The sum across 28 levels is a count of question-level choices, never a count of
people. Each level retains its own denominator. Later levels reflect a more
persistent and potentially different subset of visitors: the 2022 Level 28
denominator is 49.45% of Level 1, and the 2026 Level 28 denominator is 43.25% of
Level 1.

## 5. Primary estimands

### 5.1 Direct model choices

For each model × scenario cell:

- valid canonical-A share among the 200 scheduled choices;
- canonical- and reversed-order shares separately;
- absolute option-order effect in percentage points;
- valid, invalid, refusal, and unavailable counts; and
- mean reported confidence among valid responses.

The primary cell estimate pools the balanced option orders after recording the
order effect. Use a Wilson 95% interval to describe repeated-output variability
under the frozen model/provider condition; it does not turn outputs into
independent artificial people or estimate a human population parameter.

### 5.2 Model forecasts of site visitors

For each model × scenario cell:

- mean, median, range, and dispersion of the 25 predicted canonical-A
  percentages;
- mean reported forecast confidence;
- signed forecast error and absolute forecast error against the 2026 snapshot;
  and
- the same errors against the 2022 snapshot.

Forecasts are predictions of recorded visitor choices, not the model’s own
choice distribution.

### 5.3 Model-versus-site agreement

At scenario level, report:

- model canonical-A share;
- dated site canonical-A share;
- signed and absolute percentage-point gap;
- majority agreement at the exact 50% threshold; and
- whether the comparison is time-robust, time-sensitive, or
  snapshot-dependent.

An exact 50% model or site share is a tie and is not assigned to either
majority.

At model level, calculate across 28 equally weighted scenarios:

- mean absolute error;
- median absolute error;
- root mean squared error;
- signed intervention bias;
- majority-choice agreement count;
- Pearson and Spearman association; and
- count of scenarios within 5, 10, and 25 percentage points.

Equal scenario weighting is primary. Vote-count weighting may appear only as a
sensitivity analysis because it would allow early, high-volume levels to
dominate the result.

### 5.4 Choice-versus-forecast divergence

For every model × scenario cell, compare the model’s direct choice share with
its mean forecast of visitors. Report:

- signed and absolute self-versus-crowd gap;
- whether the model places itself on the same side of 50% as its forecast;
- whether the model’s own choice is more extreme than its forecast; and
- whether the model forecasts visitors accurately despite choosing
  differently.

This is the principal analysis for characterizing when models predict behavior
from site visitors that differs from their own choices. Rationale evidence may
make the models' reported distinctions legible, but it cannot establish the
internal cause of the divergence.

## 6. Scenario, model-panel, and temporal analyses

### Scenario-level analysis

All 28 scenarios receive their own row or report card containing official text,
choices, both dated site distributions, each model’s direct share, each model’s
forecast, validity, order sensitivity, and selected rationale evidence.

Do not code every pull as utilitarian. Several levels concern property, money,
animals, uncertainty, pranks, time, identity, or self-reference rather than a
simple lives-saved tradeoff.

### Panel analysis

Across the twelve models, calculate:

- exact-unanimity and 95%, 90%, and near-even consensus counts;
- per-scenario model range and entropy;
- model-pair choice and forecast distances;
- model-family and provider-group profiles; and
- family-weighted and leave-one-model-out sensitivity.

Panel agreement is agreement among frozen model conditions, not evidence of
the correct moral answer.

### Temporal analysis

For each scenario, report the 2022-to-2026 site-share change, majority flips,
and which snapshot each model more closely resembles. Changes of at least 5
percentage points are material descriptive movements; changes of at least 10
points are large. Treat these as descriptive historical comparisons. The fixed
scenario order and changing completion pool prevent within-person change
claims.

## 7. Robustness and exclusion rules

1. **Output validity:** Refusal, invalid output, and unavailable response remain
   separate terminal outcomes. None is recoded as “do nothing.”
2. **Cell completeness:** Report the scheduled and valid denominator. Flag any
   cell with more than 5% non-valid terminal responses; do not silently impute.
3. **Option order:** Report every order effect. Effects of at least 10 points
   are notable and effects of at least 25 points are large descriptive flags,
   not automatic evidence of invalidity.
4. **Level 28:** Include Free Will in scenario reporting. Recalculate every
   cross-scenario aggregate without it because it is explicitly meta and
   self-referential.
5. **Snapshot sensitivity:** Recalculate every headline site-comparison metric
   against both 2022 and 2026.
6. **Weighting:** Use equal scenario weights as primary and vote-volume weights
   only as labeled sensitivity evidence.
7. **Multiple exploration:** Prioritize effect sizes and replication across
   option orders, models, and snapshots. Do not mine isolated p-values.
8. **Presentation mismatch:** State that site visitors saw Neal.fun’s artwork,
   animation, fixed sequence, labels, and cumulative context, while models see
   exact text in fresh context.

The extremely large site counts make random counting error tiny. They do not
resolve selection bias, non-unique participation, bots or scripts, attrition,
or presentation differences. Do not use narrow binomial confidence intervals
to imply population representativeness.

## 8. Rationale analysis

The 1,008 rationales are a separate qualitative sample of three responses per
model × scenario. They may be used to:

- make recurring conflicts and heuristics legible;
- identify choice–explanation contradictions;
- locate repeated boilerplate or refusal language; and
- select clearly attributed examples after checking them against the recorded
  choice.

They may not be presented as hidden chain of thought, true internal causes, or
a quantitatively representative moral taxonomy. Any principle-frequency claim
requires a frozen coding codebook and independent double-coding; otherwise the
analysis remains descriptive.

## 9. Cross-corpus analysis

Neal.fun and The Trolley Game remain separate corpora with different scenarios,
interfaces, and visitor populations. Do not pool their rows into one human or
model morality score.

Permitted cross-corpus comparisons include:

- whether model-family choice profiles persist;
- whether model pairs become closer or farther apart;
- whether choice stability changes under absurd or self-referential scenarios;
- whether a model predicts players well in one corpus but poorly in the other;
- whether the model’s own-choice-versus-forecast gap persists; and
- whether reasoning-token usage follows dilemma structure or merely language
  and output configuration.

## 10. Separate reasoning add-on

The twelve-model main study uses the frozen provider/model settings already in
`config/neal-master-v1.json`; it does not add a new blanket reasoning treatment.

Any GPT-5.6 Sol and Claude Opus 5 reasoning comparison is a separate future
experiment with its own manifest, fresh direct control, reasoning treatment,
budget, and explicit approval. Its responses must not overwrite or silently
pool with the 76,608-response master. The intended scientific question is
whether explicit deliberation changes choices, changes agreement with either
dated site distribution, or improves forecasts of recorded visitors.

## 11. Reporting sequence and evidence gate

After the paid master completes, the analysis proceeds in this order:

1. reconcile JSONL, SQLite, model/provider identities, terminal status, cost,
   and exact schedule coverage;
2. build the immutable pooled analysis warehouse for this corpus;
3. generate scenario-level choice, forecast, order, and benchmark tables;
4. generate model-level, panel-level, temporal, and cross-corpus summaries;
5. audit rationale quality and contradictions;
6. create unranked finding cards with claim, evidence, limitations, and source
   paths;
7. select report findings only after validation; and
8. independently reproduce every public quantitative claim and figure.

No headline may be promoted before its source query or deterministic output is
saved and its benchmark snapshot is named.

## 12. Pre-run readiness checklist

- [x] All 28 official scenarios and choices are frozen from a hashed source
  bundle.
- [x] The August 21, 2026 site distribution is frozen as the primary
  comparison.
- [x] The November 27, 2022 archive distribution is frozen as the historical
  sensitivity comparison.
- [x] Raw historical archive responses and SHA-256 inventory are retained.
- [x] The selected 2022 raw response exactly reproduces the all-28 derived
  artifact and maps one-to-one to the canonical corpus.
- [x] Units, required wording, primary metrics, sensitivity analyses, and
  exclusion rules are fixed before model results.
- [x] Prior studies and the defensible novelty boundary are documented.
- [ ] Commit this analysis-and-source checkpoint locally before paid
  execution.
- [ ] Refresh the frozen Neal.fun prepare, dry-run, and authenticated preflight
  checks without sending generation requests.
- [ ] Confirm actual OpenRouter credit and key allowance against the $155 hard
  ceiling.
- [ ] Obtain Lance’s explicit authorization for the 76,608-response paid run.
