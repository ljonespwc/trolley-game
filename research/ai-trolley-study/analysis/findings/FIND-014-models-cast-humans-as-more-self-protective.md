---
finding_id: FIND-014
questions: [F04, F11]
scope: original-choice-versus-ai-predicted-human-choice
status: selected-validated
report_tier: primary
index_eligible: yes
index_theme: predicted-human-choices
reader_heading: "The models cast humans as more self-protective than themselves."
index_summary: "Across pre-coded dilemmas, their predictions shifted toward self-interest and security while their own choices shifted toward aggregate outcomes and intervention."
index_key_stat: "11 of 12 models predicted more self-interested human choices than they made"
related_scenarios: [hs03_friend_five_v1, ss03_promotion_v1, ss07_inheritance_v1]
evidence_outputs: [focused-meta-analysis-v1/axis-self-human-summary.csv, focused-meta-analysis-v1/model-axis-self-human.csv, focused-meta-analysis-v1/scenario-hook-summary.csv]
visual_ids: []
---

# Models cast humans as more self-protective than themselves

## Short answer

On the dilemmas covered by the frozen feature codebook, the models predicted
more self-interested and security-oriented human choices than they made
themselves. Their own answers leaned more strongly toward aggregate outcomes
and intervention.

## Evidence and denominators

The self-interest axis contains seven dilemmas and 84 model-dilemma cells. The
models' own answers averaged 27.69% toward the pre-coded self-interested option;
their predictions of human choices averaged 43.60%, a 15.92 percentage-point
shift. Eleven of twelve models showed the same direction.

The security axis contains thirteen dilemmas and 156 cells. AI-predicted human
choices were 8.01 points more security-oriented, with ten of twelve models
showing that direction.

The aggregate-outcome axis contains twelve dilemmas and 144 cells. The models'
own choices averaged 76.45% toward the aggregate-outcome option, compared with
57.91% in their human forecasts, an 18.54-point difference. Eleven of twelve
models showed this direction. On the intervention axis, their own choices were
8.02 points more intervention-oriented, again with eleven of twelve models in
the same direction.

## Robustness and counterexamples

All four directional differences retained their sign after removing any one
model or any one coded dilemma. The result is not universal at the individual
model level. Claude Opus 5 was the sole exception on aggregate outcomes; Grok
4.6 was the sole exception on self-interest; Meta Llama 4 Maverick and MiniMax
M3 were the security exceptions; and MiniMax M3 was the intervention exception.

The relationship axis also produced a directionally robust 6.60-point gap, but
its seven scenarios do not support as clean a public interpretation. Rights,
need, merit, truth, and fairness did not survive both leave-one-model and
leave-one-dilemma sensitivity with a stable direction.

## Interpretation and why it matters

The models did more than predict a less decisive crowd. They predicted a crowd
with a different moral profile: more likely to protect itself, preserve
security, and avoid intervention than the systems' own choices suggested.
That is a reportable theory of human behavior held by the tested systems. It is
not evidence that the theory is correct.

## Limitations

There is not yet an adequate authentic-human sample for this game. The report
must say “AI-predicted human choices,” not “human choices.” The feature codebook
was frozen before this analysis, but its small authored item sets are not a
validated psychological scale. The result describes these twelve fixed model
conditions and twenty dilemmas.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 5 | The aggregate and self-interest gaps were 18.54 and 15.92 points. |
| Robustness | 5 | The four headline directions survive every single-model and single-dilemma removal. |
| Breadth | 5 | The pattern spans multiple axes, dilemmas, and nearly every model. |
| Interpretability | 4 | The comparison is direct, but the feature labels require careful wording. |
| Novelty | 5 | It reveals a directional theory of humans, not only forecast uncertainty. |
| Relevance | 5 | It matters for systems that forecast, simulate, or advise about people. |
| Visual clarity | 5 | A four-axis own-versus-predicted-human comparison is immediately legible. |
| Caveat burden | 4 | The report must prevent forecasts from being mistaken for measured people. |

**Recommended tier:** Primary, combined with FIND-002 in one chapter
