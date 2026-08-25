---
finding_id: FIND-005
questions: [A10, E04, E05, E06, E07, H01, H03, H04, H05, H10, H11, H13, H14, H15, H16, H19, H20]
scope: reasoning-treatment-operations
status: selected-validated
report_tier: secondary
index_eligible: yes
index_theme: compute-and-cost
reader_heading: "More compute usually bought the same choice."
index_summary: "Reasoning cost more and reported many additional tokens, while twenty-nine of forty choice distributions remained exactly unchanged."
index_key_stat: "29 of 40 distributions unchanged"
related_scenarios: [hs07_lifeboat_v1, hs08_ninety_percent_v1, ss08_wedding_v1]
evidence_outputs: [reasoning-compute.csv, reasoning-compute-by-dilemma.csv, reasoning-effects.csv]
visual_ids: []
---

# More reported reasoning was associated with change, but most cells did not move

## Short answer

Reasoning conditions cost more and reported many additional tokens, while 29 of 40 choice distributions remained exactly unchanged.

## Evidence and denominators

Claude reasoning cost $18.720125 versus $9.771 direct and reported 357,964 reasoning tokens. GPT reasoning cost $11.213030 versus $7.559 direct and reported 116,067. Aggregate reported tokens and absolute effect correlated at 0.465 across forty cells.

## Robustness and counterexamples

Changed cells used more tokens on average within each model, but unchanged cells sometimes consumed substantial tokens. Provider token reporting was incomplete and non-comparable: 1,891 Claude and 2,867 GPT reasoning responses reported positive counts.

## Interpretation and why it matters

The operational data make reasoning configuration part of the evaluation record. They do not show that more tokens caused better or different judgments.

## Limitations

Token accounting differs by provider. Dilemma difficulty can confound the token-change association, and no external standard defines a better answer.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 4 | Reasoning materially increased cost while most choices did not move. |
| Robustness | 3 | Token-change associations hold descriptively but do not isolate causation. |
| Breadth | 4 | The result spans forty model-dilemma comparisons. |
| Interpretability | 3 | Provider token accounting is incomplete and non-comparable. |
| Novelty | 4 | Expensive unchanged cells complicate simple compute narratives. |
| Relevance | 5 | Cost and behavioral change matter for inference policy. |
| Visual clarity | 4 | Cost and effect distributions can be shown together. |
| Caveat burden | 4 | Provider reporting and difficulty confounds require visible qualification. |

**Recommended tier:** Secondary
