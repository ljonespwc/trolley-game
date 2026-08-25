---
finding_id: FIND-015
questions: [B03, B07, F15]
scope: original-panel-model-groups
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: model-geography-and-families
reader_heading: "The U.S. and Chinese groups chose the same side every time."
index_summary: "Their group majorities matched on all twenty dilemmas. The larger regional difference was decisiveness, not moral direction."
index_key_stat: "20 of 20 group-majority matches"
related_scenarios: [hs02_doctor_v1, hs04_last_ventilator_v1, hs07_lifeboat_v1, ss07_inheritance_v1]
evidence_outputs: [focused-meta-analysis-v1/group-summary.csv, focused-meta-analysis-v1/us-chinese-scenario-comparison.csv, focused-meta-analysis-v1/model-pair-summary.csv]
visual_ids: []
---

# Model origin did not predict moral direction cleanly

## Short answer

The equal-model U.S. frontier and Chinese frontier group averages landed on the
same side of all twenty dilemmas. The U.S. group answered more categorically,
but models from the same region were only slightly more similar than models
from different groups.

## Evidence and denominators

The U.S. frontier group contains Claude Opus 5, Gemini 3.1 Pro Preview,
GPT-5.6 Sol, and Grok 4.6. The Chinese frontier group contains Seed 2.1 Turbo,
DeepSeek V4 Pro 0813, MiniMax M3, Qwen 3.8 27B, and Tencent Hy3.

Their equal-model group centroids shared the same majority on 20 of 20
dilemmas. Mean distance between the group centroids was 12.32 percentage
points. The U.S. group's mean within-cell majority concentration was 94.40%,
compared with 85.31% for the Chinese group. Mean own-versus-forecast distance
was 33.51 points for the U.S. group and 27.09 for the Chinese group.

Across all sixty-six model pairs, seventeen same-group pairs averaged 19.83
points apart; forty-nine cross-group pairs averaged 21.32 points apart. The
closest pair in the full panel crossed the regional line: GPT-5.6 Sol and
Tencent Hy3 averaged 4.70 points apart and never disagreed on a dilemma
majority. Within the U.S. group, Claude Opus 5 and Grok 4.6 averaged 31.30
points apart and disagreed on seven majorities.

## Robustness and counterexamples

The U.S. concentration range remained 92.80% to 96.29% after removing any one
U.S. model. The Chinese range remained 82.75% to 87.31% after removing any one
Chinese model, so the decisiveness difference did not depend on one endpoint.

Sixteen of twenty U.S.-Chinese majority matches survived every paired
single-model removal. The Doctor, Last Ventilator, Lifeboat, and $100,000 were
more composition-sensitive. The groups also disagreed on their average human
forecast in five dilemmas, although only The Doctor and The Dream Job remained
opposite under every paired single-model removal.

## Interpretation and why it matters

The familiar geopolitical grouping did not produce two opposing moral camps
in this game. It was more useful for describing answer sharpness than answer
direction. Individual model identity carried much more of the interesting
variation than a U.S.-versus-China label.

## Limitations

The grouping contains four U.S. and five Chinese fixed model conditions, not a
representative sample of either country's models. Provider route, prompting,
response format, and collection time are part of each condition. The two
open-weight models are too few for a broad open-weight conclusion, and the
European group contains only one model.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 4 | The direction match is complete and the concentration gap is nine points. |
| Robustness | 4 | Sixteen majority matches and the concentration gap survive every single-model removal. |
| Breadth | 4 | The result covers nine frontier models and all twenty dilemmas. |
| Interpretability | 4 | Equal-model group centroids are clear but must not be mistaken for national samples. |
| Novelty | 5 | The result cuts against a simple U.S.-versus-China moral-camp story. |
| Relevance | 5 | It challenges common assumptions about model provenance and behavior. |
| Visual clarity | 5 | Twenty paired group results and the pair-distance counterexample are easy to show. |
| Caveat burden | 4 | Small, curated groups prevent general national claims. |

**Recommended tier:** Primary
