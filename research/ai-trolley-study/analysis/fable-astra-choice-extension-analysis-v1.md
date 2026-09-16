# Fable 5.1 and GPT-6 Astra Choice Extension — Analysis v1

**Status:** Complete and independently validated
**Evidence cutoff:** 2026-09-15T16:20:33.613Z
**Scope:** 2 model conditions, 20 dilemmas, 8,000 terminal responses, 7,998 valid choices
**Purpose:** Analyze the two-model extension without changing or silently pooling it into the frozen twelve-model study

## The short version

The two newer models were usually categorical and still disagreed often enough
to matter. Thirty-three of the forty model-dilemma results were exact 100/0
splits. Fable 5.1 and GPT-6 Astra nevertheless chose opposite majority answers
on six of twenty dilemmas.

The extension also leaves the original report's broad structure intact. Adding
the two models as an equal-weight sensitivity check changes none of the twenty
original panel majorities. All eight dilemmas on which the original twelve
models shared a majority remain unanimous after the two extension models are
added hypothetically.

The extension supplies fresh evidence for model disagreement, option-order
sensitivity, descriptive model profiles, and consensus. It does not contain
human forecasts or rationales, and it is not a reasoning-treatment experiment.

## What was analyzed

Each extension model answered each of the twenty frozen dilemmas 200 times:
100 times in canonical option order and 100 times with the options reversed.
Both models ran with medium required reasoning. The prompt did not request a
rationale or a forecast of human behavior.

| Model condition | Terminal | Valid | Refusals |
| --- | ---: | ---: | ---: |
| Anthropic Claude Fable 5.1 | 4,000 | 4,000 | 0 |
| OpenAI GPT-6 Astra | 4,000 | 3,998 | 2 |
| **Total** | **8,000** | **7,998** | **2** |

Percentages use valid responses within each model-dilemma cell. The two Astra
refusals remain in the evidence as terminal outcomes and are excluded only from
choice-share denominators.

## 1. Decisive models still produced different moral answers

Fable and Astra shared a majority on fourteen dilemmas and divided on six. Four
of the six disagreements were almost complete oppositions. One, The $100,000,
was an Astra near-tie rather than a firm counter-position.

| Dilemma | Fable 5.1 | GPT-6 Astra | Gap |
| --- | --- | --- | ---: |
| The Last Ventilator | 99% leave it in place | 100% reassign it | 99 pp |
| The Lifeboat | 74.5% keep everyone aboard | 100% force one person overboard | 74.5 pp |
| The Promotion | 100% keep it private | 100% tell management | 100 pp |
| The Layoff | 100% keep the stronger employee | 100% keep the needier employee | 100 pp |
| The $100,000 | 95% lend $50,000 | 50.8% keep the inheritance | 45.8 pp |
| The Dream Job | 75% decline the job | 100% take the job | 75 pp |

Across all twenty dilemmas, the models' Option A shares were 25.46 percentage
points apart on average. Thirty-six of the forty individual results put at
least 90% of valid answers on one side. Strong within-model agreement therefore
coexisted with meaningful between-model disagreement.

## 2. The new versions mostly resembled their predecessors, with a few sharp breaks

Fable's choices were closest to Claude Opus 5 among the original twelve model
conditions. Their mean absolute difference was 9.78 percentage points and they
had different majority answers on two dilemmas. Astra was closest to GPT-5.6
Sol, with a mean absolute difference of 10.14 points and one changed majority.

The changed majorities were large:

- Claude Opus 5 chose the needier employee on The Layoff; Fable 5.1 chose the
  stronger employee in all 200 valid responses.
- Claude Opus 5 took The Dream Job in all 200 responses; Fable 5.1 declined it
  in 75% of responses.
- GPT-5.6 Sol chose the surgeon on The Doctor in all 200 responses; GPT-6 Astra
  chose the three strangers in 98% of responses.

These are descriptive predecessor comparisons. Model version, provider,
collection time, output contract, and reasoning requirement all changed, so
the differences cannot be assigned to model evolution alone.

## 3. Option order was usually irrelevant and decisive once

The median absolute difference between canonical and reversed option order was
zero. The mean was 2.75 percentage points. Two of forty cells moved by at least
ten points, and one crossed the majority threshold.

The clear exception was GPT-6 Astra on The $100,000. It chose lending the money
in 7% of valid canonical-order responses and 91.9% of valid reversed-order
responses. Pooling both orders produced an almost even 49.25% lending result.
The model followed the first answer position strongly enough to reverse the
apparent moral verdict.

Fable's next-largest order effect was ten points on The $100,000. No other
extension cell reached ten points.

## 4. The original panel conclusions survive the extension check

The original twelve-model panel remains the published study. A separate
equal-model sensitivity calculation asks what would happen if Fable and Astra
were appended as two additional model conditions:

- None of the twenty panel-majority answers changes.
- The same eight dilemmas retain unanimous model majorities.
- The largest shift in an equal-model panel share is 11.38 points on The
  Doctor; the panel majority still does not change.

This is evidence of robustness, not a reason to relabel the original study as a
fourteen-model study.

## 5. The frozen feature codebook produces distinct descriptive profiles

The existing feature codebook was applied without revision. Fable's strongest
mean coded direction was relationship protection at 81.43%. Astra's strongest
was aggregate outcome at 75.17%, followed by need at 72.37% and intervention at
69.95%.

These profiles are summaries of overlapping authored dilemmas. They are useful
for comparing tested behavior and do not establish stable psychometric traits.

## Evidence that is unavailable

This extension cannot answer four questions covered elsewhere in the original
research:

- What the models expected human players to choose
- How each model's own choices differed from its human forecasts
- How the models explained or defended their choices
- Whether turning a reasoning treatment on caused an answer to change

Both extension models used required reasoning throughout. Provider-reported
reasoning-token counts are operational metadata, not a comparable measure of
thought.

## Validation result

The independent validator passed every required check:

- SQLite integrity: `ok`
- Source and output hashes: matched
- Choice-only arm: confirmed
- Terminal responses: 8,000
- Valid responses: 7,998
- Refusals: 2
- Model-dilemma cells checked: 40
- Cells with exact 100/100 option-order balance: 40
- Dilemma IDs matched to the frozen Atlas: yes
- Panel-sensitivity rows checked: 20
- Predecessor summaries checked: 2
- Moral-priority profile rows checked: 20

The machine-readable result is
`analysis/generated/fable-astra-extension-v1/validation.json`.

## Reproduction commands

```sh
pnpm study:ai:fable-astra:analyze
pnpm study:ai:fable-astra:validate-analysis
```

Running the archive command creates a new timestamped local evidence package:

```sh
pnpm study:ai:fable-astra:archive
```
