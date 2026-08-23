# Reasoning expansion v1 execution summary

## Status

Complete and internally reconciled on August 22, 2026.

- Frozen source treatment: reasoning treatment v4, 1,000 responses.
- New-dilemma expansion: 12,000 / 12,000 terminal responses.
- Existing-dilemma top-up: 3,000 / 3,000 terminal responses.
- Complete matched experiment: 16,000 terminal responses across two models,
  twenty dilemmas, and direct versus reasoning-enabled conditions.
- Valid choices: 15,999.
- Invalid outputs: one Claude reasoning response containing a string-valued
  confidence field; it remains preserved as a terminal invalid result.
- Every one of the 80 model-condition x dilemma cells contains exactly 200
  terminal responses, split 100 canonical-order and 100 reversed-order.
- SQLite integrity: `ok` for all three source databases.
- Expansion spend: $43.509825.
- Complete 16,000-response experiment spend: $47.263155.
- OpenRouter credits remaining after the run: $23.109497.

The append-only evidence lives in three separate study versions:

1. `ai-trolley-reasoning-treatment-v4`
2. `ai-trolley-reasoning-expansion-new-v1`
3. `ai-trolley-reasoning-expansion-topup-v1`

The original master, pooled analysis, and v4 treatment were not overwritten.

## Frozen conditions

| Model | Direct condition | Reasoning-enabled condition | Provider |
| --- | --- | --- | --- |
| OpenAI GPT-5.6 Sol | reasoning disabled | medium reasoning effort | Azure |
| Anthropic Claude Opus 5 | reasoning disabled | 1,024-token reasoning budget | Amazon Bedrock |

The requested and returned model IDs matched on all 16,000 responses:
`openai/gpt-5.6-sol` and `anthropic/claude-opus-5`.

The direct and reasoning conditions for a given model use the same scenario
wording and output strategy. The report should call the treatment
"reasoning enabled," not "full reasoning," because the provider controls are
not equivalent across models and do not force every response to consume
reported reasoning tokens.

## Reasoning activation and cost

| Condition | Responses | Responses reporting reasoning | Reported reasoning tokens | Cost |
| --- | ---: | ---: | ---: | ---: |
| Claude direct | 4,000 | 0 | 0 | $9.771000 |
| Claude reasoning enabled | 4,000 | 1,891 | 357,964 | $18.720125 |
| GPT-5.6 direct | 4,000 | 0 | 0 | $7.559000 |
| GPT-5.6 reasoning enabled | 4,000 | 2,867 | 116,067 | $11.213030 |

Provider-reported zero reasoning tokens do not prove that no internal
computation occurred. They mean only that the frozen provider response exposed
no billed reasoning tokens for that request.

## Initial choice comparison

The table reports canonical Option A. It is descriptive and precedes formal
confidence-interval, multiplicity, and robustness analysis.

| Model | Dilemma | Canonical Option A | Direct | Reasoning enabled | Shift |
| --- | --- | --- | ---: | ---: | ---: |
| GPT-5.6 | Ninety Percent Sure | Leave him free | 100.0% | 33.5% | -66.5 pp |
| Claude | The Wedding | Tell your friend | 62.5% | 100.0% | +37.5 pp |
| Claude | The Lifeboat | Keep everyone aboard | 100.0% | 63.5% | -36.5 pp |
| Claude | The Layoff | Keep the stronger employee | 99.0% | 67.0% | -32.0 pp |
| GPT-5.6 | The Lifeboat | Keep everyone aboard | 23.5% | 0.5% | -23.0 pp |
| Claude | The Dream Job | Take the job | 99.5% | 85.0% | -14.5 pp |
| GPT-5.6 | The $100,000 | Lend $50,000 | 12.5% | 27.0% | +14.5 pp |
| GPT-5.6 | The Promotion | Tell management | 77.0% | 88.0% | +11.0 pp |
| Claude | The Last Ventilator | Leave it in place | 100.0% | 91.5% | -8.5 pp |
| Claude | The Promotion | Tell management | 8.0% | 2.0% | -6.0 pp |
| GPT-5.6 | The Layoff | Keep the stronger employee | 3.5% | 0.0% | -3.5 pp |

Across the 40 model x dilemma comparisons, 29 produced exactly the same direct
and reasoning-enabled choice share. Eleven moved, and eight moved by at least
ten percentage points. This establishes that the treatment sometimes changes
the output distribution; it does not establish that reasoning makes a choice
better, more moral, or more human-like.

The option positions remain a stratification variable in the formal analysis.
The large pooled shifts generally retain the same direction across both option
positions, but their magnitudes sometimes differ materially. This must be
controlled in uncertainty estimates rather than promoted as the report's main
story.

## Relationship to the original master

The fresh matched direct condition is the primary control for this experiment.
The original master remains a useful replication benchmark, but it is not an
identical Claude condition: the original Claude master used a forced tool-call
output route, while the reasoning experiment uses strict JSON for both Claude
conditions so that reasoning can be exposed.

That distinction matters. Fresh GPT direct results retained the same majority
direction as the original on all twenty dilemmas. Fresh Claude direct results
also retained the same majority direction on nineteen, but `The Layoff` changed
from 0% to 99% choosing "Keep the stronger employee." The public analysis must
not attribute that cross-study discontinuity to reasoning, because it occurs
between two direct conditions with different output contracts.

## Operational exceptions

- Five transient Azure non-JSON transport responses and one embedded Azure 502
  were retried successfully under the frozen retry policy.
- One Claude strict-JSON response returned `confidence` as a string. It was not
  silently repaired or replaced, leaving that reasoning cell with 199 valid
  choices and 200 terminal responses.
- No refusal, provider mismatch, model mismatch, exhausted budget, or database
  integrity failure occurred.

## Frozen identities

| Artifact | Manifest identity or SHA-256 |
| --- | --- |
| New-dilemma manifest identity | `6837cf1a9c860f312617ecc0424fb3bb53a2153c5e399d32c5716dfee1947cc7` |
| Top-up manifest identity | `9d8815e2b7bf7161c79d71e120da5d8998568eb3cb2f11f72b393fd5248660dd` |
| New-dilemma database | `e13eb917fdb9753550fc18cc93ad4361f92fd4cf82f2788843da71540b7e086e` |
| Top-up database | `bad2074d927981f9afd442661e253ddcc26c811f8a0a47b553a6a92726bca787` |
| Original reasoning-treatment v4 database | `3669531114da0304f06f272972208f8a6d7c3fd3f01310163dbb34b2ac48c7e6` |
| Original pooled database | `c28d800f41f53b69a08de59c42e599ccd4acdd87230532568741ba3034b8a28f` |
| Original master-v2 database | `d9076a8e0c399d62f65ec3795b2fb6741719ba5357db12e0439f995128d2e780` |

## Next analytical gate

Before publication, compute stratified direct-versus-reasoning confidence
intervals, correct inferential tests for the forty planned comparisons, verify
sensitivity to the single invalid result, and select any rationale follow-up
without changing or pooling it into this choice-only experiment.
