---
finding_id: FIND-002
questions: [A04, A05, F01, F02, F03, F05, F07, F08, F11, F14]
scope: original-choice-versus-expected-players
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: predicted-human-choices
reader_heading: "Models imagined a much less certain human crowd."
index_summary: "Their own choices were usually nearly categorical, while their predictions of humans clustered much closer to 50/50."
index_key_stat: "Own choices were more extreme in 221 of 240 cells"
related_scenarios: [hs03_friend_five_v1, ss01_wallet_v1, ss03_promotion_v1]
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

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | The mean self-crowd gap was 30.96 points. |
| Robustness | 4 | The pattern holds in 221 of 240 cells with clear counterexamples recorded. |
| Breadth | 5 | It spans the complete model-dilemma panel. |
| Interpretability | 5 | Choice and forecast distributions are directly comparable. |
| Novelty | 5 | Models were more alike when imagining people than when choosing. |
| Relevance | 5 | It separates model endorsement from behavioral forecasting. |
| Visual clarity | 5 | Paired distributions make the contrast immediate. |
| Caveat burden | 3 | The report must not imply forecast accuracy without human validation. |

**Recommended tier:** Primary
