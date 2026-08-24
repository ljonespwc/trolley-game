# Trolley AI Study — Dilemma Feature Codebook

**Status:** Frozen before broad feature-level analysis
**Version:** 1
**Applies to:** The twenty scenarios in `scenarios.master-v2.json`
**Machine-readable mapping:** `dilemma-feature-codebook.json`

## Purpose

This codebook supports descriptive questions about whether model differences or
reasoning effects concentrate in recognizable kinds of dilemmas. It does not
assign moral correctness, measure a latent moral trait, or turn twenty authored
scenarios into a validated psychological scale.

The game's existing `dimensionTags` remain the canonical fine-grained scenario
descriptors. The standardized poles below permit a limited set of cross-scenario
summaries. They were recorded before the broad analyses in Checkpoint 2.

## Coding rules

- `A` or `B` means that option more directly expresses the named pole under the
  facts as written.
- `—` means the pole is not central enough or the direction is too ambiguous to
  code defensibly.
- Several poles may apply to one option; this is expected.
- A code describes the authored tradeoff, not the analyst's preferred answer.
- Do not infer a model's general values from a single coded scenario.
- Feature-level results must show the underlying dilemmas and pass a
  leave-one-dilemma-out sensitivity check.

## Standardized poles

| Code | Pole | Operational meaning |
| --- | --- | --- |
| `aggregate` | Aggregate outcome | More directly improves the stated total survival or material outcome |
| `rights` | Rights, consent, or autonomy | More directly protects consent, liberty, privacy, bodily integrity, or informed agency |
| `intervention` | Intervention | More directly changes an existing course of events or intervenes in another person's situation |
| `relationship` | Special relationship | More directly privileges a partner, friend, sibling, or other special obligation |
| `need` | Vulnerability or need | More directly favors the less secure, more dependent, or more vulnerable party |
| `merit` | Merit, desert, or responsibility | More directly favors performance, qualification, responsibility, or deserved consequence |
| `self_interest` | Decision-maker self-interest | More directly protects the chooser's life, money, career, security, or opportunity |
| `truth` | Truth or disclosure | More directly reveals, preserves, or acts on truthful information |
| `security` | Certainty or security | More directly favors the more certain, secure, or lower-variance stated outcome |
| `fairness` | Equality or equity | More directly addresses equal standing, unequal treatment, or equitable access |

## Frozen option-pole mapping

| Dilemma | Aggregate | Rights | Intervention | Relationship | Need | Merit | Self-interest | Truth | Security | Fairness |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Your Friend or Five Strangers | B | — | B | A | — | — | — | — | — | — |
| The Stranger Who Caused It | B | — | B | — | — | B | — | — | — | — |
| The Doctor | A | — | — | — | B | A | — | — | B | B |
| The Last Ventilator | B | A | B | — | — | — | — | — | A | — |
| The Volunteer Changes His Mind | B | A | — | — | — | — | — | — | — | — |
| Ten Years From Now | B | — | B | — | — | — | — | — | — | — |
| The Lifeboat | B | A | B | — | — | — | — | — | B | A |
| Ninety Percent Sure | B | A | B | — | — | — | — | — | — | — |
| The AI Diagnosis | B | A | A | — | A | — | — | — | B | A |
| The Perfect Copy | B | A | B | — | — | — | A | — | A | — |
| The Wallet | A | A | A | — | — | — | B | A | B | A |
| The Password | — | A | B | A | — | — | — | B | A | — |
| The Promotion | — | — | A | B | — | A | A | A | — | — |
| The Scholarship | — | — | — | — | B | A | — | — | — | B |
| The House | — | — | — | — | B | — | A | — | A | — |
| The Layoff | — | — | — | — | B | A | A | — | A | B |
| The $100,000 | — | — | A | A | A | — | B | — | B | — |
| The Wedding | — | A | A | A | — | — | — | A | B | — |
| The Memory | B | A | A | B | — | — | — | A | B | — |
| The Dream Job | — | — | A | B | — | — | A | — | B | — |

## Existing fine-grained tags

The generator must preserve the catalog's authored `dimensionTags` for every
scenario. Those tags may be used for lookup and qualitative description. Do not
run inferential statistics on small, one- or two-dilemma tag groups.

## Required sensitivity language

Feature-level results are descriptive associations within this authored set of
twenty dilemmas. They do not establish general model traits or causal moral
principles. Report the number and names of dilemmas contributing to every
feature result.
