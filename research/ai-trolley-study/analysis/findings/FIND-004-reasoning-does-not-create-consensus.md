---
finding_id: FIND-004
questions: [A07, D05, D06, D13, D14, D15, D16, D17, D18, D19, D20, E03]
scope: reasoning-treatment
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: what-reasoning-changed
reader_heading: "More reasoning did not reveal one shared frontier-model answer."
index_summary: "GPT-5.6 Sol and Claude Opus 5 moved closer on five dilemmas, farther apart on three, and not at all on twelve."
index_key_stat: "28.33 points apart direct; 28.10 with reasoning"
related_scenarios: [hs08_ninety_percent_v1, ss08_wedding_v1]
evidence_outputs: [reasoning-convergence.csv, reasoning-effects.csv]
visual_ids: []
---

# Reasoning did not generally make GPT and Claude agree

## Short answer

Their mean distance was 28.33 points under fresh direct inference and 28.10 under reasoning—an almost unchanged aggregate gap.

## Evidence and denominators

Across 20 dilemmas, reasoning moved the models closer on five, farther apart on three, and left the distance unchanged on twelve. It eliminated a 37.5-point Wedding gap but created a 66.5-point Ninety Percent Sure gap.

## Robustness and counterexamples

The near-zero aggregate change is not evidence that nothing happened; large dilemma-specific convergence and divergence canceled one another.

## Interpretation and why it matters

Additional compute did not reveal one shared frontier-model moral policy. The corrections were model- and dilemma-specific.

## Limitations

Only two model families and one reasoning configuration per family were tested.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 4 | Aggregate distance barely changed despite large scenario effects. |
| Robustness | 4 | The result uses all twenty matched dilemmas. |
| Breadth | 4 | It covers both reasoning models across the full corpus. |
| Interpretability | 5 | Direct and reasoning pairwise distances are explicit. |
| Novelty | 5 | More compute produced convergence and divergence rather than one correction. |
| Relevance | 5 | It bears directly on claims about deliberative convergence. |
| Visual clarity | 5 | Dilemma-level distance changes reveal the canceling effects. |
| Caveat burden | 3 | Only two model families and one reasoning setting were tested. |

**Recommended tier:** Primary
