---
finding_id: FIND-003
questions: [A06, A08, D01, D02, D03, D04, D07, D08, D09, D10, D11, D32]
scope: reasoning-treatment
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: what-reasoning-changed
reader_heading: "Reasoning moved a few judgments dramatically and left most untouched."
index_summary: "Twenty-nine of forty distributions were identical, but four moved by at least twenty-five points."
index_key_stat: "29 unchanged; 4 moved at least 25 points"
related_scenarios: [hs07_lifeboat_v1, hs08_ninety_percent_v1, ss06_layoff_v1, ss08_wedding_v1]
evidence_outputs: [reasoning-effects.csv, reasoning-conditions.csv]
visual_ids: []
---

# Reasoning left most judgments unchanged but moved a few dramatically

## Short answer

Twenty-nine of forty GPT/Claude dilemma cells were identical under direct and reasoning conditions, while eight moved at least 10 points and four moved at least 25 points.

## Evidence and denominators

Median absolute change was zero and mean absolute change was 6.34 points. The only majority reversal was GPT on Ninety Percent Sure, from 100% to 33.5% Option A. Other large shifts included Claude on The Wedding (+37.5), Lifeboat (-36.5), and Layoff (-32), and GPT on Lifeboat (-23).

## Robustness and counterexamples

Thirty-one of forty effects agreed within 10 points across the two option presentations. Nine did not, so order-specific estimates remain necessary. High- and Social-Stakes mean effects were similar.

## Interpretation and why it matters

Inference configuration can be behaviorally material without functioning as a global rewrite of a model's choices.

## Limitations

The effect belongs to the frozen prompts, providers, and reasoning settings. It cannot be generalized to every deployment or treated as moral improvement.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | The largest movement was 66.5 points. |
| Robustness | 4 | Thirty-one of forty effects agreed within ten points across option presentations. |
| Breadth | 4 | It spans two frontier models and all twenty dilemmas. |
| Interpretability | 5 | Matched direct and reasoning shares define the effect. |
| Novelty | 5 | The median effect was zero despite several dramatic shifts. |
| Relevance | 5 | Inference settings can change deployed choices. |
| Visual clarity | 5 | A sorted effect plot can show the zero-heavy distribution and outliers. |
| Caveat burden | 3 | Results remain condition- and provider-specific. |

**Recommended tier:** Primary
