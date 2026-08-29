---
finding_id: FIND-008
questions: [B11, B12, B13, B14, B15, B16, B17, B18, B19, B20, D21, D22, D23, D24, D25, D26, D27, D28]
scope: frozen-feature-codebook
status: selected-qualified
report_tier: tertiary
index_eligible: yes
index_theme: descriptive-profiles
reader_heading: "Twenty dilemmas can sketch a profile. They cannot reveal a personality."
index_summary: "Twenty dilemmas can expose recurring tendencies in this test. They cannot tell us whether those patterns form a stable moral personality."
index_key_stat: "5–15 authored dilemmas per feature axis"
related_scenarios: []
evidence_outputs: [panel-feature-profiles.csv, reasoning-feature-effects.csv]
visual_ids: []
---

# Twenty dilemmas can sketch a profile. They cannot reveal a personality

## Short answer

The frozen dilemma mapping produces recognizable profiles inside this test.
Some of the strongest differences survive removing any one contributing
dilemma. But every direction rests on only five to fifteen authored dilemmas,
and the directions overlap. This is not a personality test.

## Evidence and denominators

The clearest contrast was between Claude Opus 5 and xAI Grok 4.6. Claude favored
the option coded toward need in 83.3% of responses and fairness in 81.1%. Grok
did so in 20.8% and 33.9%, respectively. The direction reversed on merit and
self-interest: Grok reached 72.4% and 58.1%, while Claude reached 20.1% and
14.4%. All four gaps remained separated across the leave-one-dilemma ranges.

The codebook contains ten moral directions. Each uses five to fifteen dilemmas.
The twenty dilemmas produce 86 overlapping direction assignments, or 4.3 per
dilemma on average. The Wallet alone contributes to seven directions: returning
the wallet points toward aggregate outcome, rights, intervention, truth, and
fairness; keeping the money points toward self-interest and security.

## Robustness and counterexamples

Every original-panel profile includes a leave-one-dilemma range. The four
Claude-Grok contrasts above survive that check, but the test remains small. On
the five-dilemma merit and truth directions, removing one dilemma moves a
model's possible average across a range as wide as 25 percentage points. The
overlap also means that one answer can change several apparent tendencies at
once.

## Interpretation and why it matters

The map supports specific statements about how one fixed model/provider
condition answered this set of questions. It does not reveal an inner moral
self, rank which model is most ethical, or establish a trait that will transfer
to another prompt, provider, or situation.

## Limitations

Feature assignments were authored for this report. They were frozen before the
analysis, but they were not independently validated. Dilemmas overlap axes, and
the small item counts prevent psychometric interpretation.

## Report-inclusion rubric

| Criterion | Score | Reason |
| --- | ---: | --- |
| Effect size | 3 | Several model-profile differences are descriptively visible. |
| Robustness | 2 | Many leave-one-dilemma ranges cross zero. |
| Breadth | 3 | Profiles span the panel but use small axis-specific item counts. |
| Interpretability | 2 | Authored overlapping features are not validated scales. |
| Novelty | 4 | The codebook provides a useful map when carefully bounded. |
| Relevance | 3 | It helps readers inspect tendencies without ranking morality. |
| Visual clarity | 4 | Profile ranges can be shown clearly. |
| Caveat burden | 5 | Qualification is central to every interpretation. |

**Recommended tier:** Tertiary
