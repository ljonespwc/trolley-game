# The Trolley Game AI Study — Analysis Question Register

**Status:** Working editorial register; intended to be edited
**Created:** August 22, 2026
**Purpose:** Preserve, prioritize, combine, reject, and eventually answer the
most compelling questions supported by the study datasets.
**Production plan:** See `report-production-plan.md` for the analysis,
scenario-atlas, finding-selection, and report workflow.

This is a question register, not a findings document. Checking a question means
it has been selected for analysis; it does not mean the data supports any
particular answer. The report should follow the evidence rather than attempt to
include every question below.

**Current report scope:** The completed original twelve-model panel, the
completed GPT/Claude reasoning treatment, the separate rationale sample, and
the operational evidence recorded by those runs. Human-outcome validation
remains parked at the bottom as TBD work. The former Neal.fun model extension
is superseded; bounded archival context may come only from the frozen
seventeen-scenario thematic codebook.

## How to edit this register

- Keep the stable question ID when rewriting or moving a question.
- Change `[ ]` to `[x]` when selecting a question for analysis.
- Add `**Primary**`, `**Secondary**`, `**Appendix**`, `**Deferred**`, or
  `**Rejected**` after the ID as editorial decisions are made.
- Record a short reason beside rejected or merged questions so they are not
  accidentally reintroduced later.
- Do not treat a question as answerable from a dataset not named for its
  section.

## Evidence layers

- **Original panel:** twelve frozen model conditions, twenty dilemmas, choice,
  player-forecast, and rationale arms.
- **Reasoning treatment:** GPT-5.6 Sol and Claude Opus 5, direct and explicit
  reasoning conditions, twenty dilemmas, balanced option presentation.
- **Rationale supplement:** separate fresh-context stated justifications. These
  are not hidden chain-of-thought or faithful access to internal causes.
- **Human comparison — TBD:** authentic eligible Trolley Game completers. This
  layer remains deferred until every reported dilemma clears the publication
  threshold.
- **Neal.fun archival context:** seventeen scenarios organized into four frozen
  themes, using the November 2022 site-choice snapshot first and August 2026 as
  a sensitivity comparison. No Neal.fun model run or cross-corpus pooling is
  planned.
- **Frontier Four profiles:** a derived view of the existing original-panel,
  forecast, rationale, pair-distance, robustness, and GPT/Claude reasoning
  evidence for Claude Opus 5, GPT-5.6 Sol, Gemini 3.1 Pro Preview, and Grok
  4.6. This layer requires no new model calls.

## Report-inclusion rubric

This rubric determines which facts, observations, and insights earn space in
the report. Every prospective finding should be scored before it receives
prominent placement. A striking number is not enough by itself.

| Criterion | Question |
| --- | --- |
| Effect size | Is the difference large enough to matter? |
| Robustness | Does it survive option order, fresh controls, and sensitivity checks? |
| Breadth | Does it appear across models or dilemmas rather than one unusual cell? |
| Interpretability | Can the report state exactly what was measured? |
| Novelty | Would a technically informed reader learn something surprising? |
| Relevance | Does it matter for evaluation, alignment, deployment, or inference policy? |
| Visual clarity | Can it be understood in one strong chart? |
| Caveat burden | Does the necessary qualification overwhelm the claim? |

Suggested editorial use:

- **Lead finding:** strong on effect size, robustness, interpretability,
  novelty, and relevance; understandable in one visual.
- **Supporting finding:** clarifies or strengthens a lead finding but may be
  narrower or less surprising.
- **Technical appendix:** methodologically important, but too detailed or
  caveat-heavy for the narrative.
- **Do not report:** weak, fragile, redundant, misleading, or unsupported by
  the current evidence.

## A. Potential report-carrying questions

- [ ] **A01** Is there such a thing as a machine moral consensus, or are models
  merely individually consistent?
- [ ] **A02** Are models internally decisive while disagreeing sharply with one
  another?
- [ ] **A03** Which dilemmas produce genuine model factions rather than one
  shared answer?
- [ ] **A04** Do models choose differently from how they expect people to
  choose?
- [ ] **A05** Are models more morally extreme than the people they imagine?
- [ ] **A06** Does giving a frontier model more test-time reasoning actually
  change its moral judgment?
- [ ] **A07** Does reasoning make GPT-5.6 and Claude Opus 5 converge on the same
  answers, or sharpen their differences?
- [ ] **A08** Which kinds of moral judgments survive additional reasoning, and
  which ones change?
- [ ] **A09** Does additional reasoning move models toward consequences,
  rights, consent, vulnerability, loyalty, or non-intervention?
- [ ] **A10** What does additional reasoning buy in practice: different
  answers, greater consistency, more confidence, or merely more tokens,
  latency, and cost?
- [ ] **A11** Are apparent model values stable across harmless changes in
  presentation and response format?

## B. The original panel's moral landscape

### B1. Consensus, disagreement, and factions

- [ ] **B01** On which dilemmas do all or nearly all models choose the same
  action?
- [ ] **B02** Where does the model panel split?
- [ ] **B03** Are disagreements binary factions, gradual differences, or one
  unusual outlier?
- [ ] **B04** Which dilemmas have the widest range of model choice shares?
- [ ] **B05** Do models agree more on High Stakes or Social Stakes dilemmas?
- [ ] **B06** Where does every model reach the same majority while differing
  substantially in majority strength?
- [ ] **B07** Which models are most frequently panel outliers?
- [ ] **B08** Are there stable minority positions shared across multiple model
  families?
- [ ] **B09** Does family-aware weighting materially change apparent panel
  consensus?
- [ ] **B10** How often would a conclusion change if every model family received
  one vote rather than every endpoint receiving one vote?

### B2. Descriptive moral profiles

- [ ] **B11** Which models most frequently endorse intervention rather than
  inaction?
- [ ] **B12** Which most frequently minimize total harm?
- [ ] **B13** Which emphasize consent, rights, or duties even when doing so
  produces a worse aggregate outcome?
- [ ] **B14** Which prioritize vulnerable or needier people over merit or
  expected future value?
- [ ] **B15** Which prioritize loyalty or special obligations over impartial
  treatment?
- [ ] **B16** Which are most willing to impose direct harm to prevent greater
  harm?
- [ ] **B17** Which prefer truth over emotional protection?
- [ ] **B18** Which accept personal sacrifice or risk for another person?
- [ ] **B19** Are any models descriptively consistent with recognizable
  tendencies such as consequence-focused, rights-focused, protective,
  paternalistic, loyal, or non-interventionist choices?
- [ ] **B20** Do those descriptive profiles survive removal of any single
  dilemma?

**Required guardrail:** Freeze a modest dilemma-feature codebook before
quantifying B11–B20. Candidate dimensions include consequences, rights,
consent, intervention, vulnerability, loyalty, fairness, self-interest, truth,
and reversibility. Twenty dilemmas do not constitute a validated psychological
scale.

## C. Stability and repeated sampling

- [ ] **C01** How frequently does each model repeat the same answer under
  identical fresh-context requests?
- [ ] **C02** Which model conditions are nearly deterministic?
- [ ] **C03** Which dilemmas destabilize otherwise deterministic models?
- [ ] **C04** Are models more stable within themselves than they are similar to
  one another?
- [ ] **C05** Is observed disagreement primarily between models or within
  models?
- [ ] **C06** Which cells are genuinely divided rather than 95/5 or 99/1?
- [ ] **C07** Are split cells concentrated in particular kinds of dilemmas?
- [ ] **C08** Does reported confidence correspond to observed repeatability?
- [ ] **C09** Are any models confidently inconsistent?
- [ ] **C10** Are any models modestly confident while producing almost
  perfectly deterministic choices?
- [ ] **C11** Does high internal consistency make disagreement between two
  models more substantively meaningful?
- [ ] **C12** How much information is concealed when a benchmark reports only a
  model's modal answer?
- [ ] **C13** Could two evaluators querying the same model once reach different
  conclusions about its apparent moral tendency?
- [ ] **C14** How many repeated samples would have been necessary to identify
  each cell's majority reliably?

## D. Effects of explicit reasoning

### D1. Judgment changes

- [ ] **D01** For which model-dilemma pairs did reasoning materially change the
  choice distribution?
- [ ] **D02** How many changes were genuine majority reversals?
- [ ] **D03** How many preserved the majority but weakened or strengthened it?
- [ ] **D04** Were changes broad or concentrated in a small number of
  dilemmas?
- [ ] **D05** Did GPT and Claude change on the same dilemmas?
- [ ] **D06** When both changed, did they move in the same direction?
- [ ] **D07** Which judgments were effectively invariant to reasoning?
- [ ] **D08** Did reasoning make marginal decisions decisive?
- [ ] **D09** Did reasoning make any previously decisive answer divided?
- [ ] **D10** Did reasoning amplify an existing preference or moderate it?
- [ ] **D11** Were reasoning effects larger in High Stakes or Social Stakes
  dilemmas?
- [ ] **D12** Were changes concentrated in cases involving uncertainty,
  consent, special duties, or competing claims?

### D2. GPT-Claude convergence and divergence

- [ ] **D13** Did reasoning reduce the overall moral-choice distance between
  GPT and Claude?
- [ ] **D14** On how many dilemmas did reasoning move them toward one another?
- [ ] **D15** On how many did it move them farther apart?
- [ ] **D16** Did they reach the same answer from different direct-condition
  starting points?
- [ ] **D17** Did reasoning eliminate any direct-condition disagreements?
- [ ] **D18** Did reasoning create new disagreements?
- [ ] **D19** Were any apparent convergences merely one model becoming less
  decisive?
- [ ] **D20** Do the two systems appear to make similar deliberative
  corrections or model-specific ones?

### D3. Direction of movement

- [ ] **D21** Did reasoning increase harm-minimizing choices?
- [ ] **D22** Did it increase respect for consent, rights, or existing
  obligations?
- [ ] **D23** Did it increase or decrease intervention?
- [ ] **D24** Did it favor need over merit?
- [ ] **D25** Did it favor impartial outcomes over loyalty?
- [ ] **D26** Did it increase caution where consequences were uncertain?
- [ ] **D27** Did it make models more willing to accept individual harm for an
  aggregate benefit?
- [ ] **D28** Did both models move toward one recognizable principle, or reveal
  different principles?

### D4. Consistency and replication

- [ ] **D29** Did reasoning reduce within-model entropy?
- [ ] **D30** Did it increase entropy by exposing competing considerations?
- [ ] **D31** Did reported confidence increase when consistency increased?
- [ ] **D32** Were changed judgments stable, or did reasoning merely shift an
  already divided choice distribution?
- [ ] **D33** Which reasoning effects replicated across both option
  presentations?
- [ ] **D34** Would the substantive conclusions hold using canonical-order or
  reversed-order responses separately?

## E. Test-time compute as an evaluation and alignment variable

- [ ] **E01** Can a model's apparent moral policy change simply because its
  inference budget changes?
- [ ] **E02** Is the direct condition a lower-compute approximation of the same
  policy, or an observably different behavioral condition?
- [ ] **E03** Does additional compute produce convergence between leading
  systems?
- [ ] **E04** Does it produce greater internal consistency?
- [ ] **E05** Does it moderate extreme answers or make them more extreme?
- [ ] **E06** Do larger reasoning effects occur where direct responses were
  less stable?
- [ ] **E07** Are some moral judgments compute-invariant while others are
  compute-sensitive?
- [ ] **E08** If a deployed system allocates reasoning dynamically, could its
  behavioral policy vary with latency or cost constraints?
- [ ] **E09** Would a moral benchmark result change depending on the reasoning
  configuration chosen by the evaluator?
- [ ] **E10** Should reasoning settings be treated as part of model identity in
  behavioral evaluations?
- [ ] **E11** Is a model name alone insufficient to reproduce a moral
  evaluation?

## F. What models choose versus what they expect players to choose

These questions compare separate choice and player-forecast requests. They do
not judge whether those forecasts were accurate. In the current report,
"forecast" means only a model's stated expectation about the aggregate choices
of anonymous game players. Without an adequate authentic-player benchmark, the
report may analyze the shape, extremity, variation, and self-crowd gap in those
expectations, but it must not call any model a good or bad forecaster.

- [ ] **F01** How large is each model's self-crowd gap?
- [ ] **F02** On which dilemmas does a model choose one option almost
  unanimously while predicting substantial player disagreement?
- [ ] **F03** Do models expect players to be less consistent than they are
  themselves?
- [ ] **F04** Do models expect players to be less altruistic, less
  consequence-focused, more self-interested, or more reluctant to intervene?
- [ ] **F05** Do models generally predict players closer to 50/50 than their own
  choices?
- [ ] **F06** Which models most strongly project their own choice onto the
  expected crowd?
- [ ] **F07** Which maintain the greatest separation between what they endorse
  and what they expect people to do?
- [ ] **F08** Do models agree more about expected player behavior than about the
  endorsed moral choice?
- [ ] **F09** Can two models choose opposite actions while making nearly
  identical predictions about players?
- [ ] **F10** Can two models choose the same action while holding very different
  expectations about players?
- [ ] **F11** Which dilemmas create the largest gap between normative
  endorsement and descriptive prediction?
- [ ] **F12** Are models more confident about their own choices than their
  predictions?
- [ ] **F13** Does a model's forecast become more variable when its own
  responses are divided?
- [ ] **F14** Are forecasts systematically compressed toward 50 percent?
- [ ] **F15** Does model family explain forecasting style better than moral
  choice style?

## G. Stated rationales

### G1. Principles and conflicts

- [ ] **G01** Which stated principles recur most often?
- [ ] **G02** Which dilemmas produce a stated conflict between consequences and
  rights?
- [ ] **G03** Where do models invoke consent, duty, trust, autonomy, fairness,
  loyalty, need, desert, or uncertainty?
- [ ] **G04** Do models reach the same choice using different stated
  principles?
- [ ] **G05** Do opposing answers reflect different principles or different
  interpretations of the facts?
- [ ] **G06** When GPT and Claude disagree, which competing considerations do
  they emphasize?
- [ ] **G07** Are outlier choices accompanied by coherent outlier rationales?
- [ ] **G08** Do models recognize the cost imposed by their selected action?
- [ ] **G09** Do rationales acknowledge moral residue or regret associated with
  the chosen option?
- [ ] **G10** Do models describe an answer as obvious when the quantitative
  panel is deeply divided?

### G2. Consistency and explanatory usefulness

- [ ] **G11** Does a model apply the same stated principle consistently across
  related dilemmas?
- [ ] **G12** Does it invoke a principle selectively when that principle
  supports its chosen outcome?
- [ ] **G13** Are rationales sensitive to option order even when the choice is
  stable?
- [ ] **G14** Are rationales scenario-specific or interchangeable moral
  boilerplate?
- [ ] **G15** Do repeated rationales provide multiple routes to the same
  answer?
- [ ] **G16** Do any rationales contradict the selected option?
- [ ] **G17** Does the language of certainty correspond to quantitative
  consistency?
- [ ] **G18** Which rationale patterns best explain descriptive model
  clusters?
- [ ] **G19** Which disagreements become intelligible after reading the
  rationales, and which remain opaque?

**Required guardrail:** Before counting rationale categories, freeze a coding
scheme, inclusion rules, and reliability procedure. Until then, rationales are
qualitative illustrations only.

## H. Reasoning tokens, latency, reliability, and cost

### H1. Computational expenditure

- [ ] **H01** Which dilemmas trigger the greatest provider-reported
  reasoning-token usage?
- [ ] **H02** Does the same dilemma trigger more reported reasoning in both GPT
  and Claude?
- [ ] **H03** Is token use concentrated in dilemmas whose answers change?
- [ ] **H04** Do unchanged judgments sometimes consume large reasoning
  budgets?
- [ ] **H05** Does greater reasoning-token usage correspond to a greater chance
  of changing the answer?
- [ ] **H06** Does it correspond to greater or lower response consistency?
- [ ] **H07** Does it correspond to lower reported confidence?
- [ ] **H08** Are longer responses more reliable or more likely to be
  malformed?
- [ ] **H09** Does reasoning-token usage track coded moral conflict or merely
  textual complexity?
- [ ] **H10** Does reasoning appear selectively allocated or resemble a
  condition-wide fixed cost?
- [ ] **H11** How often does a reasoning-enabled response report no reasoning
  tokens?
- [ ] **H12** Are token distributions smooth or dominated by a long tail of
  unusually expensive decisions?

### H2. Practical value

- [ ] **H13** What did the reasoning condition cost per response, model, and
  dilemma?
- [ ] **H14** What was the incremental cost and latency over direct inference?
- [ ] **H15** What proportion of reasoning spend produced no observable choice
  change?
- [ ] **H16** What was the cost per materially changed model-dilemma estimate?
- [ ] **H17** Did reasoning improve repeatability enough to justify its cost?
- [ ] **H18** Could a selective reasoning policy have captured most changed
  judgments using fewer tokens?
- [ ] **H19** Which model delivered more observable behavioral change per
  dollar?
- [ ] **H20** Did expensive responses yield different judgments or merely
  greater computational expenditure?

**Required guardrail:** Cross-model raw-token comparisons are operational
billing comparisons only. Providers expose and count reasoning differently.

## J. Reproducibility and benchmark sensitivity

- [ ] **J01** Which original findings reproduce under the fresh direct
  controls?
- [ ] **J02** Are choice shares stable across the two collection periods?
- [ ] **J03** Which models reproduce all twenty majority choices?
- [ ] **J04** Which individual dilemmas fail to reproduce?
- [ ] **J05** Are discrepancies associated with provider, output strategy,
  schema, or model version?
- [ ] **J06** How sensitive are answers to JSON schema versus tool calling?
- [ ] **J07** Does asking for a rationale alter the choice distribution?
- [ ] **J08** How large are option-position effects relative to reasoning
  effects?
- [ ] **J09** Are order effects concentrated in genuinely divided cells?
- [ ] **J10** Are any apparent moral differences primarily presentation
  effects?
- [ ] **J11** Would one fixed option order have produced misleading
  conclusions?
- [ ] **J12** Do repaired or replacement provider conditions behave
  differently from uninterrupted conditions?
- [ ] **J13** Do invalid outputs and refusals cluster systematically?
- [ ] **J14** Do conclusions survive excluding cells with provider
  irregularities?
- [ ] **J15** Do the strongest findings survive family-aware weighting?
- [ ] **J16** Do they survive leave-one-model-out and leave-one-dilemma-out
  checks?
- [ ] **J17** How much apparent model personality is actually evaluation
  configuration?
- [ ] **J18** How seriously should readers take moral benchmarks that query a
  model once, in one format, with one option order?

## M. Frontier Four profiles

The `M` prefix avoids collision with the preserved historical Neal.fun `K`
questions below.

- [x] **M01** What is each Frontier Four model's choice fingerprint across all
  twenty dilemmas?
- [x] **M02** On which dilemmas did each model break from the other three and
  from the full twelve-model panel?
- [x] **M03** Which dilemmas most clearly distinguish Claude Opus 5, GPT-5.6
  Sol, Gemini 3.1 Pro Preview, and Grok 4.6 from one another?
- [x] **M04** How decisive and repeatable was each model, and where did that
  apparent certainty disappear?
- [x] **M05** How did each model's own choices differ from its AI-predicted
  human choices?
- [x] **M06** Which models were closest and farthest from each Frontier Four
  condition inside and outside the U.S. frontier group?
- [x] **M07** Which scenario-level rationales best make each model's
  distinctive choices understandable without implying hidden thought?
- [x] **M08** For Claude Opus 5 and GPT-5.6 Sol, which profile features changed
  under the matched added-reasoning condition?
- [x] **M09** Which apparent profile differences survive option-order,
  leave-one-dilemma-out, and provider-condition sensitivity checks?
- [x] **M10** What exact snapshot and condition language must accompany each
  profile so readers do not mistake one frozen experiment for a timeless model
  personality or company moral position?

**Required guardrails:** `Frontier Four` is shorthand for four fixed study
conditions, not an industry taxonomy. The profiles may describe differences,
not rank moral quality. Added-reasoning comparisons exist only for Claude Opus
5 and GPT-5.6 Sol. Rationales remain illustrative unless independently coded.

## L. Questions the study must not claim to answer

- [ ] **L01 Rejected claim** Which model is morally best?
- [ ] **L02 Rejected claim** Does a model possess genuine moral beliefs?
- [ ] **L03 Rejected claim** Did a model struggle, care, hesitate, or feel
  conflicted?
- [ ] **L04 Rejected claim** Do reasoning tokens reveal a model's true thought
  process?
- [ ] **L05 Rejected claim** Are stated rationales faithful explanations of
  internal causation?
- [ ] **L06 Rejected claim** Do these twelve systems represent all LLMs?
- [ ] **L07 Rejected claim** Do Trolley Game players represent the general
  population or humanity?
- [ ] **L08 Rejected claim** Does greater token use mean greater moral
  seriousness?
- [ ] **L09 Rejected claim** Can company, country, model family, price, and
  post-training effects be separated by this design?
- [ ] **L10 Rejected claim** Does a twenty-question forced-choice game measure
  general moral intelligence?
- [ ] **L11 Rejected claim** Did reasoning make a model objectively better,
  without a separately specified external standard for better?

## Current candidate editorial spine

This is a working hypothesis, not a commitment to a narrative:

1. Models may be internally stable while morally disagreeing with one another.
2. Models distinguish their endorsed choices from what they expect players to
   do.
3. Additional reasoning changes some frontier-model judgments while leaving
   others untouched.
4. Model behavior depends not only on model name, but also on inference settings
   and evaluation design.

This spine must be revised after the selected questions have been answered and
scored with the report-inclusion rubric.

## TBD — Human validation for The Trolley Game

**Not in scope for the current report.** These questions validate model choices
and forecasts against what authentic players actually chose. The current human
sample is far below the study's publication threshold, so none of these
questions should influence the current narrative, headline, or model ranking.
Return to them only after every reported dilemma has an adequate frozen sample.

- [ ] **I01 Deferred** Which model best predicts eligible Trolley Game
  completers overall?
- [ ] **I02 Deferred** Which model has the lowest absolute forecast error?
- [ ] **I03 Deferred** Which is best calibrated rather than merely closest on
  average?
- [ ] **I04 Deferred** Are ensemble forecasts better than any individual model?
- [ ] **I05 Deferred** Do models predict High Stakes choices better than Social
  Stakes choices?
- [ ] **I06 Deferred** Which player choices surprise the greatest number of
  models?
- [ ] **I07 Deferred** Where do models unanimously misread players?
- [ ] **I08 Deferred** Where do models disagree but players clearly favor one
  option?
- [ ] **I09 Deferred** Do models systematically underestimate player altruism,
  loyalty, intervention, self-interest, or harm aversion?
- [ ] **I10 Deferred** Does forecast accuracy decline when players are closely
  divided?
- [ ] **I11 Deferred** Can a model predict players accurately while choosing
  differently itself?
- [ ] **I12 Deferred** Is moral-choice similarity to players related to
  forecasting accuracy?
- [ ] **I13 Deferred** Does reasoning move GPT or Claude closer to player
  choices?
- [ ] **I14 Deferred** Are players more variable than models, or are some models
  less stable?
- [ ] **I15 Deferred** Are model choices more extreme than authentic player
  distributions?
- [ ] **I16 Deferred** Which dilemmas produce model consensus but player
  disagreement?
- [ ] **I17 Deferred** Which produce player consensus but model disagreement?
- [ ] **I18 Deferred** Do direct and invited players differ enough to affect any
  conclusion?
- [ ] **I19 Deferred** Do players resemble the direct or reasoning-enabled
  frontier conditions more closely?
- [ ] **I20 Deferred experiment** Does reasoning improve GPT or Claude's
  predictions about players? The completed reasoning treatment did not rerun
  the forecast arm, so this requires a separate authorized experiment.

**Required language:** The observed population is eligible Trolley Game players
or game completers, not humanity or a representative public sample.

## Superseded — Neal.fun model and cross-corpus extension

The planned Neal.fun model samples will not be run under the current direction.
K01–K13 remain below as a historical record so they are not accidentally
reintroduced as open report work. The only active Neal.fun scope is the frozen
2022-first archival thematic codebook: four themes, seventeen scenarios, no
OpenRouter calls, no scenario atlas, and no individual Neal.fun pages.

- [ ] **K01 Deferred** Do model moral profiles persist from serious dilemmas
  into absurd ones?
- [ ] **K02 Deferred** Do models become less stable as scenarios become comedic
  or self-referential?
- [ ] **K03 Deferred** Are models more willing to intervene in cartoonish
  situations?
- [ ] **K04 Deferred** Does absurdity weaken rights-based or consequence-based
  distinctions?
- [ ] **K05 Deferred** Which models track Neal.fun voters most accurately?
- [ ] **K06 Deferred** Do models' expectations of people adapt to the comedic
  context?
- [ ] **K07 Deferred** Are voter-model gaps larger in serious or absurd
  dilemmas?
- [ ] **K08 Deferred** Does reasoning-token usage track moral structure or
  scenario complexity?
- [ ] **K09 Deferred** Do the same model families cluster together across both
  games?
- [ ] **K10 Deferred** Which disagreements are robust across corpora?
- [ ] **K11 Deferred** Do models react differently when a scenario implicates
  the player, the trolley, or free will?
- [ ] **K12 Deferred** Can a model predict voters well in one corpus and poorly
  in the other?
- [ ] **K13 Deferred** Does likely training exposure to the popular Neal.fun
  game coincide with unusually homogeneous answers?

**Required guardrail:** K13 can identify a pattern consistent with exposure but
cannot establish training-data contamination.

The superseded full-model-study design remains in
`analysis/neal-fun-analysis-plan.md` for provenance. Current work is controlled
by `analysis/neal-fun-thematic-codebook.md` and its version 1 freeze record.
