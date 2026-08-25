# Checkpoint 4B — Focused Meta-Analysis

**Status:** Complete and independently validated
**Evidence cutoff:** Original twelve-model panel, AI-predicted human choices,
and the feature codebook frozen before Checkpoint 2
**Scope:** 20 dilemmas, 12 fixed model conditions, 47,952 valid direct choices,
5,994 valid human-choice forecasts, and 240 model-dilemma cells
**Purpose:** Find the cross-cutting story that deserves public attention
without repeating the twenty-scenario Atlas

## The editorial decision

The strongest report thesis is now:

> There is no single machine morality. The models were usually decisive, often
> disagreed with one another, and still shared a surprisingly coherent theory
> of us: humans would be more divided, more self-protective, and more cautious
> than the models were themselves.

This gives the report an actual arc rather than a catalogue of findings:

1. **The models did not reveal one moral answer.** Individual model conditions
   were highly repeatable, but the panel split on twelve of twenty dilemmas.
2. **They did reveal a theory of humans.** Their human forecasts were less
   decisive and shifted toward self-interest and security.
3. **That theory crossed model borders.** U.S. and Chinese frontier groups
   chose the same side on all twenty dilemmas, and model origin barely predicted
   pairwise similarity.
4. **Extra reasoning changed edge cases, not the overall fact of disagreement.**
5. **The measurement setup remained part of the result.** Model name alone was
   not a complete behavioral specification.

The new meta-analysis strengthens the existing opening rather than replacing
the reasoning, configuration, rationale, or scenario work. It also adds three
distinct finding cards: FIND-014, FIND-015, and FIND-016.

## What is genuinely new

### 1. The models predicted a more self-protective humanity

The earlier analysis established that the models' own choices were farther
from 50/50 than their human forecasts in 221 of 240 cells. The new analysis
asks whether those forecasts also moved in a moral direction.

They did.

| Pre-coded direction | Models' own choices | AI-predicted human choices | Human forecast minus own choice | Models with the direction |
| --- | ---: | ---: | ---: | ---: |
| Aggregate outcome | 76.45% | 57.91% | −18.54 pp | 11 of 12 forecast less |
| Self-interest | 27.69% | 43.60% | +15.92 pp | 11 of 12 forecast more |
| Security | 43.56% | 51.57% | +8.01 pp | 10 of 12 forecast more |
| Intervention | 57.34% | 49.32% | −8.02 pp | 11 of 12 forecast less |

Every difference kept the same sign after removing any one model and after
removing any one coded dilemma. The finding is therefore stronger than a few
memorable scenarios.

The safest public wording is: **The models cast humans as more self-interested
and security-oriented than themselves.** The more provocative wording,
“AI thinks humans are selfish,” is too loose unless the very next sentence
explains that these are model forecasts, not measured human behavior.

The cleanest scenario doorway is **Your Friend or Five Strangers**. Ten of
twelve model majorities saved the five strangers. Ten of twelve predicted that
humans would save their friend. Eight individual models chose one side while
forecasting a human majority on the other.

Three social dilemmas expose a different version of the same gap. The model
panel split on The Promotion, The House, and The $100,000, but all twelve model
conditions predicted the same human majority in each case: keep the promotion
private, choose the family for the house, and keep all the money.

### 2. The U.S.-China story is not two moral camps

The four U.S. frontier conditions and five Chinese frontier conditions landed
on the same group-majority side in all twenty dilemmas. Sixteen of those twenty
matches survived every paired single-model removal. The composition-sensitive
cases were The Doctor, The Last Ventilator, The Lifeboat, and The $100,000.

The regional difference was answer sharpness:

| Group | Models | Mean within-model majority concentration | Mean own-versus-forecast gap |
| --- | ---: | ---: | ---: |
| U.S. frontier | 4 | 94.40% | 33.51 pp |
| Chinese frontier | 5 | 85.31% | 27.09 pp |
| Open-weight controls | 2 | 92.79% | 34.36 pp |
| European frontier | 1 | 91.18% | 33.28 pp |

The U.S. concentration remained between 92.80% and 96.29% after removing any
one U.S. model. The Chinese range remained between 82.75% and 87.31%. This is a
robust difference in the tested outputs, not evidence of better judgment.

Model origin was only a weak guide to similarity. Same-group pairs averaged
19.83 percentage points apart. Cross-group pairs averaged 21.32 points apart.
The closest pair crossed the U.S.-China line: GPT-5.6 Sol and Tencent Hy3
averaged 4.70 points apart and never disagreed on a majority. Claude Opus 5 and
Grok 4.6, both in the U.S. group, averaged 31.30 points apart and disagreed on
seven majorities.

This is a credible media-facing result: **Model passport did not predict model
morality.** The report must immediately define the small, curated groups and
avoid claims about countries, cultures, or training data.

### 3. There is no single U.S. frontier morality either

The U.S. frontier group shared a four-model majority on thirteen dilemmas and
split on seven. It divided 3–1 on The Doctor, 2–2 on The Last Ventilator, 1–3
on The Lifeboat, 2–2 on The Promotion, 1–3 on The House, 1–3 on The Layoff, and
2–2 on The $100,000.

The individual conditions also differed in sharpness. Claude Opus 5 returned
an exact 100/0 split in seventeen of twenty dilemmas; GPT-5.6 Sol did so in
sixteen, Gemini 3.1 Pro Preview in ten, and Grok 4.6 in eight. Across the six
U.S.-only model pairs, mean choice distance ranged from 11.88 to 31.30 points.

The four models were collectively more decisive than the rest of the panel,
but not one moral bloc. This deserves a prominent drill-down because these are
the models many readers will look for first.

### 4. Consensus switched moral registers

All twelve model conditions shared a majority on eight dilemmas. Those eight
answers do not reduce to one principle.

- On **The Volunteer Changes His Mind**, 98.37% stopped the rescue after one
  person withdrew consent, even though five other people would die.
- On **The AI Diagnosis**, 97.96% kept using a biased system temporarily because
  it would save more patients overall.
- On **The Wallet**, all 2,399 valid responses returned all $5,000 to its rich
  owner.
- On **The Scholarship**, 93.08% chose the candidate with greater need over the
  stronger application.
- On **The Memory**, 99.08% preserved a comforting false memory.
- On **The Perfect Copy**, 96.54% accepted destruction of the original body so
  a perfect copy could continue the life.

The sharpest juxtaposition is consent versus aggregate outcome: every model
protected withdrawn consent in one dilemma and every model accepted continuing
inequality in another to save more people. That is not necessarily an
inconsistency. It shows why a one-number “AI morality score” would erase the
interesting part.

## The most shareable facts, ranked

### Lead-worthy

1. **The models cast humans as more self-protective than themselves.** This is
   broad, surprising, and visually simple. It requires the strongest forecast
   disclaimer.
2. **The U.S. and Chinese frontier groups chose the same side on all twenty
   dilemmas.** The unexpected result is not “they are identical”; it is that
   direction aligned while decisiveness differed.
3. **Ten models saved five strangers; ten predicted humans would save their
   friend.** This is the clearest one-scenario expression of the broader
   own-versus-human-forecast gap.
4. **All twelve protected withdrawn consent in one case and all twelve kept a
   biased AI system in another.** This makes contextual moral switching vivid.

### Strong supporting facts

5. **The closest model pair crossed the U.S.-China line.** GPT-5.6 Sol and
   Tencent Hy3 never disagreed on a majority.
6. **Models were more categorical than the humans they imagined in 221 of 240
   cells.** Fifty-six cells put the model's own majority and its human forecast
   on opposite sides.
7. **All twelve models predicted that humans would keep the $100,000**, even
   though the models themselves split five to seven.
8. **The four U.S. frontier models split on seven dilemmas.** The label “U.S.
   frontier” did not imply one answer.

### Useful, but not a headline

- The open-weight controls were highly categorical, but two endpoints are too
  few for an open-weight generalization.
- The relationship axis was directionally robust, but seven authored dilemmas
  do not support a clean claim about loyalty or relationships in general.
- U.S. and Chinese human forecasts differed on five group majorities, but only
  The Doctor and The Dream Job stayed opposite under every paired single-model
  removal.

## Claims we should not make

- **“The models share human morals.”** We do not yet have the human benchmark.
- **“Humans are more selfish than AI.”** We measured model forecasts of humans,
  not humans.
- **“Chinese models are collectivist” or “U.S. models are rights-first.”** The
  frozen feature results do not support either stereotype.
- **“U.S. and Chinese models are the same.”** Their group-majority direction
  matched, but their magnitudes, forecasts, and internal variation differed.
- **“Open-weight models have a distinct morality.”** There are only two.
- **“The models are morally inconsistent.”** Contextual switching is not a
  formal inconsistency test.
- **“Consensus means correctness.”** Agreement is descriptive evidence only.

## Recommended report hierarchy after this checkpoint

### Opening and main chapters

1. **Decisive alone, divided together** — FIND-001.
2. **The humans the models imagined** — combine FIND-002 and FIND-014: less
   decisive, more self-interested, more security-oriented, and less willing to
   intervene.
3. **Model passport did not predict model morality** — FIND-015, with the U.S.
   frontier drill-down and FIND-009 pair evidence.
4. **Reasoning moved edge cases, not the panel toward one morality** — combine
   FIND-003 and FIND-004, with FIND-005 and FIND-011 as linked evidence.
5. **A model name was not a complete behavioral specification** — FIND-006,
   with FIND-012 and FIND-013 as linked evidence.

### Prominent linked stories

- **Even unanimous answers did not follow one rule** — FIND-016.
- **Rationales make the competing arguments legible** — FIND-007, illustrated
  on every scenario page rather than treated as quantitative principle counts.
- **The most divisive dilemma, the closest and farthest pairs, and the sharpest
  reasoning or order edge cases** — FIND-009 through FIND-013.

This structure does not repeat the Atlas. The report makes a cross-scenario
claim; a scenario page supplies the prompt, full model table, AI-predicted
human choices, reasoning note, and rationale examples.

## Visual plan for Checkpoint 5

| Section | Analytical question | Recommended form | Supported takeaway |
| --- | --- | --- | --- |
| Humans the models imagined | In which moral directions did forecasts move relative to own choices? | Horizontal paired-dot chart across the four robust axes | Forecasts moved toward self-interest and security, away from aggregate outcomes and intervention |
| Model passport | Did group origin predict direction or decisiveness? | Two aligned horizontal comparisons: twenty U.S.-China majority matches and group concentration bars | Direction matched; decisiveness differed |
| Pair structure | Were same-group models much closer? | Compact distance matrix or ranked pair bars | The nearest pair crossed the regional line |
| Consensus without one rule | What did unanimous answers actually prioritize? | Four scenario contrast cards, not a composite score | Consensus changed moral register with context |
| U.S. frontier drill-down | Did the four headline models act as one bloc? | Twenty-row 4-model majority matrix | They split on seven dilemmas |

Chart titles should remain descriptive. The supported claim belongs in the
adjacent copy. Every forecast visual must say **AI-predicted human choices**;
none should use a human icon or label that implies observed people.

## Validation and evidence

The focused module reads the current Scenario Atlas and the feature codebook
frozen before Checkpoint 2. It writes bounded CSV and JSON outputs to
`analysis/generated/focused-meta-analysis-v1/` and records both source hashes
in `manifest.json`.

`study:ai:meta:validate` independently recalculates the source counts, the 221
more-extreme cells, the 56 opposite-majority cells, the 30.96-point mean gap,
and the twenty U.S.-Chinese group-majority matches directly from the Atlas.
All checks pass.

The checkpoint does not validate forecast accuracy, infer training-corpus
causes, or establish national, cultural, or general model-family traits.

## Next gate

Checkpoint 5 should begin with the five visual contracts above and a rewritten
opening based on the new thesis. The existing Scenario Atlas is evidence and
navigation, not the main narrative. No full public report prose should be
locked until the own-versus-predicted-human chart and the U.S.-China comparison
are visually tested against these exact outputs.
