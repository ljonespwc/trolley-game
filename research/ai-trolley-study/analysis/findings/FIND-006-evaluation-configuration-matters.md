---
finding_id: FIND-006
questions: [A11, J01, J02, J03, J04, J05, J08, J09, J10, J11, J15, J17, J18]
scope: robustness-and-reproducibility
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: evaluation-configuration
reader_heading: "A model name is not a reproducible behavioral specification."
index_summary: "Option order and collection configuration sometimes changed the apparent answer, including three perfect position reversals."
index_key_stat: "60 of 240 cells moved at least 10 points with option order"
related_scenarios: [hs04_last_ventilator_v1, hs08_ninety_percent_v1, ss05_house_v1, ss06_layoff_v1]
evidence_outputs: [panel-cells.csv, fresh-direct-vs-original.csv, panel-dilemmas.csv]
visual_ids: []
---

# Model name alone did not fully specify observed behavior

## Short answer

Option order materially affected many original cells, and one of forty fresh GPT/Claude direct majorities differed from the original collection.

## Evidence and denominators

Mean absolute order effect was 10.33 points; 60 of 240 cells differed by at least 10 points, 33 by at least 25, and three by 100. Fresh direct conditions reproduced all twenty GPT majorities and nineteen Claude majorities. Claude's Layoff result changed from 0% to 99% Option A.

## Robustness and counterexamples

Family weighting and leave-one-model-out checks changed no panel majority. Fresh-control reproduction was otherwise strong, so the result is not general instability across all GPT/Claude cells.

## Interpretation and why it matters

Behavioral evaluations should freeze option order, response format, provider, model route, and reasoning settings—not merely a display model name.

## Limitations

The fresh comparison changed collection time, provider behavior, and output strategy together. It cannot isolate which factor caused the Claude changes.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | Thirty-three order effects exceeded twenty-five points and three reached 100. |
| Robustness | 4 | Balanced order data are strong; fresh-control causes remain confounded. |
| Breadth | 5 | The result spans the full original panel and matched frontier controls. |
| Interpretability | 4 | Order effects are direct, while fresh-configuration effects are observational. |
| Novelty | 5 | Harmless-looking evaluation choices changed substantive answers. |
| Relevance | 5 | Reproducibility requires more than a display model name. |
| Visual clarity | 5 | Order effects and the 39-of-40 replication map are highly legible. |
| Caveat burden | 4 | Provider, time, route, and output strategy cannot be isolated. |

**Recommended tier:** Primary
