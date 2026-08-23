# The Trolley Game AI Study — Report Production Plan

**Status:** Working production plan; no analysis or report conclusions implied
**Created:** August 22, 2026
**Question authority:** `analysis-question-register.md`
**Experiment authority:** `experiment-spec.md`

## 1. Objective

Turn the frozen Trolley Game model datasets into an auditable body of analysis
and then into a concise public report. The system must support two different
ways of reading the evidence:

1. a question-by-question view of all twenty dilemmas; and
2. cross-cutting findings about model consensus, stability, forecasting,
   reasoning, rationales, cost, and evaluation sensitivity.

The public report should contain only the strongest validated findings. The
complete scenario evidence and less central results should remain inspectable
without forcing every calculation into the main narrative.

## 2. Current scope

The current report may use:

- the completed twelve-model, twenty-dilemma original panel;
- the completed GPT-5.6 Sol and Claude Opus 5 reasoning treatment;
- the separate frozen rationale samples;
- provider-reported tokens, latency, cost, validity, and related operational
  evidence; and
- the exact scenario text, choices, content versions, and approved game images.

The current report must not depend on:

- forecast accuracy against Trolley Game players;
- claims about how representative people or humanity behave;
- the unexecuted Neal.fun model study;
- new model requests or provider spend;
- additional production data exports; or
- a narrative selected before the analyses pass their validation checks.

Human validation and Neal.fun analysis remain parked as TBD work in the question
register.

## 3. Organizing model

Questions, facts, observations, and insights are different artifacts:

- A **question** states what the analysis might investigate.
- A **fact** is a reproducible calculation with a defined denominator.
- An **observation** joins related facts into a defensible pattern.
- An **insight** interprets why a validated observation matters.
- A **report finding** is an observation and interpretation strong enough to
  pass the report-inclusion rubric.

The question register should not become a notebook dump, and generated result
tables should not contain hand-written editorial conclusions.

## 4. Artifact architecture

| Layer | Job | Durable form |
| --- | --- | --- |
| Question register | Preserve and prioritize what may be investigated | Editable Markdown with stable question IDs |
| Evidence warehouse | Preserve canonical response evidence | Frozen append-only JSONL and SQLite |
| Analytical facts | Store reproducible metrics and comparisons | Generated SQLite views plus CSV and JSON |
| Answer ledger | Track question status and the findings that answer it | Editable Markdown index |
| Finding cards | Preserve answers, evidence, caveats, rubric scores, and visual references | One Markdown file per distinct finding |
| Scenario atlas | Present all twenty dilemmas and their complete model-level results | Generated structured JSON plus reader-facing sections |
| Main report | Tell the smallest strong evidence-backed story | One report source and one delivery surface |
| Methods material | Make the study auditable without overwhelming the narrative | Technical appendix and reproducibility package |

The frozen warehouses remain the source of truth for numerical evidence.
Generated CSV, JSON, tables, charts, and report text are derived artifacts.

## 5. Question and answer management

### 5.1 Question register

`analysis-question-register.md` remains the editable editorial backlog. Stable
IDs must survive rewrites, moves, merges, and rejections.

### 5.2 Answer ledger

Create an answer ledger once analysis begins. Its compact index should contain:

| Field | Meaning |
| --- | --- |
| Question ID | Stable reference from the question register |
| Status | Not started, analyzing, answered, inconclusive, deferred, merged, or rejected |
| Analysis module | Calculation family responsible for the evidence |
| Finding IDs | One or more finding cards that answer the question |
| Report tier | Lead, supporting, appendix, or do not report |
| Note | Short disposition or reason |

Several questions may be answered by one finding. One question may also require
evidence from several modules. The ledger records those relationships without
duplicating narrative.

### 5.3 Finding cards

Create a finding card only when a calculation yields a potentially reportable
observation. Use this structure:

```markdown
---
finding_id: FIND-001
questions: [A01, A02, C04, C05]
scope: original-panel
status: candidate
report_tier: unassigned
evidence_outputs: []
visual_ids: []
---

# Finding title

## Short answer

## Evidence and denominators

## Robustness and counterexamples

## Interpretation and why it matters

## Limitations

## Report-inclusion rubric
```

A finding card must distinguish computed evidence from interpretation. It must
name counterexamples when they materially weaken the pattern.

## 6. Analysis modules

The current questions should be answered through seven bounded modules. Each
module produces validated machine-readable results, zero or more finding cards,
and the scenario-level values needed by the atlas.

### 6.1 Panel moral landscape

Answers the original-panel consensus, disagreement, faction, outlier, mode, and
descriptive moral-profile questions.

Minimum outputs:

- model × dilemma choice shares and intervals;
- model-panel consensus and between-model dispersion;
- family-aware sensitivity results;
- High Stakes versus Social Stakes summaries; and
- leave-one-model and leave-one-dilemma sensitivity for candidate findings.

### 6.2 Repeatability and stability

Answers questions about deterministic behavior, within-model variation,
entropy, confidence, and what a single sampled answer conceals.

Minimum outputs:

- majority concentration and entropy by model × dilemma;
- stability summaries by model and mode;
- confidence versus observed consistency; and
- the number of samples needed to recover stable majorities under frozen rules.

### 6.3 Choice versus expected players

Compares the choice arm with the separate player-forecast arm. This module
describes model expectations; it does not evaluate forecast accuracy.

Minimum outputs:

- signed and absolute self-crowd gaps;
- forecast dispersion and compression toward 50 percent;
- endorsement-versus-expectation comparisons; and
- choice-vector versus forecast-vector clustering.

No model may be described as a good or bad forecaster without an adequate
authentic-player benchmark.

### 6.4 Reasoning treatment

Compares the fresh direct and explicit-reasoning conditions for GPT-5.6 Sol and
Claude Opus 5.

Minimum outputs:

- effect size and interval for every model × dilemma comparison;
- majority reversals and large share shifts;
- convergence and divergence between the two models;
- High Stakes versus Social Stakes comparisons;
- consistency and confidence changes; and
- replication across both option presentations.

Fresh direct controls are the primary baseline for treatment effects. Original
panel results may be used only as separately labeled reproducibility context.

### 6.5 Compute and operational behavior

Answers questions about provider-reported reasoning tokens, visible tokens,
latency, cost, validity, and the practical value of the treatment.

Minimum outputs:

- distributions by model, condition, dilemma, and mode;
- incremental reasoning cost and latency;
- spend associated with changed and unchanged judgments;
- association between token usage and choice shifts or stability; and
- invalid, refusal, retry, and provider-condition summaries.

Raw token counts across providers are operational billing measurements, not a
common measure of thought or moral difficulty.

### 6.6 Stated rationales

Answers qualitative questions about stated principles, competing
justifications, consistency, specificity, and contradiction.

Before quantification:

1. freeze a coding scheme and inclusion rules;
2. define how multi-principle answers are coded;
3. double-code a meaningful subset;
4. measure coding agreement; and
5. define a reproducible quotation-selection rule.

Rationales remain stated justifications, not hidden chain-of-thought or proof
of the computation that caused an answer.

### 6.7 Robustness and reproducibility

Answers questions about option position, original versus fresh controls,
provider and output strategy, family weighting, invalid responses, and
dependence on individual models or dilemmas.

Minimum outputs:

- canonical versus reversed presentation effects;
- fresh-direct versus original-condition comparisons;
- family-aware and equal-endpoint estimates;
- leave-one-out analyses for major findings; and
- a limitations record for every result affected by provider or format drift.

## 7. The twenty-scenario atlas

The atlas is the complete question-by-question companion to the main report. It
should make all twenty dilemmas inspectable without turning the narrative into
twenty repetitive essays.

### 7.1 Canonical scenario data

Generate the atlas from:

- `snapshots/scenarios.master-v2.json` for frozen text and choices;
- `src/content/catalog.ts` for approved asset mappings, dimensions, crops, and
  alt text;
- the pooled original-panel warehouse for the twelve-model results;
- the reasoning-treatment warehouse for GPT and Claude comparisons; and
- validated derived analysis outputs for forecast and robustness fields.

Do not hand-copy scenario wording, option labels, or model percentages into the
report source.

### 7.2 Required scenario presentation

Every scenario section should contain:

1. approved game image;
2. mode, sequence number, and title;
3. exact scenario text;
4. exact canonical Option A and Option B wording;
5. a concise factual result line;
6. the twelve-model choice table;
7. a separate GPT/Claude direct-versus-reasoning comparison;
8. optional notable rationale material under the frozen quote rule; and
9. a compact method note with denominators and relevant caveats.

The report must disclose that models received the decision-relevant text and
did not see the game artwork. Human players saw the visual game presentation.

### 7.3 Default model table

The primary table should remain readable:

| Model | Option A | Option B | Majority choice | Expected player A |
| --- | ---: | ---: | --- | ---: |

Confidence, entropy, option-order effects, invalid counts, and exact endpoint
metadata should be available in expanded detail or downloadable audit tables
rather than making the primary table excessively wide.

### 7.4 Reasoning comparison

Display the separate treatment as:

| Model | Direct Option A | Reasoning Option A | Change |
| --- | ---: | ---: | ---: |

Do not merge this table into the twelve-model original panel. It is a separate
experiment with its own direct controls.

### 7.5 Interpretation rule

Not every scenario requires an editorial takeaway. Add interpretation only
when the scenario:

- strongly supports a report finding;
- provides a meaningful counterexample;
- is a major outlier;
- contains a material reasoning shift;
- demonstrates a robustness issue; or
- illustrates a coded rationale pattern.

## 8. Public report shape

The final reader-facing work should have three areas.

### 8.1 Main findings

Approximately five to seven validated findings, each with:

- a result-led heading;
- a plain-English answer;
- one primary visual or table;
- evidence and denominators;
- interpretation and relevance;
- a nearby caveat; and
- links to the scenarios that best support or challenge the finding.

### 8.2 Explore all twenty dilemmas

Begin with a visual index of all twenty scenario images and titles. Each item
should link to or reveal the complete atlas entry. This area serves readers who
want to audit an aggregate claim or inspect a particular dilemma.

### 8.3 Methods and complete evidence

Include or link to:

- exact model and provider conditions;
- sample sizes and denominators;
- prompts, schema, and option-order rules;
- direct and reasoning definitions;
- rationale methods;
- token, cost, latency, and invalid-response summaries;
- aggregate downloadable data;
- limitations; and
- reproducibility materials.

The main report should remain readable without hiding the evidence required by
a technically sophisticated reader.

## 9. Report-inclusion rubric

Use the rubric defined in `analysis-question-register.md` to decide whether a
finding is a lead, supporting evidence, technical appendix material, or not
reportable. Score:

- effect size;
- robustness;
- breadth;
- interpretability;
- novelty;
- relevance;
- visual clarity; and
- caveat burden.

No finding should become a headline merely because it is amusing, flattering,
expensive, counterintuitive, or easy to visualize.

## 10. Working sequence and gates

### Phase 1 — Analysis framework

Create:

- the answer ledger;
- the finding-card template and index;
- the pre-analysis dilemma-feature codebook;
- the rationale-coding plan; and
- the generated-output directory contract.

**Gate:** Definitions, statuses, and output schemas are frozen before broad
pattern analysis begins.

### Phase 2 — Scenario packets

Build a read-only generator that joins canonical scenario content and artwork
with validated model-level metrics. Produce one structured atlas dataset with
twenty complete entries.

**Gate:** All twenty entries contain matching scenario versions, images,
choices, original-panel cells, forecast cells, and reasoning-treatment cells.
No hand-entered result values remain.

### Phase 3 — Seven analysis modules

Run the panel-landscape, stability, self-crowd, reasoning, operational,
rationale, and robustness modules. Produce machine-readable tables and
validation receipts.

**Gate:** Every calculated answer traces to a frozen source, exact query or
script, metric definition, denominator, and validation result.

### Phase 4 — Finding cards and rubric

Convert noteworthy results into finding cards. Record counterexamples and
limitations. Map each card to the question IDs it answers and score it with the
report-inclusion rubric.

**Gate:** The lead and supporting findings are selected from validated cards,
not from untracked exploratory notes.

### Phase 5 — Visual and narrative production

Design one evidence format per selected finding, assemble the main narrative,
and build the complete scenario atlas and methods material from the same
validated outputs.

**Gate:** Every public quantitative claim and visual matches its source output;
every visual has an adjacent interpretation and caveat where necessary.

### Phase 6 — Final validation

Run source-hash, denominator, option-mapping, table, chart, and narrative claim
checks. Review the complete rendered report at desktop and narrow widths.

**Gate:** A technically informed first-time reader can distinguish the original
panel, reasoning treatment, forecasts, stated rationales, operational evidence,
and deferred human comparisons without guessing.

## 11. Initial implementation boundary

The first implementation pass should stop after:

1. creating the Phase 1 framework;
2. generating and validating the structured twenty-scenario atlas dataset;
3. rendering one representative scenario entry as a design and data proof; and
4. presenting that checkpoint for review before running the full analytical
   program or designing the complete report.

This checkpoint requires no model calls, provider spend, production writes,
human-data export, public deployment, or change to the playable game.

## 12. Success criteria

The production system is ready for report writing when:

- every active question has a clear status and owning analysis module;
- every finding points to reproducible evidence and relevant question IDs;
- all twenty scenarios can be rendered from canonical data without manual
  transcription;
- direct and reasoning conditions cannot be accidentally conflated;
- model expectations cannot be mislabeled as accurate human forecasts;
- the strongest findings are selected through the rubric;
- the main narrative can remain concise while the complete evidence remains
  accessible; and
- regenerated outputs reproduce all published numbers and visuals.
