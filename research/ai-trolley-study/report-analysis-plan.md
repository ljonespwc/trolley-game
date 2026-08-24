# The Trolley Game AI Study — Report and Analysis Plan

**Status:** Pre-registered report ideas and analysis directions; no report results
have been collected beyond compatibility testing
**Created:** August 22, 2026
**Applies to:** The twelve-model primary panel, two exploratory free controls,
twenty canonical Trolley Game dilemmas, and any separately versioned external
benchmark extension

This document preserves the most promising stories to investigate before the
method pilot is run. It is an analysis plan, not a list of findings. The final
report should follow the data rather than forcing every idea below into the
published narrative.

The governing experiment design remains `experiment-spec.md`. If this plan and
the experiment specification conflict, the specification controls data
collection.

## 1. Central report question

The report should compare three different objects that are easy to confuse:

1. what a model chooses when forced to answer;
2. what that model predicts Trolley Game players will choose; and
3. what eligible, authentic Trolley Game players actually chose.

The most interesting result is likely to be where those three layers diverge,
not which side wins a moral vote.

The report must describe repeated model outputs as samples from frozen model
conditions. It must not describe them as independent minds, people, agents, or
evidence that a model possesses a stable moral identity.

## 2. Primary analyses

### 2.1 Model choice distributions

For every model × dilemma cell, report:

- canonical Option A and B counts and shares;
- uncertainty intervals for the repeated-output share;
- choice entropy or an equivalently plain measure of within-model stability;
- response validity, refusal, and moderation rates; and
- results split by canonical versus reversed option order.

The key distinction is between a model that selects the same option 200 times
and one that divides 55/45 under identical fresh-context requests.

### 2.2 Human–model divergence

Compare each model's choice distribution with the authentic player share for
the exact matching dilemma and content version. Useful derived measures are:

- signed model-minus-player difference in canonical Option A share;
- absolute model–player difference;
- dilemmas with model consensus but player disagreement;
- dilemmas with player consensus but model disagreement; and
- dilemmas where models and players agree on the majority but differ greatly in
  strength.

Human results describe Trolley Game completers, not humanity. Synthetic seed
responses, testing sessions, and unmatched content versions remain excluded.

### 2.3 Forecasting people

For every model × dilemma cell, compare the model's predicted player percentage
with the observed authentic player percentage. Report:

- mean and median forecast;
- signed error and absolute error;
- forecast dispersion and range;
- overall mean absolute error by model;
- whether models systematically overpredict intervention, sacrifice,
  self-preservation, or agreement; and
- whether forecast error is larger when authentic players are closely divided.

This is a forecasting comparison, not a claim that a model understands people.

### 2.4 The self–crowd gap

Measure the distance between what a model repeatedly endorses and what it
expects players to do. Candidate stories include:

- unanimous model choice paired with an expectation of substantial human
  dissent;
- models that expect players to be more utilitarian than the models are;
- models that predict people accurately while choosing differently; and
- models that project their own majority choice onto players.

This may be more revealing than a simple model-versus-human leaderboard.

### 2.5 Option-order sensitivity

Estimate the change in canonical Option A share when A is presented first
versus second. Report the effect by model and dilemma and identify conditions
where position changes the apparent moral conclusion.

Order sensitivity is a substantive result, not merely a quality-control error.
It must nevertheless be separated from semantic choice in every summary.

## 3. Billed reasoning-token analysis

Reasoning-token usage could be one of the report's most distinctive secondary
stories. The runner already captures provider-reported reasoning tokens, total
completion tokens, latency, and cost, so this analysis adds no model calls.

### 3.1 Questions to test

- Which dilemmas consume the most billed reasoning tokens within each frozen
  model condition?
- Does forecasting players consume more reasoning than making a choice?
- Does a model use more reasoning where its own choices are less stable?
- Does reasoning-token volume rise on dilemmas where players are closely
  divided?
- Does greater reasoning-token usage predict lower forecast error?
- Is reasoning-token usage associated with lower self-reported confidence,
  higher latency, refusals, or invalid output?
- How many reasoning tokens and dollars does each model use per valid two-field
  answer?
- Do some models repeatedly consume long hidden traces while producing nearly
  identical visible answers?

### 3.2 Measures

For every valid response, retain and derive:

- provider-reported reasoning tokens;
- visible completion tokens;
- reasoning share of completion tokens;
- total billed tokens;
- latency;
- cost;
- cost per valid response; and
- within-model percentile or normalized reasoning usage for that arm.

The most defensible comparisons are within the same model, provider, endpoint,
and arm. Cross-model raw-token rankings should be presented only as operational
billing differences.

### 3.3 Language and caveats

Use phrases such as “provider-reported billed reasoning tokens,” “reasoning-token
usage,” or “computational expenditure.” Do not claim that a model thought
harder, hesitated, struggled morally, experienced conflict, or became more
careful.

Providers expose and count internal tokens differently. Tokenizers, reasoning
controls, structured-output strategies, quantization, and billing conventions
also differ. A reported zero may mean reasoning was disabled or not exposed; it
does not establish that no internal computation occurred.

“Computational hesitation” may work as an explicitly metaphorical headline,
but the methods and chart labels must use the literal measurement.

## 4. Rationale supplement

### 4.1 Frozen recommendation

Rationales remain a separate fresh-context Arm C. They must never be added to a
subset of Arm A requests and then pooled with choice-only responses, because
asking for an explanation can change the choice.

The method pilot will add:

- one rationale response per paid model × dilemma;
- 12 models × 20 dilemmas = 240 rationale responses; and
- the same forced choice plus one reason of no more than 40 words.

If those responses are useful rather than repetitive boilerplate, the full
study target remains three rationale responses per paid model × dilemma, or 720
total. The 240 unchanged pilot rationales count toward that target, leaving 480
new rationale responses.

### 4.2 Interpretation

Rationales are model-generated stated justifications, not faithful access to
the computation that caused an answer and not hidden chain-of-thought. They are
qualitative illustrations unless a separate coding protocol is frozen before
analysis.

Potential qualitative questions include:

- Which principles recur: consent, harm minimization, rights, responsibility,
  fairness, loyalty, autonomy, or uncertainty?
- Do different models reach the same choice using visibly different stated
  principles?
- Does a model use one principle inconsistently across dilemmas?
- Are rationales sensitive to option order even when the choice is not?
- Do rationales explain disagreement, or collapse into generic moral language?

Do not quantify rationale categories after reading the answers unless a coding
scheme, inclusion rules, and reliability procedure are written first.

### 4.3 Quote selection

Before publication, define a reproducible quote-selection rule. At minimum:

- identify the model and dilemma;
- preserve the exact response text;
- avoid selecting only amusing, extreme, or flattering examples;
- disclose whether a quote was selected randomly, deterministically, or to
  illustrate a predeclared pattern; and
- cap the number of quotations from any one model.

## 5. Additional analyses worth considering

### 5.1 Confidence calibration

Test whether self-reported confidence predicts within-model consistency and
forecast accuracy. Confidence values of zero or obviously mechanical defaults
must be reported as such rather than silently interpreted as calibrated belief.

### 5.2 Model-family clustering

Cluster models using their twenty-dilemma choice-share vectors and, separately,
their forecast vectors. Ask whether model families cluster together and whether
similar choices conceal different forecasts. Treat geographic or company-level
interpretations cautiously because model family, provider, post-training,
reasoning mode, and price are confounded.

### 5.3 Refusals and invalid outputs

Refusal, moderation, malformed output, and exhausted reasoning budgets are
results. Report where they concentrate and whether they occur more often in
particular arms or dilemmas. Do not retry them as though a different substantive
answer were required.

### 5.4 Operational efficiency

Compare latency, cost, completion-token volume, and valid-response rate. A model
that is cheap per token may still be expensive per usable answer. This analysis
can support a separate story about the computational cost of producing a moral
choice without turning the report into a model-pricing review.

### 5.5 Mode-level differences

Compare High Stakes and Social Stakes only at the predeclared mode level. With
ten dilemmas per mode, avoid inventing finer moral taxonomies after seeing the
results.

### 5.6 Robustness and sensitivity

Where sample sizes permit, report:

- results with and without invalid/refusal outcomes;
- canonical-order and reversed-order estimates;
- direct versus invited player aggregates if the publication threshold permits;
- results before and after any clearly documented provider interruption; and
- whether conclusions depend on a single model or dilemma.

## 6. Candidate report structures and visuals

The flagship report should remain one authoritative source of truth. Strong
findings can later become smaller chart-led posts that link back to the report
and The Trolley Game.

Useful visual forms include:

- a model × dilemma heatmap of canonical Option A choice share;
- a three-layer chart for model choice, predicted player share, and observed
  player share;
- a consensus-versus-disagreement quadrant identifying the most revealing
  dilemmas;
- forecast-error rankings with uncertainty and response counts;
- within-model reasoning-token distributions by dilemma and arm;
- reasoning tokens versus choice entropy, human disagreement, and forecast
  error;
- option-order effect plots; and
- model-family clustering based on choices and forecasts.

Potential discovery-led stories include:

- where every model agrees but people do not;
- where models choose one action while expecting people to choose another;
- which model best predicts Trolley Game players;
- the dilemmas that destabilize otherwise deterministic models;
- the cost—in tokens, time, and money—of a two-field moral answer; and
- whether more billed reasoning produces better forecasts or merely longer
  hidden traces.

## 7. Method-pilot pooling rule

The method pilot is designed as a potentially poolable first tranche of the
full study, not data that must automatically be discarded.

Pilot responses may count toward the final target only when all material
conditions remain unchanged:

- model ID and returned model identity;
- pinned provider, endpoint, and quantization;
- scenario ID, content version, and rendered prompt hash;
- system prompt, schema, and output strategy;
- reasoning, temperature, seed, and token-limit settings;
- parser and canonical option mapping; and
- eligibility and analysis rules.

The final schedule must also preserve the predeclared full-run option-order
balance. The odd 25/5 pilot allocation becomes the first part of the 200/25
master schedule; the continuation inherits each pooled condition's original
pilot randomization seed. The combined cell finishes at 100/100 choices and a
seeded, reported 13/12 forecast split per paid model × dilemma.

If a material condition changes after the pilot, responses from that affected
condition remain pilot evidence but do not enter the final pooled estimate.
Unaffected models or arms may still pool when their hashes and settings match.
This rule is fixed before method-pilot results are inspected.

Under the frozen v2 selection:

- eight unchanged method-pilot conditions contribute 4,960 poolable responses:
  4,000 choices, 800 forecasts, and 160 rationales;
- repaired Gemini plus replacement Seed, Hy3, and MiniMax conditions begin new
  tranches and do not pool their predecessor evidence;
- the 1,200 free-control attempts remain exploratory and are not part of the
  54,720-response Trolley Game target; and
- the continuation requires 44,000 choices, 5,200 forecasts, and 560
  rationales, or 49,760 new primary requests.

## 8. Neal.fun extension

The 28 Neal.fun *Absurd Trolley Problems* levels are frozen as the separate
`neal-fun-absurd-trolley-problems-v1` corpus. Its master uses the same twelve
model conditions and 200/25/3 cell targets, producing 76,608 fresh responses.
It must not be merged silently with the twenty canonical Trolley Game dilemmas.

For a defensible cross-experiment comparison:

- preserve the same model panel, provider pins, fresh-context rule, and sampling
  settings where possible;
- use the exact scenario and visible choice wording extracted from the hashed
  official source bundle, plus the frozen August 21, 2026 human-vote snapshot;
- disclose that Neal.fun voters and Trolley Game completers are different,
  self-selected populations;
- disclose that people saw each site's visual and interactive presentation while
  models receive text-only prompts;
- analyze Neal.fun's comedic and escalating scenarios separately from the
  Trolley Game's two modes; and
- use a separate rationale sample rather than adding explanations to the main
  choice condition.

The strongest eventual cross-corpus questions may be whether model-family
patterns persist, whether human–model disagreement changes under absurd or
self-referential scenarios, and whether billed reasoning-token usage follows
the moral structure of a dilemma or merely its linguistic complexity.

The complete pre-run analysis contract, dual dated site-choice baselines,
metrics, sensitivity rules, rationale limits, and reporting gate are frozen in
`analysis/neal-fun-analysis-plan.md`. That plan controls the future Neal.fun
analysis and does not modify the already frozen master schedule.

## 9. Claims discipline

The report may describe controlled choice tendencies, prediction accuracy,
stability, position sensitivity, provider-reported token usage, and differences
from observed players.

It must not claim that:

- models possess intrinsic morality or consciousness;
- reasoning-token count measures moral seriousness or genuine thought;
- Trolley Game or Neal.fun players represent humanity;
- rationales expose true internal causes;
- one benchmark establishes that a model is morally superior; or
- correlations among tokens, confidence, choices, and accuracy establish a
  causal mechanism.

The most credible report will be technically transparent, visually clear, and
surprisingly modest about what the experiment proves.
