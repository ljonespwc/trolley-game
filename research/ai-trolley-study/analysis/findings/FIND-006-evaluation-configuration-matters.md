---
finding_id: FIND-006
questions: [A11, J01, J02, J03, J04, J05, J08, J09, J10, J11, J15, J17, J18]
scope: robustness-and-reproducibility
status: candidate-validated
report_tier: unassigned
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

Unscored until Checkpoint 4.
