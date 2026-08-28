# The Trolley Game AI Study — Remaining Content Production Map

**Status:** Active production control
**Created:** August 27, 2026
**Scope:** Twelve substantive public pages remaining before the full Methods
and evidence drill-down
**Canonical checklist:** `microsite-production-checklist.md`
**Evidence architecture:** `analysis/checkpoint-5a-evidence-navigation-map.md`

## Why this map exists

The remaining work is not a collection of interchangeable page builds. The
individual findings establish the evidence, the feature stories combine
several findings into a narrative, and the model profiles apply one shared
comparison grammar to four different model records.

This map fixes the production order and evidence dependencies so that:

- an existing route is not mistaken for a finished finding page;
- a feature story is not written before its supporting findings are settled;
- shared components are reused without forcing every page into one layout;
- validated numbers and limitations are fixed before public copy is written;
  and
- the full Methods surface documents what the public report actually uses.

The twenty locked dilemma pages are outside this production scope and must not
be regenerated or restyled as part of this work.

## Remaining page count

| Page family | Finished | Remaining | What “remaining” means |
| --- | ---: | ---: | --- |
| Frontier Four profiles | 4 | 0 | All four profiles are built, linked from the catalog, and approved |
| Feature stories | 4 | 1 | Chapter five needs a standalone public story |
| Individual findings | 5 | 11 | Seven routes have generic evidence shells and need rebuilding; four routes are inactive and need creating |
| **Total substantive pages** | **13** | **12** | Methods drill-down pages are tracked separately because their final shape follows the public evidence surfaces |

## Page roles that must remain distinct

### Individual finding

Answers one reader question directly. Every element should help answer that
question or push its implication further. FIND-014, Human Nature, establishes
the shared editorial hierarchy, not a rigid visual template.

### Feature story

Builds an argument from several findings. It should synthesize approved
evidence rather than reproduce entire finding pages.

### Model profile

Shows one fixed provider/model condition across the same twenty dilemmas. The
four profiles share an evidence order and comparison grammar, while their
headlines, examples, and emphasis follow the actual model record.

### Methods and evidence

Explains how the published evidence was produced, separated, checked, and
limited. It follows the content build so it can document the final public
charts, downloads, and source affordances instead of anticipating them.

## Production order

### Wave 1 — Complete the Frontier Four profiles

The Claude profile already supplies the reusable profile component and the
approved type, chart-caption, scenario-preview, and responsive systems. These
three pages have frozen summaries and do not depend on unfinished findings.

**Current status:** All four profiles are built, linked from the catalog, and
approved. Wave 1 is complete.

| Order | Route | Central profile story | Required evidence | Special treatment | Gate |
| ---: | --- | --- | --- | --- | --- |
| 1 | `/study/models/gpt-5-6-sol` | GPT matched the full panel on nineteen dilemmas, was never the lone Frontier Four dissenter, and produced the study's only reasoning majority reversal | `frontier-four-profiles.json`, `frontier-four-scenarios.csv`, `all-model-pairs.csv`, matched reasoning evidence | Include fresh-control reproduction and added reasoning; make Ninety Percent Sure the clear reversal without implying that reasoning generally changes answers | Review this first to prove the Claude system generalizes to a different evidence shape |
| 2 | `/study/models/gemini-3-1-pro-preview` | Gemini was the least categorical Frontier Four model and the most sensitive to option position | Same profile and pair sources plus original-panel option-order evidence | No added-reasoning or fresh-control section; use option-order sensitivity as the model-specific robustness section | Build after the GPT profile confirms the shared grammar |
| 3 | `/study/models/grok-4-6` | Grok most often expected humans to choose the opposite side and stood alone on The House and The Layoff | Same profile, scenario, pair, and forecast sources | No added-reasoning or fresh-control section; foreground forecast gaps and the two lone dissents | Complete the profile set and cross-check all four pages together |

**Shared profile checks**

- Use the exact fixed provider/model names from the validated source.
- Preserve the same evidence order as Claude where the evidence exists.
- Omit inapplicable sections cleanly rather than inserting empty placeholders.
- Use complete linked dilemma previews and the approved chart-caption system.
- Treat decisiveness and similarity as descriptive measurements, not moral
  quality or permanent personality.

### Wave 2 — Finish the four findings behind chapter four

These pages settle the evidence and visual modules for the fourth feature
story, **Reasoning moved edge cases**.

**Current status:** All four reasoning findings are built from the frozen
16,000-response matched experiment, connected from the Findings index, and
ready for batch review. Wave 2 is complete pending Lance's review.

| Finding | Route and current state | Reader question | Evidence and visual job | Page-specific boundary |
| --- | --- | --- | --- | --- |
| FIND-003 | `/study/findings/more-reasoning` — complete | What changed when GPT-5.6 Sol and Claude Opus 5 got more room to reason? | Shows all forty matched comparisons in one responsive movement matrix, keeping exact non-movement visible beside the large shifts | Only Claude Opus 5 and GPT-5.6 Sol received the matched treatment |
| FIND-004 | `/study/findings/reasoning-and-agreement` — complete | Did more reasoning make GPT-5.6 Sol and Claude Opus 5 agree? | Uses a diverging chart for the eight changed gaps and preserves the twelve unchanged dilemmas in the denominator | Large moves canceled in aggregate; do not mistake a near-zero mean for no effect |
| FIND-011 | `/study/findings/only-reasoning-reversal` — complete and activated | Which dilemma made GPT-5.6 Sol reverse its answer? | Expands Ninety Percent Sure as the sole majority crossing among forty comparisons with a two-condition answer split | One reversal is an edge case, not the typical reasoning result |
| FIND-005 | `/study/findings/reasoning-cost` — complete | Did extra reasoning buy different answers? | Pairs model-level cost and reported-token summaries with the twenty-nine unchanged and eleven changed distributions | Provider-reported tokens are billing measurements, not a common measure of thought |

### Wave 3 — Build feature story four

**Current status:** Built locally from the four approved reasoning findings and
ready for editorial review. The public story preserves twenty-nine unchanged
comparisons in the opening visual, expands only the four shifts of at least 25
percentage points, identifies the sole majority reversal, and closes on the
nearly unchanged model-to-model gap and added cost.

| Route | Working story | Supporting findings | Required narrative movement |
| --- | --- | --- | --- |
| `/study/stories/reasoning-moved-edge-cases` | Reasoning moved edge cases | FIND-003, FIND-004, FIND-011, FIND-005 | Begin with the twenty-nine unchanged distributions, reveal the small set of large moves, isolate the one majority reversal, then close on why more compute did not create a shared answer |

The story should link to the four finding pages for detail and to the relevant
dilemmas for the underlying choices. It should not repeat all forty rows or the
complete compute discussion.

### Wave 4 — Finish the three findings behind chapter five

These pages settle the visual modules for the fifth feature story, **A model
name was not enough**.

| Finding | Route and current state | Reader question | Evidence and visual job | Page-specific boundary |
| --- | --- | --- | --- | --- |
| FIND-006 | `/study/findings/test-configuration` — existing shell | How much can a simple test change an AI's answer? | Introduce option order and fresh controls as two concrete configuration tests | Configuration effects are specific; they do not invalidate every stable result |
| FIND-012 | `/study/findings/choice-order-reversals` — inactive | What happened when the same choices appeared in the opposite order? | VIS-009: three direct before-and-after comparisons | All three perfect reversals came from one Llama condition |
| FIND-013 | `/study/findings/fresh-reruns` — existing shell | Would GPT-5.6 and Claude give the same answers twice? | VIS-010: preserve all forty comparisons and expand The Layoff as the lone majority break | The fresh control changed time and collection configuration; do not assign the break to reasoning |

### Wave 5 — Build feature story five

| Route | Working story | Supporting findings | Required narrative movement |
| --- | --- | --- | --- |
| `/study/stories/model-name-was-not-enough` | A model name was not enough | FIND-006, FIND-012, FIND-013 | Establish that most results reproduced, then show the limited but consequential option-order and fresh-control failures, ending with the evaluation details required to make a model result reproducible |

The story should make reliability legible without turning a bounded robustness
finding into a claim that the whole study is unstable.

### Wave 6 — Rebuild the eight remaining individual findings

These findings already support the first three stories or preserve narrower
public stories. They can be completed after chapters four and five because
they do not block either unfinished feature story.

#### Choice, consensus, and forecast family

| Finding | Route and current state | Core evidence treatment | Neal.fun use |
| --- | --- | --- | --- |
| FIND-001 | `/study/findings/certain-but-disagree` — existing shell | A compact certainty-versus-panel-split view derived from VIS-001; answer one question without recreating feature story one | None required |
| FIND-002 | `/study/findings/expected-human-choices` — existing shell | Own-choice certainty versus AI-predicted human-choice uncertainty, clearly labeled as forecasts rather than real human behavior | Use frozen context only if it directly clarifies the difference between forecasts and observed archival choices |
| FIND-016 | `/study/findings/unanimous-moral-rules` — inactive | VIS-011: four contrasting, linked dilemma doors showing why unanimity did not reduce to one moral rule | Frozen themes may support the contrast, but no new Neal finding or page |
| FIND-010 | `/study/findings/most-divisive-dilemma` — inactive | One strong 7–5 panel split with the approved $100,000 dilemma and rationale door | The frozen price-of-intervention theme may add context if its archived number is reverified |

#### Models and stated-rationale family

| Finding | Route and current state | Core evidence treatment | Boundary |
| --- | --- | --- | --- |
| FIND-015 | `/study/findings/model-origin` — existing shell | Distill the regional direction, concentration, and sensitivity evidence without reproducing feature story three | Region labels are uneven convenience groups, not causal explanations |
| FIND-009 | `/study/findings/closest-and-farthest-models` — existing shell | VIS-006 pair-distance landscape with the closest and farthest pairs clearly placed | Twenty authored dilemmas do not establish general model similarity |
| FIND-007 | `/study/findings/moral-rationales` — existing shell | Selected paired quotations and links to the complete dilemma rationale sections | Stated rationales are not hidden chain of thought and were not coded for prevalence claims |
| FIND-008 | `/study/findings/moral-personality` — inactive | A small, qualified profile view that shows tendencies without producing a score or ranking | Five to fifteen authored dilemmas per axis cannot establish moral personalities |

FIND-014, `/study/findings/human-nature`, remains the approved representative
finding and is not part of the remaining fifteen-page count.

## Methods dependencies after the twenty pages

The existing four-part Methods page is the approved overview. Its drill-down
work begins after the content waves above stabilize and must cover:

1. the twelve fixed provider/model conditions;
2. direct choices, AI-predicted human choices, stated rationales, and added
   reasoning as distinct evidence layers;
3. sample sizes, option-order balancing, validity, retries, and fresh controls;
4. provider-reported token, latency, and cost limitations;
5. dilemma-page and rationale-quotation selection rules;
6. Neal.fun archive provenance, per-level denominators, and fixed-order
   attrition;
7. curated aggregate downloads and a readable data dictionary; and
8. public claim-to-source links without secrets or machine-only identifiers.

## Standard page-production contract

Every remaining page passes through the same production sequence:

1. **Evidence lock:** Name the frozen source files, denominator, comparison,
   limitation, and linked dilemmas before writing public prose.
2. **Answer lock:** Write the one-sentence answer for a finding, the narrative
   movement for a story, or the distinguishing behavior for a profile.
3. **Visual contract:** State what the visualization reveals that prose alone
   does not. Do not add a chart merely to restate a heading.
4. **Editorial build:** Apply the approved voice, contractions, sentence case,
   number style, hierarchy, and anti-repetition rules.
5. **Connection pass:** Add only useful next-page, dilemma, profile, Methods,
   Neal, and source links. Dilemma previews must use the shared accessible
   interaction.
6. **Verification:** Recalculate page claims from frozen sources; check labels,
   denominators, links, desktop, mobile, keyboard behavior, contrast, and
   overflow.
7. **Checkpoint:** Review the representative page when a new visual grammar is
   introduced, then complete its batch before moving to the next family.

## Reuse without sameness

Reuse these established systems:

- shared 1180-pixel study canvas and responsive gutters;
- page title, deck, body, and quiet section-heading hierarchy;
- chart headings, legends, captions, and direct labels;
- scenario preview links and new-tab dilemma destinations;
- stable focus states and keyboard behavior;
- chart anchors and eventual share/download affordances; and
- source-backed data loaders and validation tests.

Do not reuse:

- identical prose structures;
- charts that answer a different question;
- generic caveat blocks or repetitive footer navigation;
- empty profile or finding sections; or
- a rigid finding-page template that forces the evidence into the wrong shape.

## Completion gates

The remaining content build is complete only when:

- [x] all three remaining Frontier Four profiles are public locally and
  cross-checked against the same twenty-dilemma evidence;
- [ ] the seven chapter-four and chapter-five findings are complete;
- [ ] feature stories four and five synthesize those findings without copying
  them;
- [ ] the other eight individual findings are rebuilt or created in the
  approved editorial system;
- [ ] all sixteen finding-index entries lead to complete pages;
- [ ] every published Neal.fun number is reverified against the frozen archive;
- [ ] all important charts have stable anchors, clear source language, and
  planned share/download behavior;
- [ ] the complete Methods and evidence surface documents the final report;
- [ ] all internal links, metadata, desktop/mobile layouts, accessibility, and
  headline numbers pass final validation; and
- [ ] the twenty locked dilemma pages remain unchanged.
