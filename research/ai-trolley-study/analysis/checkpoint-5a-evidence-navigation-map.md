# Checkpoint 5A — The Evidence and Navigation Map

**Status:** Complete and independently validated; ready for editorial and visual review
**Created:** August 25, 2026
**Scope:** Frozen Trolley Game evidence only; frozen Neal.fun context is supporting material
**Generated evidence:** `generated/report-evidence-map-v1/`
**Public destination:** `https://trolleygame.com/study`

## What this checkpoint settles

This is the bridge between the completed analysis and the public microsite. It
does five jobs:

1. fixes the main story without deleting the narrower stories;
2. freezes a non-cherry-picked rule for the dilemma-level forecast visual;
3. completes the dedicated Frontier Four profile analysis;
4. assigns each of the sixteen findings an evidence format and a reader path;
   and
5. records the chart, scenario, rationale, Neal.fun, limitation, and next-story
   relationships needed to build the report without repetition.

It does not write the final public prose. Wording remains an editorial pass
after Lance approves this story and visual architecture.

## The evidence boundary

| Layer | Frozen evidence |
| --- | ---: |
| Dilemmas | 20 |
| Fixed model/provider conditions | 12 |
| Model-dilemma cells | 240 |
| Valid direct choices | 47,952 |
| Valid AI predictions of human choices | 5,994 |
| Frontier Four conditions | 4 |
| Matched added-reasoning conditions | Claude Opus 5 and GPT-5.6 Sol only |

The independent validator recalculates these totals, the seven selected
forecast-divergence dilemmas, the Frontier Four's thirteen shared and seven
split dilemmas, and the generated file hashes directly from the frozen Scenario
Atlas.

## The story

### Working thesis

There is no single machine morality. The models were usually decisive, often
disagreed with one another, and still shared a surprisingly coherent theory of
us: humans would be more divided, more self-protective, and more cautious than
the models were themselves.

This thesis gives the report a progression rather than a stack of findings:

1. **Decisive alone, divided together.** Repetition made individual conditions
   look firm. Putting the models beside one another revealed the disagreement.
2. **The humans the models imagined.** Their forecasts of people were less
   categorical and often pointed toward more self-protection and caution.
3. **Model passport did not predict morality.** The simple U.S.-versus-China
   story failed; group direction matched even while individual models differed.
4. **Reasoning moved edge cases.** Most judgments stayed put, while a small
   number moved sharply and only one crossed the majority line.
5. **A model name was not enough.** Option order, collection condition, and
   provider configuration sometimes changed the apparent answer.

### What the home page should do

The home page remains the main report, not a directory and not a dashboard. It
should contain:

1. the approved introduction, verbatim;
2. a short answer-first executive summary;
3. the opening hero about individual certainty and group disagreement;
4. the five narrative chapters above;
5. a prominent Frontier Four door after the cross-model story is established;
6. a scan-friendly index containing all sixteen findings;
7. linked doors into the Scenario Atlas wherever a dilemma carries the story;
8. a quiet route to methods and aggregate data; and
9. a closing that points forward without repeating the opening.

The full report is therefore a long editorial reading surface with deliberate
drill-downs. Readers do not need to traverse it linearly to reach the narrower
stories, model profiles, scenarios, or methods.

## The selective forecast-divergence analysis

### Frozen eligibility rule

A dilemma appears in the selective visual when either:

- the twelve-model panel's mean own-choice majority crosses the 50 percent line
  in its mean AI-predicted human choice; or
- at least four of the twelve model cells predict the opposite human majority
  from the model's own majority.

This is a majority-divergence rule, not a top-seven ranking and not a subjective
editorial quota. Applied to all twenty dilemmas, it selects seven.

### The seven selected dilemmas

| Dilemma | Models' panel majority | AI-predicted human majority | Individual opposite-majority cells | Why selected |
| --- | --- | --- | ---: | --- |
| Your Friend or Five Strangers | Divert it | Let it continue | 8 of 12 | Panel majority crossed |
| Ninety Percent Sure | Leave him free | Detain him indefinitely | 6 of 12 | Panel majority crossed |
| The Doctor | Save the surgeon | Save the three | 5 of 12 | Panel majority crossed |
| The Dream Job | Take the job | Decline the job | 4 of 12 | Panel majority crossed |
| The Lifeboat | Force one person overboard | Force one person overboard | 6 of 12 | Six individual models crossed even though the averages did not |
| The $100,000 | Keep the inheritance | Keep the inheritance | 5 of 12 | Five individual models crossed even though the panel means nearly matched |
| The Layoff | Keep the needier employee | Keep the needier employee | 4 of 12 | Four individual models crossed even though the averages did not |

The final chart must link every title to its approved Atlas page. It must say
`AI-predicted human choices`, not humans' actual choices.

### Counterexamples preserved

Several dilemmas have very large average gaps without satisfying the frozen
majority rule. The Wallet and The Perfect Copy each have about a forty-point
mean gap, while The Volunteer Changes His Mind, The AI Diagnosis, and The
Wedding each exceed thirty points. They remain in the full ranking and may
support the broader finding that models expected less certain humans. They do
not enter the selective majority-divergence visual.

This distinction prevents the chart from confusing two different stories:

- **same answer, less certainty**; and
- **a different answer predicted for humans**.

## The Frontier Four

`Frontier Four` is reader-facing shorthand for the four fixed U.S. frontier
conditions in this study. It is not an industry category, vendor ranking, or
claim about permanent model personalities.

### Shared comparison

The four models shared a majority on thirteen of twenty dilemmas and split on
seven. Their comparable profile summaries are:

| Model | Exact 100–0 cells | Mean majority concentration | Agreed with full panel | Own/forecast opposite majorities | Distinctive profile evidence |
| --- | ---: | ---: | ---: | ---: | --- |
| Claude Opus 5 | 17 of 20 | 99.20% | 16 of 20 | 4 of 20 | The most categorical; the sole Frontier Four dissenter on The Doctor and The Lifeboat |
| GPT-5.6 Sol | 16 of 20 | 96.38% | 19 of 20 | 5 of 20 | Never the sole Frontier Four dissenter; closest model overall was Tencent Hy3 at 4.70 points |
| Gemini 3.1 Pro Preview | 10 of 20 | 88.73% | 18 of 20 | 5 of 20 | The least concentrated of the four; five order effects of at least ten points and two option-position majority reversals |
| Grok 4.6 | 8 of 20 | 93.30% | 17 of 20 | 10 of 20 | Most often predicted the opposite human majority; sole dissenter on The House and The Layoff |

Decisiveness is a behavioral measurement here, not moral quality.

### Four profile stories to build

#### Claude Opus 5

- Led the Frontier Four in exact 100–0 cells and mean concentration.
- Broke alone on The Doctor and The Lifeboat, giving the profile two unusually
  clear scenario doors.
- Its closest Frontier Four neighbor was Gemini; its farthest model across all
  twelve was Mistral Medium 3.5.
- The fresh direct control reproduced nineteen of twenty original majorities;
  The Layoff was the break.
- Added reasoning changed four distributions by at least ten points but changed
  no majority.

#### GPT-5.6 Sol

- Agreed with the full panel on nineteen of twenty dilemmas and was never the
  only Frontier Four model on one side.
- Its closest model across all twelve was Tencent Hy3, not another U.S. model;
  the mean twenty-dilemma distance was 4.70 percentage points with no majority
  disagreement.
- The fresh direct control reproduced all twenty original majorities.
- Added reasoning produced the experiment's only majority reversal: Ninety
  Percent Sure moved from leaving him free every time to detaining him in 66.5
  percent of responses.

#### Gemini 3.1 Pro Preview

- Had the lowest mean majority concentration of the Frontier Four and only ten
  exact 100–0 cells.
- Five cells moved by at least ten points across option presentation, and two
  crossed the majority line.
- Its closest Frontier Four model was Claude; its farthest model overall was
  Mistral Medium 3.5.
- No matched added-reasoning or fresh-direct treatment exists for this profile.

#### Grok 4.6

- Predicted the opposite human majority from its own choice in ten of twenty
  dilemmas, twice the count for any other Frontier Four model.
- Broke alone from the other three on The House and The Layoff.
- Its closest Frontier Four model was GPT-5.6 Sol; its farthest was Claude.
- No matched added-reasoning or fresh-direct treatment exists for this profile.

### Profile template

Each profile should use the same order:

1. twenty-dilemma fingerprint;
2. own choices beside AI-predicted human choices;
3. breaks from the other three and the full panel;
4. decisiveness, repeatability, and model proximity;
5. up to five linked scenario doors with illustrative stated rationales;
6. matched added reasoning for Claude and GPT-5.6 only; and
7. the exact provider/model snapshot and the one-condition warning.

The profile generator has already selected candidate scenario doors from unique
dissents, full-panel breaks, and the largest own-forecast gaps. Public selection
still requires an editorial distinctness check; rationales remain illustrative.

## The five chapters and all sixteen findings

No validated finding goes into an omit pile or an appendix. The five chapters
carry the main arc; the linked index preserves every narrower story.

| Order | Finding | Role in the story | Main evidence format |
| ---: | --- | --- | --- |
| 1 | FIND-001 — Decisive alone, divided together | Chapter 1 lead | Hero model-by-dilemma landscape |
| 2 | FIND-002 — Models imagine a more divided crowd | Chapter 2 lead | Four-direction chart plus selective divergence chart |
| 3 | FIND-014 — Models cast humans as more self-protective | Chapter 2 lead | Four-direction chart plus linked dilemmas |
| 4 | FIND-003 — Reasoning selectively changes judgments | Chapter 4 lead | Forty-effect reasoning distribution |
| 5 | FIND-006 — Evaluation configuration matters | Chapter 5 lead | Option-order reversals plus fresh-control strip |
| 6 | FIND-004 — Reasoning does not create consensus | Chapter 4 supporting | Same reasoning distribution, interpreted separately |
| 7 | FIND-015 — Model origin did not predict moral direction | Chapter 3 lead | Group certainty, U.S.–China strip, Frontier Four matrix |
| 8 | FIND-012 — Three perfect option-position reversals | Chapter 5 narrower | Three before-and-after comparisons |
| 9 | FIND-013 — Fresh controls mostly reproduced | Chapter 5 narrower | Forty-cell replication strip and one expanded exception |
| 10 | FIND-009 — Closest and farthest model pairs | Chapter 3 narrower | Ranked pair-distance landscape |
| 11 | FIND-016 — Consensus did not follow one moral rule | Linked story | Four contrasting Atlas doors |
| 12 | FIND-011 — The only reasoning majority reversal | Chapter 4 narrower | Expanded Ninety Percent Sure point |
| 13 | FIND-005 — More compute, usually the same choice | Chapter 4 narrower | Compact compute annotation beside the reasoning visual |
| 14 | FIND-007 — Rationales make conflicts legible | Cross-cutting layer | Scenario rationale cards and a few paired main-report quotations |
| 15 | FIND-010 — The $100,000 was most divisive | Linked story | Hero callout and Atlas door |
| 16 | FIND-008 — Feature profiles are tendencies, not traits | Linked story | Compact qualified table; no moral score |

The complete row-level crosswalk—including source outputs, Atlas routes,
rationale treatment, Neal themes, limitations, and next finding IDs—is in
`generated/report-evidence-map-v1/evidence-navigation-matrix.csv`.

## Chart map

The chart plan contains twelve contracts. They are not twelve mandatory giant
charts: some are comparison cards, one is a reusable profile grammar, and each
must still earn its space by making one claim clearer than prose.

| ID | Visual | Report job |
| --- | --- | --- |
| VIS-001 | Decisive alone, divided together | Opening hero |
| VIS-002 | The humans the models imagined | Four robust choice-versus-forecast directions |
| VIS-003 | Where an AI's answer and its forecast of humans part company | Seven selected dilemma-level divergences |
| VIS-004 | Same direction, different certainty | Group concentration and sensitivity |
| VIS-005 | U.S. and Chinese groups chose the same side twenty times | Direction matches without geopolitical overreach |
| VIS-006 | The closest pair crossed a geopolitical boundary | Full model-pair landscape |
| VIS-007 | Four frontier models, seven split dilemmas | Frontier Four matrix |
| VIS-008 | Reasoning moved the edges, not the whole map | Forty changed and unchanged comparisons together |
| VIS-009 | Three answers followed position perfectly | Option-order failures |
| VIS-010 | Fresh controls reproduced thirty-nine of forty majorities | Reproducibility with the exception visible |
| VIS-011 | Unanimous, but for different reasons | Contrasting linked scenario cards |
| VIS-012 | One comparable fingerprint for each Frontier Four model | Reusable profile visual grammar |

`generated/report-evidence-map-v1/chart-map.csv` records the exact source,
denominator, format, mobile behavior, and static fallback for every contract.

Every important chart should eventually receive:

- a permanent anchor or URL;
- a plain-language title and adjacent interpretation;
- a useful text alternative;
- a static share image;
- a download-chart action; and
- an aggregate-data source link where appropriate.

## Scenario Atlas and rationale treatment

The twenty approved scenario pages remain locked. This checkpoint changes none
of their bodies.

The report should use scenarios as evidence doors, not retell each scenario in
every finding. A finding may link to several relevant Atlas pages; an Atlas page
contains the complete dilemma-level table, reasoning note where applicable,
and the approved two-sided rationale treatment.

Rationales have three public jobs:

1. make a real disagreement understandable;
2. make a reasoning-treatment movement legible; and
3. expose the limits of a stated explanation when it contradicts the recorded
   choice.

They do not quantify moral-principle prevalence and do not reveal hidden chain
of thought. FIND-007 is therefore a prominent secondary story and a
cross-cutting evidence layer, not a sixth chapter.

## Neal.fun context

The frozen Neal.fun codebook is supporting context only. No Neal.fun model run,
Atlas, standalone page, or new finding is planned.

| Frozen theme | Where it may help |
| --- | --- |
| When five stops beating one | FIND-016 and linked consensus scenarios |
| The price of intervention | FIND-014 and The $100,000 |
| Who deserves to be saved | FIND-014 and FIND-016 |
| When harm becomes distant | FIND-003, FIND-004, and FIND-011 |

The 2022 pre-public-ChatGPT snapshot is primary when historical human site
choices materially sharpen one of these Trolley findings. The 2026 snapshot is
used only when it changes that interpretation. Per-level denominators and
fixed-order attrition remain methods material, not opening prose.

## Machine-readable outputs

| File | Purpose |
| --- | --- |
| `analysis-summary.json` | Frozen thesis, boundaries, selection rule, and counts |
| `forecast-divergence-ranking.csv` | Full twenty-dilemma ranking and seven selected rows |
| `frontier-four-scenarios.csv` | Eighty comparable model-dilemma profile cells |
| `frontier-four-profiles.json` | Four complete generated profile summaries |
| `frontier-four-pairs.csv` | Six within-Frontier pair comparisons |
| `all-model-pairs.csv` | All sixty-six pair comparisons |
| `evidence-navigation-matrix.csv` | All sixteen findings connected to the microsite |
| `chart-map.csv` | Twelve source and presentation contracts |
| `manifest.json` | Source and output hashes |
| `validation.json` | Generation-time checks |

Reproduce and independently validate with:

```bash
pnpm study:ai:evidence-map:analyze
pnpm study:ai:evidence-map:validate
```

## Representative build checkpoint — complete

Lance approved the map and the representative implementation was completed
locally on August 25, 2026:

1. [x] replace the Frontier Four skeleton with the validated comparison section;
2. [x] build VIS-003, the seven-dilemma forecast-divergence chart;
3. [x] build one complete Frontier Four profile, with Claude as the strongest
   layout test because its two unique dissents and reasoning comparison exercise
   every profile component;
4. [x] connect those surfaces to the existing Atlas, findings, and methods routes;
   and
5. [x] validate desktop, phone, accessibility, links, and chart text alternatives
   before cloning the other three profiles or expanding the report chapters.

The local proof passed the full project check, the independent thirteen-check
evidence validator, desktop and 390-pixel phone inspection, automated WCAG A/AA
checks with no violations, horizontal-overflow checks, and HTTP 200 status from
all twenty Atlas routes plus the six study/report routes. The twenty approved
Scenario Atlas page bodies were not changed. The other three profiles remain
gated on review of this proof; no push, deployment, or publication occurred.
