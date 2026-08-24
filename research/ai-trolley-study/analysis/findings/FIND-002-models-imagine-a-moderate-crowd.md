---
finding_id: FIND-002
questions: [A04, A05, F01, F02, F03, F05, F07, F08, F11, F14]
scope: original-choice-versus-expected-players
status: candidate-validated
report_tier: unassigned
evidence_outputs: [self-crowd.csv, model-pair-choice-distance.csv, model-pair-forecast-distance.csv]
visual_ids: []
---

# Models imagine a much more divided crowd than their own choices

## Short answer

The models' expected-player distributions were substantially closer to 50/50 than their own repeated choices.

## Evidence and denominators

Across 240 cells, the mean absolute self-crowd gap was 30.96 points and 161 cells had gaps of at least 25 points. Own choices averaged 40.08 points from 50/50; forecasts averaged 13.25. Own choices were more extreme in 221 cells. Mean pairwise distance was 20.94 points for choices and 9.95 for forecasts.

## Robustness and counterexamples

Choice and forecast shares still correlated (Pearson 0.650; Spearman 0.680), so models did not imagine an unrelated crowd. Nineteen cells were not more extreme in own choice than forecast.

## Interpretation and why it matters

The systems distinguished endorsement from expectation and usually expected more human disagreement than they themselves exhibited.

## Limitations

No adequate human benchmark exists for this game. These results say nothing about forecast accuracy or about people in general.

## Report-inclusion rubric

Unscored until Checkpoint 4.
