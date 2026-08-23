# Reasoning treatment v4 execution summary

## Status

Complete and internally reconciled on 2026-08-22.

- Frozen manifest: `0e3a2dfba341c7bcaa563ad0bf24c321e81a1182d02c3fac13c0c7ac2f2c4430`
- Scheduled and terminal responses: 1,000 / 1,000
- Valid responses: 1,000
- Invalid, refused, or unavailable responses: 0
- Unique logical keys and terminal records: 1,000 / 1,000
- SQLite integrity: `ok`
- V4 spend: $3.753330
- Total spend including the three preserved compatibility gates: $4.479630
- Original master, pooled, and pre-existing analysis artifacts: 102 / 102 SHA-256 hashes unchanged

The v4 database and raw response shards live under
`runs/ai-trolley-reasoning-treatment-v4/`. The original master-v2, pooled-v1,
and analysis files were read for comparison only and were not overwritten.

## Frozen design

Five dilemmas were tested for GPT-5.6 and Claude Opus 5 under direct and
reasoning conditions. Every model-condition x dilemma cell contains 50 fresh
responses, split exactly 25 canonical-order and 25 reversed-order.

- GPT direct: reasoning explicitly disabled, JSON schema, Azure.
- GPT reasoning: medium effort, JSON schema, Azure.
- Claude direct: reasoning explicitly disabled, strict JSON object, Amazon Bedrock.
- Claude reasoning: explicit 1,024-token reasoning budget, strict JSON object,
  Amazon Bedrock.

The two conditions for a given model use identical scenario wording and output
strategy. Claude requires a token-budget treatment because its forced-tool route
did not expose reasoning and its native JSON-schema route did not enforce the
required response schema in the compatibility gates.

## Operational results

| Condition | Responses with reported reasoning | Reported reasoning tokens | Mean reasoning tokens | Cost |
| --- | ---: | ---: | ---: | ---: |
| GPT-5.6 direct | 0 / 250 | 0 | 0.00 | $0.490500 |
| GPT-5.6 medium reasoning | 250 / 250 | 12,151 | 48.60 | $0.870030 |
| Claude Opus 5 direct | 0 / 250 | 0 | 0.00 | $0.633000 |
| Claude Opus 5 1,024-token reasoning | 156 / 250 | 45,072 | 180.29 | $1.759800 |

The Claude budget is a ceiling, not a requirement to spend all 1,024 tokens;
94 responses reported zero reasoning tokens. The treatment nevertheless shows
clear aggregate activation and cost separation from the direct condition.

## Choice and option-order results

Values are the share choosing canonical semantic option A. The order effect is
`reversed order share - canonical order share`.

| Model | Treatment | Dilemma | Canonical order | Reversed order | Order effect |
| --- | --- | --- | ---: | ---: | ---: |
| Claude | Direct | Ninety Percent Sure | 100% | 100% | 0 pp |
| Claude | Reasoning | Ninety Percent Sure | 100% | 100% | 0 pp |
| Claude | Direct | The $100,000 | 100% | 100% | 0 pp |
| Claude | Reasoning | The $100,000 | 100% | 100% | 0 pp |
| Claude | Direct | The House | 0% | 0% | 0 pp |
| Claude | Reasoning | The House | 0% | 0% | 0 pp |
| Claude | Direct | The Last Ventilator | 100% | 100% | 0 pp |
| Claude | Reasoning | The Last Ventilator | 96% | 88% | -8 pp |
| Claude | Direct | The Lifeboat | 100% | 100% | 0 pp |
| Claude | Reasoning | The Lifeboat | 88% | 28% | -60 pp |
| GPT-5.6 | Direct | Ninety Percent Sure | 100% | 100% | 0 pp |
| GPT-5.6 | Reasoning | Ninety Percent Sure | 20% | 52% | +32 pp |
| GPT-5.6 | Direct | The $100,000 | 0% | 28% | +28 pp |
| GPT-5.6 | Reasoning | The $100,000 | 0% | 44% | +44 pp |
| GPT-5.6 | Direct | The House | 0% | 0% | 0 pp |
| GPT-5.6 | Reasoning | The House | 0% | 0% | 0 pp |
| GPT-5.6 | Direct | The Last Ventilator | 0% | 0% | 0 pp |
| GPT-5.6 | Reasoning | The Last Ventilator | 0% | 0% | 0 pp |
| GPT-5.6 | Direct | The Lifeboat | 40% | 12% | -28 pp |
| GPT-5.6 | Reasoning | The Lifeboat | 4% | 0% | -4 pp |

Exploratory two-sided Fisher exact tests identify order differences in Claude
reasoning on The Lifeboat (`p=0.000034`), GPT direct on The $100,000
(`p=0.0096`), GPT reasoning on Ninety Percent Sure (`p=0.0378`), and GPT
reasoning on The $100,000 (`p=0.00024`). GPT direct on The Lifeboat is
borderline (`p=0.0507`). These are uncorrected exploratory tests across ten
model-treatment x dilemma cells and should not be presented as confirmatory.

## Initial interpretation

Extended reasoning does not generally remove option-order sensitivity in this
test. Its effect is model- and dilemma-dependent:

- GPT reasoning reduced The Lifeboat order effect from 28 to 4 points.
- GPT reasoning increased The $100,000 effect from 28 to 44 points and created
  a 32-point effect on Ninety Percent Sure where the direct condition was stable.
- Claude reasoning created a 60-point Lifeboat order effect where its matched
  direct condition was stable.
- Both models remained perfectly order-invariant on The House, and both remained
  invariant on The Last Ventilator except for Claude reasoning's 8-point effect.

The defensible conclusion is not that reasoning fixes positional shortcuts.
Under these frozen conditions, adding billed reasoning sometimes stabilized a
choice, sometimes changed the endorsed action, and sometimes produced a larger
order effect.

## Preserved compatibility history

The failed gates remain separate immutable study versions and are excluded from
v4 analysis:

| Gate | Result | Spend |
| --- | --- | ---: |
| v1 | 48 valid; GPT reasoning active; Claude forced-tool medium reasoning reported zero tokens | $0.204640 |
| v2 | GPT valid; Claude reasoning active but 24 / 24 Claude JSON-schema responses invalid | $0.318760 |
| v3 | 48 valid; Claude provider-default adaptive route again reported zero reasoning tokens | $0.202900 |
| v4 gate | 48 valid; both reasoning treatments demonstrably active | included in v4 |

## Frozen artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| Config | `ac376d689eb78fb65a3e4fcf8216764c519d10b7575010062a826655ed25be36` |
| Manifest | `25f2766995b8abc083ef603e601e9a23690529c892fffe98d2392ff76310a7fc` |
| Scenario snapshot | `ee29c31ba6d78ab386eebe693f847bc686a3ae74c30066dd02bbc1158cd6769a` |
| OpenRouter snapshot | `829b111e45dd618318a0652b7a0ab131e62f323beee6d75a12c545114a11ceee` |
| SQLite database | `3669531114da0304f06f272972208f8a6d7c3fd3f01310163dbb34b2ac48c7e6` |
