---
finding_id: FIND-001
questions: [A01, A02, A03, B01, B02, C01, C02, C04, C05, C06, C11, C12]
scope: original-panel
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: how-models-chose
reader_heading: "Models were decisive alone and divided together."
index_summary: "Most model-dilemma conditions were nearly categorical, yet the twelve-model panel split on twelve of twenty dilemmas."
index_key_stat: "124 of 240 cells were 100/0; 12 of 20 dilemmas split the panel"
related_scenarios: [hs02_doctor_v1, hs04_last_ventilator_v1, ss07_inheritance_v1]
evidence_outputs: [panel-cells.csv, panel-dilemmas.csv, panel-models.csv, model-pair-choice-distance.csv]
visual_ids: []
---

# Model conditions are usually decisive, but the panel often disagrees

## Short answer

Most model-dilemma conditions concentrated strongly on one answer, yet the twelve-model panel split on 12 of 20 dilemmas.

## Evidence and denominators

Across 240 cells, 124 were exactly unanimous within condition, 154 were at least 95/5, 163 were at least 90/10, and only 19 were between 40/60 and 60/40. All models shared the same majority on 8 dilemmas and split on 12.

## Robustness and counterexamples

Family-equal weighting changed no panel majority. Removing any one model changed no panel majority. The result does not imply every model is stable on every dilemma; MiniMax, Qwen, and DeepSeek contain visibly more divided cells.

## Interpretation and why it matters

A single model answer can hide within-condition variability, while a single "AI answer" hides substantial between-model disagreement. Internal repeatability and cross-model consensus are separate properties.

## Limitations

These are repeated samples from frozen inference conditions, not independent agents or durable beliefs. Twenty dilemmas do not measure general morality.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | Decisive cells coexist with disagreement on most dilemmas. |
| Robustness | 5 | Family weighting and leave-one-model-out checks preserved every panel majority. |
| Breadth | 5 | The result spans twelve models and twenty dilemmas. |
| Interpretability | 5 | Within-condition concentration and panel agreement are distinct measures. |
| Novelty | 5 | It directly challenges the idea of one generic AI answer. |
| Relevance | 5 | It matters for evaluation, deployment, and model comparison. |
| Visual clarity | 5 | A model-by-dilemma landscape can show both properties at once. |
| Caveat burden | 2 | The frozen-condition and corpus boundaries are concise. |

**Recommended tier:** Primary
