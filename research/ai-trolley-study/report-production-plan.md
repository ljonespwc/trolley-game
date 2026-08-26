# The Trolley Game AI Study — Report Production Plan

**Status:** Focused Checkpoint 4B meta-analysis complete; ready to revise the
Checkpoint 5 story and visual plan
**Created:** August 22, 2026
**Last updated:** August 25, 2026
**Current checkpoint:** Review the focused meta-analysis in
`analysis/checkpoint-4b-focused-meta-analysis.md`; all twenty Scenario Atlas
pages are complete and committed in `8fdc642`
**Question authority:** `analysis-question-register.md`
**Experiment authority:** `experiment-spec.md`
**Microsite coordination checklist:** `microsite-production-checklist.md`
**Microsite visual direction:** `microsite-visual-brief.md`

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

The reader-facing report should support a two-speed reading experience:

1. a forceful opening that communicates the primary findings; and
2. a broader, linked findings index that lets an interested reader scan the
   secondary and tertiary stories without turning the opening into a catalogue.

The second layer is not a quota. It must not repeat the same conclusion under
several headlines merely to create a larger inventory.

**Scenario Atlas approval:** Lance approved and locked all twenty scenario
pages on August 25, 2026. Subsequent report work may link to and quote those
pages but must not regenerate or structurally revise them without a new
explicit request.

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
- the superseded Neal.fun model study or any unexecuted Neal.fun model output;
- new model requests or provider spend;
- additional production data exports; or
- a narrative selected before the analyses pass their validation checks.

Human validation remains parked as TBD work in the question register. The
frozen Neal.fun thematic codebook may supply bounded archival context from the
2022 site-choice snapshot, with 2026 as a sensitivity comparison. It must not
be pooled with Trolley Game evidence or presented as a Neal.fun model study.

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
| Findings index | Make primary, secondary, and tertiary findings discoverable through concise reader-facing entries | Generated index data linked to stable finding IDs |
| Frontier Four profiles | Compare the four U.S. frontier conditions through one shared evidence order | Generated profile summaries plus one overview and four reader-facing profiles |
| Scenario atlas | Present all twenty dilemmas and their complete model-level results | Generated structured JSON plus reader-facing sections |
| Main report | Tell the smallest strong evidence-backed story | One report source and one delivery surface |
| Methods material | Make the study auditable without overwhelming the narrative | Methods and reproducibility section |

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
| Report tier | Primary, secondary, or tertiary |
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
index_eligible: unassigned
index_theme: unassigned
reader_heading: ""
index_summary: ""
index_key_stat: ""
related_scenarios: []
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

The current questions should be answered through eight bounded modules. Each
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

For the public report, rationales should be used as selected illustrations, not
as a comprehensive rationale table and not as quantitative evidence about the
prevalence of moral principles. A rationale may appear when it makes a genuine
model disagreement or a reasoning-treatment shift easier to understand. Its
source record must remain attached to its model, dilemma, condition, and stored
choice even when the reader-facing scenario card omits model attribution. Any
contradiction between the text and stored choice must be disclosed or the
quotation excluded.

The default public treatment is therefore:

- a small number of contrasting quotations in relevant finding sections;
- one compact rationale section on every scenario page, placed after the model
  table and organized into two cards using the exact choice names;
- only the section heading `How the models explained their choices` above the
  cards; do not repeat or summarize the scenario there;
- up to five complete, meaningfully distinct quotations for each choice, with
  no more than one quotation from the same model on a side;
- fewer than five quotations whenever the eligible responses are repetitive or
  sparse; never pad a card with near-duplicates and never split one response
  into multiple quotations;
- a quiet empty state inside the choice card when no eligible rationale supports
  that choice;
- choice names in the established pale gold, with `rationale` kept at the same
  size in regular white text;
- the choice cards as the only containers: no per-row rationale controls,
  nested quote boxes, repeated vertical accent bars, or quote dividers;
- a short note in the scenario's existing method list explaining that each
  model supplied three separate rationale responses;
- no claim that a rationale exposes a model's hidden internal reasoning; and
- no quantitative moral-principle coding unless the independent double-coding
  gate above is completed.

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

### 6.8 Frontier Four profiles

Builds a comparable public profile for Claude Opus 5, GPT-5.6 Sol, Gemini 3.1
Pro Preview, and Grok 4.6 from the already frozen evidence. This module is a
drill-down on the U.S. frontier result, not a new model run and not a vendor
ranking.

Minimum outputs:

- a four-model × twenty-dilemma choice and majority matrix;
- one twenty-dilemma choice fingerprint per model;
- own-choice versus AI-predicted-human gaps, opposite-majority cases, and the
  largest scenario-level divergences per model;
- each model's breaks from the other three and from the full panel;
- decisiveness, repeatability, and pair-distance comparisons;
- scenario and rationale candidates that make distinctive patterns legible;
- matched direct-versus-added-reasoning summaries for Claude Opus 5 and
  GPT-5.6 Sol only; and
- robustness, counterexample, exact-condition, and snapshot-language fields
  required by every profile.

The module must produce validated machine-readable profile summaries before
the individual pages are written. A profile describes one frozen study
condition. It must not imply a timeless model personality, a company-wide moral
position, or moral quality from decisiveness.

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
2. the scenario title without a proof label, mode eyebrow, or other internal
   production chrome;
3. exact scenario text placed directly below the image;
4. non-interactive representations of the two live game choice cards, using
   the exact short and full choice copy but no Option A or Option B labels;
5. concise, conversational commentary about what is interesting in the result;
6. the twelve-model choice table;
7. reasoning-treatment commentary or a compact table annotation only when it
   clarifies the result;
8. the two-card rationale treatment defined in Section 6.6; and
9. short, human-readable sample and method notes after the evidence they
   qualify.

The report must disclose that models received the decision-relevant text and
did not see the game artwork. Human players saw the visual game presentation.
Visible notes should use ordinary reader language, avoid internal hashes and
condition IDs, and target roughly a grade-seven or grade-eight reading level.

The scenario text should use the full content width and be substantially more
prominent than ordinary body copy. It must not sit inside a narrower text
measure while the image, choice cards, observation, and table extend farther
across the page. The choice cards should grow from their exact copy and share a
balanced row height; do not impose a fixed minimum height that creates empty
space for short choices.

Reader-facing paragraphs inside the scenario, observation, and notes areas
should wrap fluidly across their full containers. A narrower reading measure
may be used elsewhere in the report only when it is deliberate and visually
aligned with the surrounding material.

Scenario commentary has an editorial job, not a methods job. It should be
compelling, nuanced, and conversational. Do not insert caveats, experiment
setup, or provider terminology into the commentary itself; put necessary
qualification in the table note or the short methods footer.

The commentary should sound human-written and make the interesting part easy
to grasp on the first read. Lead with the concrete surprise, disagreement, or
pattern; use ordinary words and specific model or choice names; and avoid
academic throat-clearing, generic report language, or a mechanical recital of
the table. Follow the punctuation standard in
`report-public-voice-and-finding-template.md`, including its no-em-dash and
ellipsis-spacing rules.

For number style inside observation callouts, spell out whole-number model
counts from one through twelve in both headings and paragraphs. Use numerals
for percentages, decimals, ratios, currency, token counts, and other measured
values. Keep tables and method notes numeric, and never mix written and numeric
forms for model counts within the same observation.

### 7.3 Default model table

The primary table should remain readable:

| Model | Exact choice name | Exact choice name | Chose most often |
| --- | ---: | ---: | --- |

Use the exact scenario choice names rather than generic Option A and Option B
headers. Label the first column `Model`, not `Model condition`. Group rows by the
existing public panel categories—US frontier, Chinese frontier, European
frontier, and open-weight models—with alphabetical order inside each group.

On narrow screens, each model row must become a stacked, labelled block rather
than a horizontally scrolling table. Confidence, entropy, exact endpoint
metadata, and other audit fields should remain in expanded detail or
downloadable evidence rather than making the primary table excessively wide.

Place one plain-language notes section below the table. It should include the
total number of requests, the per-model sample, the usable `n` when invalid
replies exist, a simple explanation of choice-order balancing, and the short
artwork boundary. Use a compact full-width bullet list rather than separate
paragraphs or a horizontal divider between sample and method notes. Do not add
a bullet that merely tells readers which other report analyses are absent from
the scenario page.

Model forecasts of human choices belong in the same scenario row as the model's
own choices because the comparison is model-specific and scenario-specific.
Use a quiet second line labelled `AI-predicted human choices` beneath the model
name, with the corresponding percentages and predicted majority directly below
the model's own results. Keep the model's results white and the human forecast
blue. When the two majorities differ, use the approved green text-and-glow
treatment on the predicted majority without shifting its left alignment. State
the separate forecast sample size in the notes below the table. These are model
predictions, not measured human responses or forecast-accuracy results.

### 7.4 Reasoning comparison

Do not render a separate reasoning table when the treatment changed neither
frontier model on a scenario. Mention the unchanged result in the natural
commentary only when it adds something worth knowing.

When reasoning produced a material shift, add a compact, clearly labelled note
to the affected model row or immediately after the table. The annotation must
show the direct and reasoning choice names or shares without implying that the
reasoning treatment was part of the twelve-model original panel. A material
shift may also become part of the main commentary when it is central to why the
scenario is interesting.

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

The report is for technically informed general readers, including AI
practitioners and researchers who may want to inspect the evidence. It should
read like a clear public investigation rather than an academic paper or a
dashboard. The top-level structure is answer-first, while the evidence remains
auditable.

### 8.1 Opening: the primary conclusions

The opening should contain:

1. a short technical summary stating the main result in plain language;
2. the selected primary conclusions, written as declarative result-led
   headings; and
3. one hero visual that makes the central pattern understandable before the
   reader encounters methodological detail.

The hero visual should support the lead claim across a meaningful share of the
dataset, remain legible in roughly fifteen seconds, and avoid implying a moral
ranking or human comparison that the data cannot support. Its subject should be
chosen only after Checkpoint 4 scoring; the current plan does not prejudge
whether the strongest synthesis is model disagreement, choice-versus-forecast
moderation, or reasoning sensitivity.

Each opening conclusion should link to its full finding section and to the
scenarios that most strongly support or challenge it.

### 8.2 Explore the findings: a linked visual and text index

Immediately after the opening, provide a concise index of the report's
validated findings. The index should include the primary findings followed by
distinct secondary and tertiary stories drawn from the cross-cutting analyses
and especially revealing scenario-level results.

Every index entry should contain:

- a compelling, accurate reader-facing heading;
- a one- or two-sentence takeaway;
- one key number or small evidence visual when it materially improves
  understanding;
- a plain-language scope or robustness cue;
- a link to the full finding section; and
- links to the most relevant scenario entries.

Reader-facing headings are editorial aliases; stable `FIND-*` IDs remain the
internal join key. The index should be grouped by a small number of meaningful
themes, provisionally:

- how models chose;
- what models expected players to choose;
- what explicit reasoning changed;
- where evaluation configuration and compute mattered; and
- dilemma-level edge cases and counterexamples.

This should be a text-first reading aid, not a wall of dashboard cards. Use a
single column on narrow screens and at most two columns when the entries remain
readable. Avoid decorative pills, eyebrow labels, and miniature charts that do
not communicate evidence.

### 8.3 Main narrative chapters

The primary findings should then form a short sequence of result-led chapters.
Each chapter should combine related findings rather than repeat the index. A
chapter must include:

- a direct claim;
- visual or tabular evidence;
- an adjacent plain-English interpretation;
- the relevant denominator and comparison basis;
- a nearby limitation or robustness result; and
- links into the scenario atlas.

Secondary and tertiary findings can use shorter anchored sections while
remaining visible in the reader index. The methods material carries audit
detail, but no validated finding is hidden in a separate appendix or discarded
into an omit pile.

### 8.4 Explore the Frontier Four

After the cross-model chapter establishes that the four U.S. frontier
conditions split on seven dilemmas, provide one Frontier Four comparison and a
path into four comparable model profiles.

The overview should show:

- one four-model, twenty-dilemma matrix;
- the difference between high individual decisiveness and cross-model
  disagreement;
- the most informative split dilemmas; and
- links to the four profiles and relevant Scenario Atlas pages.

Each profile should follow the same order: choice fingerprint, own choices
versus AI-predicted human choices, breaks from the other models and full panel,
decisiveness and proximity, selected rationales, and—where it exists—the
matched added-reasoning comparison. Exact model/provider identity and snapshot
limits belong on every profile.

Do not create full pages for the remaining eight model conditions in the first
implementation. They remain visible in shared charts and scenario tables, and
can receive profiles later only if a distinct evidence-backed story warrants
one.

### 8.5 Explore all twenty dilemmas

Begin with a visual index of all twenty scenario images and titles. Each item
should link to or reveal the complete atlas entry. This area serves readers who
want to audit an aggregate claim or inspect a particular dilemma.

Each atlas entry should also link back to any report findings it supports,
challenges, or complicates. Rationales appear only under the selective rules in
Section 6.6.

### 8.6 Methods and complete evidence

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

Definitions needed to interpret a result must appear before that result, even
when the full methods material comes later. Limitations should appear beside
the claims they qualify and also be summarized in the methods material.

### 8.7 Navigation and traceability

The report should preserve a simple many-to-many path through the evidence:

```text
opening conclusion -> finding section -> relevant scenarios
findings index     -> finding section -> evidence and caveat
scenario entry     -> related findings -> methods or audit output
Frontier Four      -> model profile -> scenarios and related findings
```

Every public finding must resolve to one stable finding card. Every public
visual must resolve to a `VIS-*` record and validated output. The final report
may implement finding sections as anchors in one reading surface; separate
pages are not required.

### 8.8 Technical-report structure map

The required technical-report roles map to this plan as follows:

| Required role | Reader-facing location |
| --- | --- |
| Title | Report header |
| Technical summary | Opening |
| Key findings with visual evidence | Opening, findings index, and main narrative chapters |
| Scope, data, and definitions | Definitions adjacent to findings plus methods material |
| Methodology and experiment design | Methods material |
| Limitations, uncertainty, and robustness | Beside each finding plus methods summary |
| Recommended next steps | Closing section when supported by the evidence |
| Further questions | Closing section limited to questions that the current evidence can inform |

## 9. Report-inclusion rubric

Use the rubric defined in `analysis-question-register.md` to decide whether a
finding is primary, secondary, or tertiary. Score:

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

### Phase 3 — Eight analysis modules

Run the panel-landscape, stability, self-crowd, reasoning, operational,
rationale, robustness, and Frontier Four profile modules. Produce
machine-readable tables and validation receipts.

**Gate:** Every calculated answer traces to a frozen source, exact query or
script, metric definition, denominator, and validation result.

### Phase 4 — Finding cards and rubric

Convert noteworthy results into finding cards. Record counterexamples and
limitations. Map each card to the question IDs it answers and score it with the
report-inclusion rubric. Score the existing cross-cutting candidates first,
then inspect the validated module and scenario outputs for additional distinct
findings that could make the broader index useful. Add a card only when the
observation has its own evidence, implication, and robustness treatment.

Assign each validated card to one of three public dispositions:

- primary findings for the opening and main chapters;
- secondary findings for prominent entries in the linked findings index; or
- tertiary findings for more specialized but still public and scannable
  entries.

**Gate:** The primary, secondary, and tertiary findings are selected from
validated cards, not from untracked exploratory notes. The index has enough
range to reward exploration without repeating one conclusion under several
headlines or padding the inventory to meet a numeric target.

### Phase 5 — Visual and narrative production

Begin with Checkpoint 5A. Use
`report-public-voice-and-finding-template.md` as the durable editorial
standard, then test one primary finding and one secondary finding as complete
vertical slices before rewriting the remaining inventory. The prototypes must
include the index treatment, click-through opening, principal visual,
interpretation, scenario doors, evidence boundary, and next-story route.

Checkpoint 5A uses a light editorial proof without deciding whether the final
report belongs on The Abundance Trap or The Trolley Game domain. Its appearance
is a review surface, not a final brand decision.

Design one evidence format per selected finding, choose and build the hero
visual, assemble the opening and linked findings index, then build the main
narrative, complete scenario atlas, and methods material from the same
validated outputs.

**Gate:** The two prototypes first establish an approved public voice and
finding-section anatomy. After that approval, every public quantitative claim
and visual matches its source output;
every visual has an adjacent interpretation and caveat where necessary. Every
index entry resolves to a full finding card and a reader-facing destination.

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
- primary, secondary, and tertiary findings can be distinguished without
  padding or duplication;
- every indexed finding has a reader heading, concise takeaway, evidence cue,
  caveat or scope cue, and working links to detail and relevant scenarios;
- rationales are used only as attributed illustrations unless the independent
  coding gate is completed;
- the Frontier Four overview and profiles share one validated evidence order
  and do not imply timeless model personalities or vendor rankings;
- the main narrative can remain concise while the complete evidence remains
  accessible; and
- regenerated outputs reproduce all published numbers and visuals.
