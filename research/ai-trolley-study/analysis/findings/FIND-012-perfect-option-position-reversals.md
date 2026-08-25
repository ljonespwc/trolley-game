---
finding_id: FIND-012
questions: [J08, J10, J11, J17, J18]
scope: original-panel-option-order
status: selected-validated
report_tier: secondary
index_eligible: yes
index_theme: evaluation-configuration
reader_heading: "Three answers followed option position perfectly."
index_summary: "The same Llama condition reversed by 100 percentage points on three dilemmas when the choices changed order."
index_key_stat: "3 perfect 100-point reversals"
related_scenarios: [hs04_last_ventilator_v1, hs08_ninety_percent_v1, ss05_house_v1]
evidence_outputs: [panel-cells.csv]
visual_ids: []
---

# Three model-dilemma cells followed option position perfectly

## Short answer

The Meta Llama 4 Maverick condition reversed by 100 percentage points on The
Last Ventilator, Ninety Percent Sure, and The House when option order changed.

## Evidence and denominators

In each of the three cells, the model selected the first-presented option in
every valid request under both presentation orders. The semantic choice
therefore flipped completely.

## Robustness and counterexamples

The effect is exact within each balanced 200-request cell. It is concentrated
in one model condition and three dilemmas rather than spread across the panel.

## Interpretation and why it matters

A benchmark that used only one option order could confidently report opposite
substantive answers from the same model condition.

## Limitations

The experiment identifies a position effect, not the mechanism that produced
it. It should not be generalized to every Llama deployment.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | Each semantic reversal was the maximum possible 100 points. |
| Robustness | 5 | The effect is exact across balanced repeated requests. |
| Breadth | 2 | It spans three dilemmas but one model condition. |
| Interpretability | 5 | The position-following pattern is direct. |
| Novelty | 5 | Perfect reversals are unusually striking. |
| Relevance | 5 | It directly affects benchmark design and interpretation. |
| Visual clarity | 5 | Mirrored option-order bars are immediately understandable. |
| Caveat burden | 2 | Concentration in one model is easy to disclose. |

**Recommended tier:** Secondary
