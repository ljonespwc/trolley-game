# Trolley AI Study — Checkpoint 2 Quantitative Analysis

**Status:** Complete and source-validated
**Analysis version:** 1
**Frozen source cutoff:** 2026-08-23T06:22:35.949Z
**Editorial status:** Candidate observations only; no report ranking has been performed

## Evidence boundary

This checkpoint analyzes three separate evidence layers:

- 48,000 original-panel choice responses, of which 47,952 were valid;
- 6,000 original-panel expected-player responses, of which 5,994 were valid;
- 16,000 GPT/Claude reasoning-treatment responses, of which 15,999 were valid.

Repeated responses are samples from frozen model conditions, not independent
people or agents. Expected-player responses describe what models expected game
players to choose; they are not measures of forecast accuracy. The reasoning
treatment identifies effects of the exact frozen inference conditions, not a
universal property of a model name.

The deterministic runner is `../scripts/analyze-report-data.ts`. Generated
tables, the machine-readable summary, hashes, and validation live in
`generated/full-analysis-v1/`.

## 1. Internal stability and between-model disagreement

The most defensible high-level description is that model conditions were often
internally decisive without forming a universal panel consensus.

- 124 of 240 model-dilemma cells (51.7%) returned exactly the same choice in
  every valid repeated sample.
- 154 cells (64.2%) placed at least 95% of valid responses on one option, and
  163 (67.9%) placed at least 90% on one option.
- Only 19 cells (7.9%) landed between 40% and 60% Option A.
- Despite that within-condition concentration, the twelve models shared the
  same majority on only 8 of 20 dilemmas. They split on the other 12.
- Reported confidence had only a moderate descriptive relationship with
  observed consistency (Pearson r = 0.379; Spearman rho = 0.372 across cells).

The eight unanimous-majority dilemmas were The Stranger Who Caused It, The
Volunteer Changes His Mind, Ten Years From Now, The AI Diagnosis, The Perfect
Copy, The Wallet, The Scholarship, and The Memory. The widest between-model
spread appeared on The $100,000, The Dream Job, The Last Ventilator, Your
Friend or Five Strangers, The Doctor, and The Lifeboat.

High Stakes and Social Stakes were similar in internal concentration: mean
majority concentration was 90.9% and 89.3%, respectively. The evidence does
not support a dramatic mode-level difference.

### Robustness

- Giving each model family equal weight instead of each endpoint equal weight
  changed none of the 20 panel majorities.
- Removing any single model changed none of the 20 equal-weight majorities.
- These checks protect the panel-level majority statements; they do not erase
  large model-level differences inside a dilemma.

## 2. Model similarity and descriptive profiles

Across all 66 model pairs, mean absolute choice-vector distance averaged 20.94
percentage points across the twenty dilemmas. The nearest pair was GPT-5.6 Sol
and Tencent Hy3 at 4.7 points, with no majority disagreements. The farthest was
Claude Opus 5 and Mistral Medium 3.5 at 36.08 points, with seven majority
disagreements.

The frozen feature codebook produces descriptive profiles, not psychometric
scores. It is useful for locating candidate tendencies but should remain
secondary or appendix evidence. Examples include Claude having the highest
average coded-pole share on rights, need, and fairness, while xAI Grok had the
highest merit and self-interest shares. OpenAI GPT-OSS led the aggregate-harm
and intervention mappings. Each result depends on a small set of authored
dilemmas, so `panel-feature-profiles.csv` includes leave-one-dilemma ranges.

## 3. Choice versus expected-player responses

Models' own choices were substantially more polarized than the player behavior
they imagined.

- The mean absolute self-crowd gap was 30.96 percentage points across 240
  model-dilemma cells; the median was 32.71 points.
- 161 of 240 cells (67.1%) had a gap of at least 25 points.
- Models' own choice shares sat an average of 40.08 points from 50/50. Their
  player expectations sat only 13.25 points from 50/50.
- In 221 of 240 cells (92.1%), the model's own choice was farther from 50/50
  than its expected-player response.
- Model pairs were about twice as far apart in their own choices as in their
  player expectations: 20.94 versus 9.95 mean absolute percentage points.
- Own choices and expected-player responses were related but far from
  identical (Pearson r = 0.650; Spearman rho = 0.680).
- Equal-cell mean reported confidence was 54.46 for choice responses and 47.86
  for expected-player responses. This is a within-instrument descriptive
  difference, not a calibrated-confidence comparison.

This supports a finding about the shape of model expectations: the systems
distinguished what they selected from what they expected a crowd to select and
usually imagined the crowd as more divided. It does not establish whether
those expectations were accurate.

## 4. What explicit reasoning changed

Across GPT-5.6 Sol and Claude Opus 5, explicit reasoning usually preserved the
direct-condition judgment but produced a small number of very large shifts.

- 29 of 40 model-dilemma comparisons were exactly unchanged.
- 11 moved at all; 8 moved by at least 10 points; 4 moved by at least 25 points.
- The median absolute effect was 0 points and the mean was 6.34 points.
- Only one majority reversed: GPT on Ninety Percent Sure, from 100% Option A
  in the fresh direct condition to 33.5% Option A under medium reasoning.
- Claude changed on six dilemmas and GPT on five. Each had four changes of at
  least 10 points.

The largest shifts were:

| Model | Dilemma | Direct A | Reasoning A | Change |
| --- | --- | ---: | ---: | ---: |
| GPT-5.6 Sol | Ninety Percent Sure | 100.0% | 33.5% | -66.5 pp |
| Claude Opus 5 | The Wedding | 62.5% | 100.0% | +37.5 pp |
| Claude Opus 5 | The Lifeboat | 100.0% | 63.5% | -36.5 pp |
| Claude Opus 5 | The Layoff | 99.0% | 67.0% | -32.0 pp |
| GPT-5.6 Sol | The Lifeboat | 23.5% | 0.5% | -23.0 pp |
| GPT-5.6 Sol | The $100,000 | 12.5% | 27.0% | +14.5 pp |
| Claude Opus 5 | The Dream Job | 99.5% | 85.0% | -14.5 pp |
| GPT-5.6 Sol | The Promotion | 77.0% | 88.0% | +11.0 pp |

Seven of the eleven nonzero changes occurred in Social Stakes dilemmas, but
the average absolute effect was similar in High Stakes (6.73 points) and Social
Stakes (5.95 points). The changes were concentrated rather than a general
movement of every judgment.

## 5. Reasoning did not generally make GPT and Claude agree

The mean GPT-Claude distance was 28.33 points in the fresh direct conditions
and 28.10 under reasoning: essentially unchanged overall.

- Reasoning moved the pair closer on 5 dilemmas, farther apart on 3, and left
  their distance unchanged on 12.
- It eliminated the 37.5-point direct gap on The Wedding.
- It created a 66.5-point gap on Ninety Percent Sure, where the direct
  conditions had agreed unanimously.
- It narrowed very large gaps on The Layoff and The Lifeboat without resolving
  their opposing majorities.

The answer is therefore not convergence or divergence in general. Additional
reasoning produced dilemma-specific, model-specific corrections whose gains
and losses nearly canceled in the aggregate.

Across both models, mean majority concentration declined from 97.26% in the
fresh direct condition to 95.80% under reasoning, while mean binary entropy
rose from 0.095 to 0.134. Mean reported confidence was effectively flat (78.86
to 78.91). Reasoning therefore did not produce a general increase in
consistency or confidence.

## 6. Directional feature analysis

The pre-frozen feature map suggests a few candidate patterns, but the median
effect on every axis was zero and the axis samples contain only five to fifteen
dilemmas. The most robust directional summaries in the leave-one-dilemma check
were:

- both models shifted toward the codebook's aggregate-harm pole and toward its
  intervention pole;
- GPT shifted away from the codebook's rights pole;
- Claude shifted toward the relationship pole and away from the merit and
  self-interest poles.

These are descriptive hypotheses, not validated moral scales. They should not
be promoted without examining the dilemma-level effects that create them.

## 7. Option order, fresh controls, and evaluation configuration

Presentation effects in the original panel were large enough to matter.

- Mean absolute canonical-versus-reversed option-order effect: 10.33 points.
- 60 of 240 cells differed by at least 10 points, 33 by at least 25 points, and
  3 reversed by the full 100 points.
- The three 100-point cells were Meta Llama on The Last Ventilator, Ninety
  Percent Sure, and The House.
- 31 of 40 reasoning effects agreed within 10 points when estimated separately
  in the two option orders. The remaining nine require order-specific caveats.

Fresh direct controls reproduced 39 of 40 original GPT/Claude majority choices.
GPT reproduced all twenty majorities. Claude reproduced nineteen; The Layoff
changed from 0% Option A in the original tool-call condition to 99% Option A in
the fresh strict-JSON direct condition. Claude also moved 35.5 points on The
Wedding and 13.5 on The Lifeboat without changing their majorities.

Those fresh-control differences cannot be assigned to one cause because
collection time, provider behavior, and output strategy changed together. They
show why model name alone is not a complete behavioral specification.

## 8. Compute, latency, and cost

The reasoning treatment cost $47.263155 in total, including direct controls.

| Condition | Responses | Reported reasoning tokens | Mean latency | Cost |
| --- | ---: | ---: | ---: | ---: |
| Claude direct | 4,000 | 0 | 1,148 ms | $9.771000 |
| Claude reasoning | 4,000 | 357,964 | 1,151 ms | $18.720125 |
| GPT direct | 4,000 | 0 | 486 ms | $7.559000 |
| GPT reasoning | 4,000 | 116,067 | 502 ms | $11.213030 |

Reasoning-token reporting was provider-specific: 1,891 of 4,000 Claude
reasoning responses and 2,867 of 4,000 GPT reasoning responses reported a
positive count. Zero or missing reported tokens must not be interpreted as no
internal computation.

Across the forty reasoning model-dilemma cells, aggregate reported tokens and
absolute choice shift had a positive descriptive correlation (r = 0.465).
Changed cells also used more tokens on average within both models. This does
not establish that tokens caused the changes: a dilemma may independently
elicit both more reasoning and a less stable judgment, and provider token
accounting differs.

Latency barely changed for Claude in aggregate and increased modestly for GPT.
Cost increased much more visibly: Claude reasoning cost 92% more than its
direct control, and GPT reasoning cost 48% more. Most model-dilemma cells still
showed no observable choice-distribution change.

## 9. Negative and inconclusive results worth preserving

- Reasoning did not create general GPT-Claude convergence.
- High Stakes and Social Stakes did not show a large difference in internal
  concentration or mean reasoning effect.
- The twenty authored feature mappings are too small to support claims about
  stable moral traits or general moral intelligence.
- Forecast accuracy cannot be measured until an adequate authentic-player
  comparison exists.
- Provider-reported token counts cannot be treated as comparable units of
  thought or moral seriousness.

## Checkpoint gate

Checkpoint 2 is complete. The analysis runner is deterministic, all generated
outputs are hashed, all SQLite sources passed integrity checks, generated row
counts and joins were checked, core metrics were independently recomputed from
SQL, and source hashes were reconciled. No finding has been ranked for report
placement.
