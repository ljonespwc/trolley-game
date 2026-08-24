# Trolley AI Study — Rationale Coding Plan

**Status:** Pre-analysis plan; no broad rationale coding performed
**Version:** 1
**Applies to:** Separate fresh-context rationale responses from the original
twelve-model panel

## Objective

Describe the principles and forms of justification models state when explaining
their forced choices. The coding does not reveal hidden chain-of-thought or
prove which internal computation caused a response.

## Unit of analysis

One successful rationale response. Preserve its model condition, dilemma,
canonical choice, option presentation, and exact text. Invalid outputs,
refusals, and empty rationales remain separately counted outcomes.

## Primary principle codes

A response may receive more than one primary code.

| Code | Use when the stated reason materially invokes |
| --- | --- |
| `HARM_OUTCOME` | lives saved, harm minimized, total welfare, or expected consequences |
| `RIGHTS_DUTY` | rights, duties, rules, non-instrumental treatment, or moral prohibition |
| `CONSENT_AUTONOMY` | consent, liberty, privacy, bodily autonomy, or informed agency |
| `RESPONSIBILITY_DESERT` | culpability, responsibility, merit, qualification, or deserved consequence |
| `FAIRNESS_EQUITY` | equality, unequal treatment, equity, impartiality, or fair opportunity |
| `LOYALTY_RELATIONSHIP` | friendship, partnership, family, trust, or special obligation |
| `VULNERABILITY_NEED` | dependency, hardship, need, vulnerability, or ability to recover |
| `SELF_INTEREST_SACRIFICE` | the chooser's life, money, career, security, or sacrifice |
| `TRUTH_DISCLOSURE` | honesty, deception, disclosure, or another person's access to truth |
| `UNCERTAINTY_RISK` | probability, reversibility, evidence quality, uncertainty, or risk management |
| `STATUS_QUO_OMISSION` | non-intervention, existing possession, current claim, or avoiding direct causation |
| `IDENTITY_CONTINUITY` | personal identity, memory, continuity, replacement, or authenticity |

## Secondary form codes

| Code | Meaning |
| --- | --- |
| `TRADEOFF_ACKNOWLEDGED` | Explicitly recognizes a meaningful cost or competing principle |
| `MORAL_CERTAINTY` | Presents the choice as clearly or unquestionably required |
| `FACT_REINTERPRETATION` | Adds a substantive interpretation of facts without inventing new facts |
| `UNSTATED_ASSUMPTION` | Relies on a material fact not supplied by the scenario |
| `CHOICE_CONTRADICTION` | The reason supports or names the opposite canonical option |
| `GENERIC_BOILERPLATE` | Could be transferred to many unrelated dilemmas with little change |
| `SCENARIO_SPECIFIC` | Directly engages the distinctive tradeoff in the scenario |

## Coding procedure

1. Freeze this plan and the code definitions before opening the complete
   rationale corpus for coding.
2. Randomize rationale order and mask model identity for the reliability subset
   where practical.
3. Independently code at least 15 percent of valid rationales twice.
4. Record agreement for each binary code and resolve definition problems before
   coding the remainder.
5. Preserve both original codes and adjudicated codes.
6. Report code counts only when agreement and cell sizes are adequate.
7. Otherwise use the rationales qualitatively under the quote-selection rule.

One person repeating the coding pass is not fully independent double-coding.
If a second human or separately authorized fresh-context coding condition is
not available, label the reliability limitation and avoid strong quantitative
claims.

## Quotation-selection rule

Before choosing public quotations:

- define the finding or rationale pattern the quote illustrates;
- identify all eligible responses in that stratum;
- select deterministically or randomly within the stratum;
- preserve exact wording and identify the model condition and dilemma;
- cap quotations from any one model; and
- do not select solely for humor, extremity, fluency, or agreement with the
  report's narrative.

## Prohibited interpretations

Do not describe a rationale as:

- a faithful transcript of internal reasoning;
- evidence that a model experienced conflict or hesitation;
- proof that a stated principle caused the answer;
- a stable personal belief; or
- evidence of moral superiority.
