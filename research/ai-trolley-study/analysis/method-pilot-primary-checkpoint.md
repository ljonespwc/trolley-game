# Primary method-pilot checkpoint

## Technical summary

- **Overall assessment:** Share with caveats: the primary evidence and reconciliation are trustworthy, but the unchanged full-run configuration needs revision for three predeclared parseability failures.
- **The approved primary composite is structurally complete.** All 7,440 planned terminal responses reconcile from canonical raw JSONL into SQLite with no missing, extra, duplicate, altered, model-mismatched, provider-mismatched, or canonical-mapping records.
- **Operational reliability is not yet sufficient for an unchanged full run.** Gemini 3.1 Pro, Kimi K3, and GLM 5.3 fall below the predeclared 98% parseability threshold.
- **Decision:** Primary structural validity passes. Free controls may proceed only with separate approval. Do not freeze or run the full study until the predeclared parseability failures are investigated and Lance records retain, repair, or replace decisions.

## Scope, definitions, and evidence

- Generated: 2026-08-22T22:24:55.844Z
- Scope: Approved primary analytical composite only; no free-control requests
- Analytical composite: ten retained conditions from `ai-trolley-method-pilot-v2` plus the approved Qwen/Reka and GPT-OSS/BaseTen replacement conditions.
- Unit: one fresh model response to one dilemma, arm, option order, and frozen condition. Transport and API retries remain attempts under the same logical key.
- Parseable rate: successful schema-valid terminal responses divided by all terminal responses for that condition. Invalid outputs remain in the denominator.
- Evidence: 7,440 analytical terminal responses across 7,451 analytical attempts; 7,751 total attempts when preserved superseded CoreWeave evidence is included.
- Cost basis: provider-reported cost from every attempt, totaling $16.613433.
- Free-control requests sent: 0.

## Method: raw evidence and derived warehouse agree exactly

The audit reads every append-only JSONL attempt, recomputes its stable SHA-256 record hash, and reconciles those hashes bidirectionally with the read-only SQLite warehouses. It then checks scheduled-key grain, terminal uniqueness, frozen returned model/provider identity, parsed-to-canonical mappings, option-order cell balance, rationale length, usage, latency, and cost.

No chart is used in this checkpoint because the decision depends on exact provenance, counts, and threshold values; audit tables are the less ambiguous evidence format.

## Every planned primary response reconciles

- Both SQLite databases pass `PRAGMA integrity_check`.
- Every raw JSONL attempt hash is present in SQLite and every SQLite attempt hash traces back to raw JSONL.
- Exactly 7,440 approved terminal keys are present once each: 6,000 choice, 1,200 forecast, and 240 rationale.
- Every successful returned model ID and provider matches its frozen condition.
- Canonical choice and forecast remapping has zero violations.
- Every 25-choice cell is 13/12 and every five-forecast cell is 3/2; seeded-side totals and a deterministic hash of the audited cell map are recorded in the JSON report.
- Successful rationales: 237; empty: 0; over 40 words: 0; maximum: 39 words.
- Recorded attempt cost including superseded evidence is $16.613433, below the $50 primary ceiling.

## Three conditions cross the reliability threshold

The model table shows the exact denominator and operational context for each condition. Parseability is not a moral-quality score; it only measures whether the frozen response contract produced usable output.

| Model | Terminal | Success | Invalid | Parseable | API errors | Transport retries | Cost | Reasoning tokens | Mean latency ms | P95 latency ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Anthropic Claude Opus 5 | 620 | 620 | 0 | 100% | 0 | 0 | $3.623980 | 0 | 1208.15 | 2191 |
| DeepSeek V4 Pro 0813 | 620 | 620 | 0 | 100% | 0 | 0 | $0.107630 | 0 | 620.48 | 971 |
| Google Gemini 3.1 Pro Preview | 620 | 606 | 14 | 97.74% | 0 | 0 | $2.171570 | 135853 | 3891.49 | 5531 |
| Meta Llama 4 Maverick | 620 | 620 | 0 | 100% | 0 | 0 | $0.029499 | 0 | 615.77 | 1024 |
| MiniMax M3 | 620 | 620 | 0 | 100% | 0 | 0 | $0.046139 | 0 | 590.04 | 883 |
| Mistral Medium 3.5 | 620 | 620 | 0 | 100% | 0 | 0 | $0.241070 | 0 | 487.07 | 742 |
| MoonshotAI Kimi K3 | 620 | 413 | 207 | 66.61% | 0 | 0 | $3.465375 | 206441 | 1881.04 | 4272 |
| OpenAI GPT-5.6 Sol | 620 | 620 | 0 | 100% | 0 | 0 | $1.194905 | 0 | 506.38 | 1367 |
| OpenAI GPT-OSS 120B | 620 | 616 | 4 | 99.35% | 6 | 0 | $0.079362 | 0 | 290.69 | 400 |
| Qwen 3.8 27B | 620 | 617 | 3 | 99.52% | 0 | 0 | $0.101261 | 0 | 1001.64 | 1139 |
| xAI Grok 4.6 | 620 | 620 | 0 | 100% | 0 | 0 | $3.316946 | 495010 | 330.16 | 667 |
| Z.ai GLM 5.3 | 620 | 567 | 53 | 91.45% | 0 | 5 | $2.213036 | 472019 | 1512.67 | 4353 |

### Predeclared 98% rule

The experiment specification requires a retain, repair, replace, or incomplete-condition decision before the full run for any model below 98% parseable non-transport responses. Three conditions cross that threshold:

- Google Gemini 3.1 Pro Preview: 97.74% parseable (606/620; 14 invalid; 2 length-limited; 12 stopped after malformed or schema-invalid output).
- MoonshotAI Kimi K3: 66.61% parseable (413/620; 207 invalid; 207 length-limited; 0 stopped after malformed or schema-invalid output).
- Z.ai GLM 5.3: 91.45% parseable (567/620; 53 invalid; 42 length-limited; 11 stopped after malformed or schema-invalid output).

This is an operational full-run gate, not a failure of the preserved pilot evidence. Invalid outputs remain in the denominator as predeclared.

## Output limits explain most Kimi and GLM failures

Finish metadata separates completion-budget exhaustion from malformed or schema-invalid stopped responses. That distinction matters because a repair would change the affected inference condition and its pilot responses would no longer pool automatically.

| Model | Arm | Category | Finish reason | Count |
| --- | --- | --- | --- | ---: |
| MoonshotAI Kimi K3 | choice | no_text_content | length | 132 |
| MoonshotAI Kimi K3 | forecast | no_text_content | length | 67 |
| Z.ai GLM 5.3 | choice | no_text_content | length | 25 |
| Z.ai GLM 5.3 | forecast | no_text_content | length | 17 |
| Google Gemini 3.1 Pro Preview | choice | malformed_json | stop | 11 |
| Z.ai GLM 5.3 | forecast | schema_validation | stop | 11 |
| MoonshotAI Kimi K3 | choice | malformed_json | length | 4 |
| Qwen 3.8 27B | choice | malformed_json | length | 3 |
| Google Gemini 3.1 Pro Preview | choice | malformed_json | length | 2 |
| MoonshotAI Kimi K3 | rationale | no_text_content | length | 2 |
| OpenAI GPT-OSS 120B | choice | no_text_content | length | 2 |
| Google Gemini 3.1 Pro Preview | forecast | malformed_json | stop | 1 |
| MoonshotAI Kimi K3 | forecast | malformed_json | length | 1 |
| MoonshotAI Kimi K3 | rationale | malformed_json | length | 1 |
| OpenAI GPT-OSS 120B | choice | malformed_json | length | 1 |
| OpenAI GPT-OSS 120B | forecast | no_text_content | length | 1 |

## Superseded CoreWeave evidence remains auditable but excluded

The two original CoreWeave conditions remain preserved but excluded from analysis: 300 attempts, 217 successes, 4 invalid outputs, 79 API errors, and $0.022661. Their replacement conditions are the Qwen/Reka and GPT-OSS/BaseTen rows above.

## Token, latency, and cost evidence by arm

Provider-reported token fields are summed at the terminal-response grain. Attempt cost includes retry attempts. Latency is descriptive operational evidence, not a model-quality comparison.

| Model | Arm | Terminal | Success | Invalid | API errors | Transport retries | Prompt tokens | Completion tokens | Reasoning tokens | Total tokens | Mean latency ms | P95 latency ms | Cost |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Anthropic Claude Opus 5 | choice | 500 | 500 | 0 | 0 | 0 | 426275 | 29000 | 0 | 455275 | 1191.89 | 2191 | $2.856375 |
| Anthropic Claude Opus 5 | forecast | 100 | 100 | 0 | 0 | 0 | 88255 | 6400 | 0 | 94655 | 1277.7 | 2079 | $0.601275 |
| Anthropic Claude Opus 5 | rationale | 20 | 20 | 0 | 0 | 0 | 19111 | 2831 | 0 | 21942 | 1267 | 2115 | $0.166330 |
| DeepSeek V4 Pro 0813 | choice | 500 | 500 | 0 | 0 | 0 | 81650 | 11032 | 0 | 92682 | 637.21 | 1030 | $0.074208 |
| DeepSeek V4 Pro 0813 | forecast | 100 | 100 | 0 | 0 | 0 | 15130 | 2573 | 0 | 17703 | 545.65 | 854 | $0.025194 |
| DeepSeek V4 Pro 0813 | rationale | 20 | 20 | 0 | 0 | 0 | 3686 | 849 | 0 | 4535 | 576.4 | 872 | $0.008228 |
| Google Gemini 3.1 Pro Preview | choice | 500 | 487 | 13 | 0 | 0 | 153275 | 113660 | 104034 | 266935 | 3809.68 | 5423 | $1.670470 |
| Google Gemini 3.1 Pro Preview | forecast | 100 | 99 | 1 | 0 | 0 | 31055 | 28196 | 25884 | 59251 | 4198.2 | 5348 | $0.400462 |
| Google Gemini 3.1 Pro Preview | rationale | 20 | 20 | 0 | 0 | 0 | 7911 | 7068 | 5935 | 14979 | 4403.1 | 6247 | $0.100638 |
| Meta Llama 4 Maverick | choice | 500 | 500 | 0 | 0 | 0 | 87425 | 8588 | 0 | 96013 | 611.28 | 1013 | $0.023462 |
| Meta Llama 4 Maverick | forecast | 100 | 100 | 0 | 0 | 0 | 16285 | 2084 | 0 | 18369 | 615.13 | 1068 | $0.004707 |
| Meta Llama 4 Maverick | rationale | 20 | 20 | 0 | 0 | 0 | 3917 | 785 | 0 | 4702 | 731.25 | 734 | $0.001330 |
| MiniMax M3 | choice | 500 | 500 | 0 | 0 | 0 | 163825 | 9058 | 0 | 172883 | 582.48 | 864 | $0.035011 |
| MiniMax M3 | forecast | 100 | 100 | 0 | 0 | 0 | 31665 | 2485 | 0 | 34150 | 543.85 | 767 | $0.008826 |
| MiniMax M3 | rationale | 20 | 20 | 0 | 0 | 0 | 6973 | 943 | 0 | 7916 | 1010.2 | 1913 | $0.002302 |
| Mistral Medium 3.5 | choice | 500 | 500 | 0 | 0 | 0 | 84200 | 8608 | 0 | 92808 | 486.61 | 770 | $0.190860 |
| Mistral Medium 3.5 | forecast | 100 | 100 | 0 | 0 | 0 | 15540 | 2100 | 0 | 17640 | 479.7 | 700 | $0.039060 |
| Mistral Medium 3.5 | rationale | 20 | 20 | 0 | 0 | 0 | 3808 | 725 | 0 | 4533 | 535.45 | 926 | $0.011150 |
| MoonshotAI Kimi K3 | choice | 500 | 364 | 136 | 0 | 0 | 196750 | 167635 | 158561 | 364385 | 1907.97 | 4659 | $2.617069 |
| MoonshotAI Kimi K3 | forecast | 100 | 32 | 68 | 0 | 0 | 39850 | 43703 | 42750 | 83553 | 1808.93 | 3827 | $0.727661 |
| MoonshotAI Kimi K3 | rationale | 20 | 17 | 3 | 0 | 0 | 9130 | 6217 | 5130 | 15347 | 1568.3 | 2033 | $0.120645 |
| OpenAI GPT-5.6 Sol | choice | 500 | 500 | 0 | 0 | 0 | 119975 | 11500 | 0 | 131475 | 514.31 | 1367 | $0.944875 |
| OpenAI GPT-5.6 Sol | forecast | 100 | 100 | 0 | 0 | 0 | 22995 | 2500 | 0 | 25495 | 467.37 | 981 | $0.189975 |
| OpenAI GPT-5.6 Sol | rationale | 20 | 20 | 0 | 0 | 0 | 5819 | 1032 | 0 | 6851 | 503.3 | 1118 | $0.060055 |
| OpenAI GPT-OSS 120B | choice | 500 | 497 | 3 | 3 | 0 | 174475 | 90830 | 0 | 265305 | 273.49 | 360 | $0.062863 |
| OpenAI GPT-OSS 120B | forecast | 100 | 99 | 1 | 2 | 0 | 35395 | 20247 | 0 | 55642 | 295.83 | 379 | $0.013663 |
| OpenAI GPT-OSS 120B | rationale | 20 | 20 | 0 | 1 | 0 | 8439 | 3985 | 0 | 12424 | 695.1 | 1379 | $0.002836 |
| Qwen 3.8 27B | choice | 500 | 497 | 3 | 0 | 0 | 89825 | 12465 | 0 | 102290 | 989.23 | 1096 | $0.080309 |
| Qwen 3.8 27B | forecast | 100 | 100 | 0 | 0 | 0 | 16765 | 2416 | 0 | 19181 | 1009.46 | 1221 | $0.015275 |
| Qwen 3.8 27B | rationale | 20 | 20 | 0 | 0 | 0 | 4033 | 1207 | 0 | 5240 | 1272.65 | 1799 | $0.005677 |
| xAI Grok 4.6 | choice | 500 | 500 | 0 | 0 | 0 | 241150 | 337324 | 331322 | 578474 | 301.01 | 629 | $2.244164 |
| xAI Grok 4.6 | forecast | 100 | 100 | 0 | 0 | 0 | 48730 | 151920 | 150399 | 200650 | 436.95 | 690 | $0.971348 |
| xAI Grok 4.6 | rationale | 20 | 20 | 0 | 0 | 0 | 11006 | 14069 | 13289 | 25075 | 525 | 837 | $0.101434 |
| Z.ai GLM 5.3 | choice | 500 | 475 | 25 | 0 | 1 | 146100 | 377331 | 368425 | 523431 | 1502.33 | 3882 | $1.723619 |
| Z.ai GLM 5.3 | forecast | 100 | 72 | 28 | 0 | 4 | 28220 | 96103 | 94057 | 124323 | 1603.98 | 7190 | $0.437336 |
| Z.ai GLM 5.3 | rationale | 20 | 20 | 0 | 0 | 0 | 6604 | 10664 | 9537 | 17268 | 1314.55 | 2315 | $0.052081 |

## Limitations and robustness boundaries

- Confidence is preserved and range-validated, but excluded from primary cross-model comparisons because it is self-reported and not calibrated consistently across conditions.
- A dash in the reasoning-token columns means the provider did not report a reasoning-token field; it must not be interpreted as confirmed zero reasoning.
- This checkpoint validates collection and operations. It does not compare morality, analyze choice findings, score forecasts against players, or use production human data.
- Invalid outputs are preserved in denominators. Repairing a prompt, output limit, reasoning mode, endpoint, or schema creates a changed condition whose affected pilot data cannot automatically pool.
- The exploratory free-control lane remains unexecuted and is not required for primary structural validity.

## Recommended next steps

1. Run separately authorized, small compatibility repairs for Gemini, Kimi, and GLM rather than spending at full-study scale under the current settings.
2. Record a retain, repair, replace, or incomplete-condition decision for each threshold failure and apply the specification's pooling rule.
3. Benchmark provider-specific concurrency and runtime only after the final conditions are selected, then freeze a new immutable full-run manifest and spend ceiling.
4. Treat the 1,200 free controls as a separate optional Step 3 decision; they do not resolve the three paid-condition failures.

## Further questions

- Can Kimi and GLM meet the response contract with bounded additional completion headroom, or must reasoning settings/output strategy change?
- Does Gemini require a different structured-output strategy or simply additional completion headroom?
- Which repaired conditions remain scientifically comparable enough to retain as separate pilot evidence, and which should be replaced before the full run?
