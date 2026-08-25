---
finding_id: FIND-009
questions: [B03, B07, C04, C05, C11]
scope: original-panel-model-pairs
status: selected-validated
report_tier: secondary
index_eligible: yes
index_theme: how-models-chose
reader_heading: "Some models were near-neighbors. Others were far apart."
index_summary: "GPT-5.6 Sol and Tencent Hy3 never disagreed on a twenty-dilemma majority, while Claude Opus 5 and Mistral Medium 3.5 disagreed on seven."
index_key_stat: "4.70 versus 36.08 mean percentage-point distance"
related_scenarios: []
evidence_outputs: [model-pair-choice-distance.csv]
visual_ids: []
---

# The closest and farthest model pairs

## Short answer

GPT-5.6 Sol and Tencent Hy3 were the closest pair in this game, while Claude
Opus 5 and Mistral Medium 3.5 were the farthest.

## Evidence and denominators

Across twenty dilemmas, GPT-5.6 Sol and Tencent Hy3 never disagreed on a
majority and had a mean choice-share distance of 4.70 percentage points. Claude
Opus 5 and Mistral Medium 3.5 disagreed on seven majorities and averaged 36.08
points apart.

## Robustness and counterexamples

The comparison uses the complete 20-dilemma pairwise matrix rather than a
single scenario. It is still specific to this authored game and frozen model
conditions.

## Interpretation and why it matters

The panel contains recognizable behavioral neighborhoods, but closeness in
this game is not evidence of shared training, values, or general equivalence.

## Limitations

Twenty dilemmas cannot establish a general model-family taxonomy. Pairwise
distance also compresses scenario-specific disagreements into one average.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | The closest and farthest pairs are widely separated. |
| Robustness | 4 | The result uses all twenty dilemmas. |
| Breadth | 4 | It comes from the full pairwise panel. |
| Interpretability | 5 | Majority disagreements and mean distance are direct measures. |
| Novelty | 4 | The nearest and farthest pairings are not obvious from model names. |
| Relevance | 3 | Useful for understanding panel structure, but not a deployment rule. |
| Visual clarity | 5 | A distance matrix or pair map is immediately legible. |
| Caveat burden | 3 | The result is corpus-specific. |

**Recommended tier:** Secondary
