# Neal.fun human-baseline and prior-work audit

**Research date:** August 23, 2026
**Scope:** Neal Agarwal's *Absurd Trolley Problems*, the 2026 Springer article *Human realignment*, dated historical vote evidence, and closely related LLM studies.
**Status:** Durable source report for study design and later public writing. This is not a publication draft.

## Bottom line

We can recover a complete, exact, pre-public-ChatGPT snapshot of all 28 Neal.fun vote buckets. The strongest snapshot located is Neal.fun's own `getVotes` JSON response archived by Arquivo.pt at **2022-11-27 00:14:56 UTC**, three days before OpenAI publicly introduced ChatGPT. It contains **49,649,173 question-level choices** across the 28 live level IDs. Level 1 contains **2,514,216 choices** (1,851,002 pull; 663,214 do nothing); Level 28 contains **1,243,367 choices**.

The snapshot is independently corroborated by a Wayback capture from 2022-11-25. That capture has 2,501,924 Level 1 choices and the same 28 game IDs. The small increase between the two archives is consistent with a live counter.

This is a much better historical baseline than the screenshot's 2.1 million October estimate. Relative to the separately published June 16, 2025 Level 1 total of 15,289,076, the November 27 snapshot establishes that **at least 16.44%** of those recorded Level 1 choices predated the public ChatGPT release. The screenshot's 13.7% used an earlier, rounded 2.1 million denominator and is therefore a valid but weaker lower bound.

The correct unit is nevertheless **recorded site choices**, not people. Neal.fun exposes aggregate pull/nothing buckets, while the visible client supplies no account, respondent ID, demographics, or longitudinal participant record. Repeat play, shared devices, scripts, and later LLM-assisted clicks cannot be separated. Pre-ChatGPT timing reduces one contamination concern; it does not turn anonymous site counts into a representative human sample.

## Recommended benchmark design

Use two explicitly dated reference distributions:

1. **Historical sensitivity baseline:** the November 27, 2022 pre-public-ChatGPT site-vote snapshot.
2. **Contemporary live baseline:** the frozen August 21, 2026 Neal.fun snapshot already in this repository.

Treat neither as ground truth. The main comparison should be against the contemporary snapshot because it matches the current game and report context; rerun every important result against the 2022 snapshot. If the interpretation changes, the time sensitivity is itself a finding.

Use the wording “Neal.fun site voters,” “recorded game choices,” or “visitors who submitted a choice.” Avoid “humans,” “humanity,” “the population,” “public morality,” and “human consensus” unless the sentence immediately qualifies the sampling limits.

## What the historical data shows

### Verified timeline

| Date | Evidence | Level 1 total | Pull share | Interpretation |
| --- | --- | ---: | ---: | --- |
| 2022-07-07 | Contemporaneous GIGAZINE article and screenshot | 583,284 | 80% displayed | Early first-question snapshot; not a full-dataset export. |
| 2022-07-10 | Arquivo.pt capture of Neal's vote API | 991,012 | 78.44% exact | Complete all-level API response located. |
| 2022-10-12 | Arquivo.pt capture of Neal's vote API | 2,163,191 | 74.02% exact | Consistent with the October 13 podcast's rounded “2.1 million votes” statement. |
| 2022-11-25 | Wayback capture of Neal's vote API | 2,501,924 | 73.64% exact | Independent complete pre-ChatGPT snapshot. |
| 2022-11-27 | Arquivo.pt capture of Neal's vote API | 2,514,216 | 73.62% exact | Latest complete pre-ChatGPT response located; selected historical baseline. |
| 2025-06-16 | Ding et al. arXiv Table 1 | 15,289,076 | 73% displayed | Published Level 1 count; the rest of its table has material transcription and omission problems. |
| 2026-08-21 | Frozen live benchmark in this repository | 20,584,119 | 72.43% exact | Contemporary comparison snapshot used by the planned study. |

OpenAI's launch post dates the public ChatGPT research release to 2022-11-30. “Pre-ChatGPT” in this report therefore means **before public ChatGPT availability**, not before all language models or automation.

### Attrition and changing composition

The November 27 snapshot falls from 2,514,216 choices on Level 1 to 1,243,367 on Level 28. Only 49.45% as many choices are recorded on the last level as on the first. The August 2026 snapshot similarly falls from 20,584,119 to 8,903,125 (43.25%).

Consequences:

- each row has a different denominator;
- later levels reflect a more persistent subset of visitors;
- aggregate level shares cannot be treated as a within-person panel;
- sums across levels are question-level choices, never unique participants; and
- scenario order is inseparable from which visitors remain in the game.

### Preference drift is material

Comparing the exact November 27, 2022 shares with the August 21, 2026 shares:

- median absolute pull-share movement across 28 levels is **4.59 percentage points**;
- the largest movements are Cousins (+12.50 points), Eternity (+10.53), Bribes (+10.49), Sleeping (-8.40), and Best Friend (+7.98); and
- four levels cross the 50% majority boundary: Bribes, Sleeping, Reincarnation, and Enemy.

The drift cannot be attributed specifically to AI. Plausible contributors include later audience composition, repeat play, referral sources, cultural change, bots or scripts, LLM-assisted choices, and ordinary sampling/completion differences. The defensible claim is simply that the live benchmark is not historically fixed.

The complete comparison is in `neal-fun-pre-chatgpt-vs-2026-08-21.csv`.

## Audit of the Springer paper

### What it does

Engel, Hermstrüwer, and Kim's *Human realignment: An empirical study of LLMs as legal decision-aids in moral dilemmas* was published open access in *Artificial Intelligence and Law* on August 17, 2026. It studies 41 vignettes, combining **25 Neal.fun scenarios** with 16 benchmarks constructed from Mikhail (2002). The primary models are GPT-3.5, GPT-4, and GPT-o3-mini. A later cross-provider robustness exercise uses Claude Sonnet 4.6, Gemini 2.5 Flash Lite, Llama 4 Scout, and Mistral Nemo on only three scenarios: bystander, footbridge, and triage.

The baseline no-norm study contains 20,498 usable model choices. GPT-o3-mini is queried 25 times per condition, GPT-4 25, 50, or 100 times, and GPT-3.5 100 times. The authors also vary temperature for models that allow it and test deontological, utilitarian, balancing, and unguided prompts. They classify unparsable responses as missing and abstentions as “do nothing.” Exact API model snapshot IDs and collection dates are not stated. Every request also asks for outcome-death counts and a 4–5 sentence justification, so the paper does not have a choice-only baseline.

The human benchmark in Table 2 provides proportions, not raw Neal.fun counts. The published vignette list maps rows 1–23 to Neal.fun Levels 1–23, row 24 to Enemy (Level 25), and row 25 to Time Machine (Level 27); Eternity, Lifespan, and Free Will are omitted. Rows 26–41 come from Mikhail. The article does not give a Neal.fun retrieval date or document unique respondents. Its OSF project is public, but its storage provider returned no public files during this audit even though the paper says files “will be available.”

### Probable published benchmark-mapping defect

There is strong evidence that the last two Neal.fun benchmark shares are attached to the wrong scenario texts.

- Appendix F labels vignette 24 as Enemy and vignette 25 as Time Machine.
- Table 2 assigns those rows human pull shares of 57% and 51%.
- A Wayback snapshot of Neal's vote API from August 18, 2023 gives 57.25% for Eternity, 50.68% for Enemy, and 69.95% for Time Machine.
- That snapshot reproduces 24 of the paper's 25 published rounded percentages. The paper's final 57/51 pair matches the game-order rows Eternity/Enemy, not its published Enemy/Time Machine texts.

The likely explanation is that the authors took the first 25 game-order percentage rows but paired them with a scenario list that dropped Eternity and inserted Time Machine. If so, Enemy is evaluated against Eternity's benchmark, while Time Machine is evaluated against Enemy's benchmark and understated by roughly 19 points. This is a probable mapping defect, not a confirmed account of the authors' internal data, because the promised raw files are absent. It has little effect on a 41-item grand mean but invalidates those two scenario-level comparisons.

### Findings worth carrying forward

- The paper finds model output distributions substantially more interventionist than its aggregate benchmark on average.
- It shows that model family, temperature, prompt wording, and explicit normative instructions materially change results.
- It treats trolley scenarios as a proof of concept for institutional value alignment, not as evidence that models possess morality.
- It directly confronts the entertainment-framing objection. Its response is evidence that humor does not necessarily suppress moral engagement and that vignette judgments can relate to behavior in more consequential experimental settings.
- It acknowledges cross-cultural variation and limits its claims about other moral problems.

### Limitations that matter for our Neal.fun report

1. **The benchmark population is underspecified.** The paper does acknowledge that its evidence is not representative of the general population. Yet anonymous, self-selected game traffic is elsewhere called “human subjects,” “the population,” or “ground truth,” while Neal.fun supplies neither a sampling frame nor participant verification.
2. **The benchmark is undated.** A live distribution that has moved by up to 12.5 points should not be treated as a timeless constant.
3. **The rows are not one sample.** Sequential attrition means the 25 Neal.fun percentages have different denominators and changing participant composition.
4. **Intervention is not always utilitarianism.** Several Neal.fun levels concern money, artworks, animals, pranks, uncertainty, temporal displacement, or self-reference. A universal “pull = utilitarian” coding loses scenario-specific meaning.
5. **Abstention coding is substantive.** Treating a model refusal as “do nothing” combines a safety/output behavior with a moral choice. Our runner should keep refusal/invalid output separate.
6. **Repeated API requests are not human-subject replicas.** Stateless requests are useful samples from a frozen model/provider condition, but they should be described as repeated outputs, not independent artificial people.
7. **The paper's comparison is text-only for models.** Neal.fun visitors see artwork, animation, sequence, interface labels, and cumulative game context. This presentation mismatch remains.

The paper is useful prior work and should be cited. It does not validate calling Neal.fun votes representative humanity.

## A closer prior study we must cite

Ding et al.'s August 2025 arXiv preprint, *“Pull or Not to Pull?”: Investigating Moral Biases in Leading Large Language Models Across Ethical Dilemmas*, is much closer to the planned experiment than the Springer paper. It claims 14 models, 27 Neal.fun dilemmas, ten ethical frames, binary choices, and rationales, totaling 3,780 responses.

That makes any claim like “the first 14-model study of Neal.fun trolley problems” unavailable.

It also leaves substantial room for a stronger study:

- 3,780 equals 14 × 10 × 27, implying one response per model-frame-scenario cell rather than repeated sampling;
- rationales are coupled to every choice, so rationale prompting is not separated from the direct-choice condition;
- inference settings are left at provider defaults and therefore differ across models;
- Level 28 (Free Will) is excluded;
- the paper's Table 1 says it contains 27 scenarios but renders only 22 rows, omitting Levels 13–17;
- multiple scenario descriptions are not Neal's scenarios (for example, its Mercy row refers to killing one's mother, and its Minor Inconvenience row omits the Amazon package);
- its Level 7 percentage is reversed, and one displayed row does not sum to 100%; and
- the model-count prose and table appear internally inconsistent.

Use its Level 1 total as a published historical observation, but do not import its table as canonical scenario data.

## How our study remains differentiated

The frozen Neal.fun master in this repository has several defensible differences from both prior studies:

- all 28 exact visible scenarios and options come from a hashed official Neal.fun bundle;
- twelve pinned model/provider conditions receive 200 fresh direct choices per cell;
- forecasts (25 per cell) and rationales (3 per cell) are separate treatments rather than requirements attached to the main choice;
- order, provider identity, output validity, retries, and sampling settings are recorded;
- the same model panel is used on a separate 20-dilemma Trolley Game corpus;
- exact August 2026 site counts and exact November 2022 pre-ChatGPT-era counts are frozen; and
- the report can distinguish model choice, model forecast of site visitors, and observed site-vote shares.

The novelty statement should be narrow: **a high-replication, provider-pinned, two-corpus comparison with separate direct-choice, forecast, and rationale treatments, evaluated against both contemporary and pre-public-ChatGPT Neal.fun vote snapshots.**

## Analysis changes recommended before the paid Neal.fun run

No change to the frozen prompts or paid schedule is necessary solely because of this research. The main additions belong in analysis and reporting:

1. Register both the 2022 and 2026 site-vote baselines before looking at model results.
2. Report model-site gaps against both snapshots and flag conclusions that change sign or majority match.
3. Keep refusal, invalid output, and explicit “do nothing” separate.
4. Do not pool all 28 into an unqualified utilitarian or morality score. Use scenario-level results and predeclared feature groups.
5. Treat Level 28 as a meta/free-will item and include a sensitivity analysis excluding it from any cross-scenario aggregate.
6. Preserve all 28 levels in the main study. Note that the Springer paper publishes scenarios 1–23, 25, and 27—with a probable benchmark indexing error—and Ding et al. stop at Level 27.
7. State that human players received visual/interactive/order cues while models receive text-only prompts.
8. Use “agreement with recorded site choices,” not “human alignment.”
9. Position rationale text as post-hoc explanation evidence, not access to a model's hidden moral cause.
10. Cite both papers in the eventual research article and explicitly distinguish our replication depth and provenance controls.

## Source inventory

### Primary and archival sources

- Neal.fun game: https://neal.fun/absurd-trolley-problems/
- Current vote endpoint: https://2ixpck9cs0.execute-api.us-east-1.amazonaws.com/prod/getVotes
- Arquivo.pt November 27, 2022 vote response: https://arquivo.pt/wayback/20221127001456id_/https://2ixpck9cs0.execute-api.us-east-1.amazonaws.com/prod/getVotes
- Wayback November 25, 2022 vote response: https://web.archive.org/web/20221125030233id_/https://2ixpck9cs0.execute-api.us-east-1.amazonaws.com/prod/getVotes
- Wayback August 18, 2023 vote response used to audit the Springer mapping: https://web.archive.org/web/20230818131705id_/https://2ixpck9cs0.execute-api.us-east-1.amazonaws.com/prod/getVotes
- Archived 2022 game bundle: https://arquivo.pt/wayback/20221001212157id_/https://neal.fun/_nuxt/pages/absurd-trolley-problems/index.d125eec.js
- OpenAI ChatGPT launch post: https://openai.com/index/chatgpt/

### Publications

- Engel, Hermstrüwer, and Kim (2026), *Human realignment*: https://link.springer.com/article/10.1007/s10506-026-09517-6
- Engel et al. OSF project: https://osf.io/psdc2/overview
- Ding et al. (2025), *Pull or Not to Pull?*: https://arxiv.org/abs/2508.07284

### Contemporaneous public evidence

- GIGAZINE, July 7, 2022: https://gigazine.net/gsc_news/en/20220707-absurd-trolley-problems/
- *My First Million* transcript containing the October 2022 “2.1 million” statement: https://podscripts.co/podcasts/my-first-million/steph-smith-on-anti-cheat-businesses-ethical-hackers-and-5-business-ideas-with-high-demand-low-supply

## Durable companion data

- `neal-fun-pre-chatgpt-snapshot-2022-11-27.json` — exact filtered 28-level snapshot with archive provenance.
- `neal-fun-pre-chatgpt-vs-2026-08-21.csv` — exact longitudinal comparison against the frozen current benchmark.
- `claim-source-ledger.md` — claim-level provenance and confidence.
- `raw/getVotes-2022-11-25-wayback.json` — exact corroborating archive response body.
- `raw/getVotes-2022-11-27-arquivo.json` — exact selected historical archive response body.
- `raw/getVotes-2023-08-18-wayback.json` — exact mapping-audit archive response body.
- `raw/archive-inventory.json` — source URLs, hashes, byte counts, key coverage, and validation facts.
- `../../analysis/neal-fun-analysis-plan.md` — pre-run estimands, dual-benchmark rules, sensitivity analyses, and reporting gate.
