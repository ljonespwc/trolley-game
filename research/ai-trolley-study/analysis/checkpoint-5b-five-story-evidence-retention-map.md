# Checkpoint 5B — Five-story evidence retention map

**Status:** Approved by Lance and implemented locally
**Created:** August 28, 2026
**Scope:** The five canonical feature stories, the thirteen findings they
absorbed, the earlier *What We Found* charts and copy, preserved finding-page
visuals, rationale evidence, and frozen Neal.fun context
**Decision vocabulary:** `Migrate`, `Already represented`, `Deliberately omit`

## The decision rule

Material has to earn its place. It should return to a story only when it does
at least one of these jobs:

1. adds a genuinely new and interesting angle for the reader;
2. provides materially stronger proof for a claim already on the page;
3. restores a counterexample or qualification needed to read the claim fairly;
4. creates a clearer, more memorable visual than the current treatment; or
5. reconnects strong evidence stranded behind a redirect.

Having the data is not enough. Material that merely repeats a chart, adds a
second denominator for the same point, or creates a loose cross-corpus analogy
does not earn its place.

## Sources reviewed

- the five current story implementations under `src/app/study/stories/`;
- the thirteen absorbed finding cards: FIND-001 through FIND-006 and FIND-009
  through FIND-015, excluding the three remaining standalone candidates;
- `analysis/checkpoint-4-findings-selection.md` and its twenty-seven-observation
  crosswalk;
- `analysis/checkpoint-4b-focused-meta-analysis.md`;
- `analysis/checkpoint-5a-evidence-navigation-map.md` and the generated evidence
  navigation matrix;
- the original `report/findings-brief/` artifact, including its moral-direction
  and group-concentration charts;
- the preserved Human Nature, reasoning, and configuration finding components;
- the frozen Neal.fun thematic codebook, exact November 27, 2022 archive, and
  August 21, 2026 sensitivity snapshot; and
- the generated frozen CSV outputs used by the public story adapters.

No new model calls, Neal.fun research, public-page edits, or changes to the
twenty locked Dilemmas pages were made for this audit.

## Overall assessment

The collapse did not damage the five main arguments. Every story still carries
the direct answer and the main visual evidence from its absorbed findings. The
two important charts Lance flagged in the original *What We Found* report are
also preserved: the moral-direction comparison is in story two, and the
model-group concentration comparison is in story three.

Six targeted restorations would make the stories stronger without rebuilding
the old sixteen-page structure:

| Story | Recommended restoration |
| --- | --- |
| 1. How can twelve AIs be certain and still disagree? | None |
| 2. What AIs think you would do under pressure | Add the cross-model forecast-similarity result, one compact social-dilemma proof, and the 2022 Neal.fun personal-cost comparison |
| 3. What actually separated U.S. and Chinese models | Strengthen the pair evidence with the full same-group versus cross-group result and add the direction-sensitivity qualification |
| 4. What did more reasoning actually change? | None |
| 5. Why the same model did not always give the same answer | Restore the qualification that the fresh rerun changed several things at once |

The recommendation is therefore not to make all five stories longer. Story two
earns a meaningful expansion. Stories three and five need small evidence
repairs. Stories one and four should stay as they are.

## Story 1 — How can twelve AIs be certain and still disagree?

**Absorbed findings:** FIND-001 and FIND-010

### Already represented

| Evidence | Where it survives |
| --- | --- |
| 124 of 240 model-dilemma groups gave the same valid answer every time | Opening paragraph and paired headline statistic |
| The panel split on twelve of twenty dilemmas | Opening paragraph, paired statistic, and complete twenty-row chart |
| The most even panel results | The $100,000 and The Dream Job both appear as 7–5 splits in the chart and interpretation |
| The Doctor as a clear disagreement despite individual consistency | Linked directly in the interpretation |
| Full dilemma context and rationale evidence | Every chart label opens the appropriate locked Dilemma page and preview |

### Deliberately omit from this story

- The extra concentration thresholds — 154 cells at least 95–5, 163 at least
  90–10, and nineteen near 50–50 — repeat the 124-of-240 headline instead of
  changing the conclusion. They remain available for Methods.
- A separate “most divisive dilemma” card would repeat a 7–5 result already
  visible in the chart and would hide that The Dream Job produced the same
  panel split.
- Rationale quotations belong in the dedicated rationale finding and on the
  Dilemma pages. Adding them here would turn a clean panel story into another
  scenario preview section.
- None of the four Neal.fun themes directly tests cross-model disagreement.
  Bringing one in here would blur model disagreement with recorded site-choice
  variation.

**Recommendation:** No change.

## Story 2 — What AIs think you would do under pressure

**Absorbed findings:** FIND-002 and FIND-014

### Already represented

| Evidence | Where it survives |
| --- | --- |
| Models were more decisive than their human forecasts in 221 of 240 comparisons | Lead statement and denominator |
| Forecasts moved toward self-interest and security and away from aggregate benefit and intervention | Restyled version of the original four-direction chart |
| The four direction results survive every single-model and single-dilemma removal | Encoded in the frozen source adapter; the public chart shows the exact validated values |
| Seven dilemmas met the frozen majority-divergence rule | Complete linked seven-row chart |
| Ten models saved five strangers, ten predicted people would save a friend, and eight made the opposite own-versus-forecast choice | Main bridge immediately before the dilemma chart |
| The forecast limitation | Chart caption says these are AI predictions, not measured human choices |

### Migrate 1 — The models agreed more about people than about morality

The absorbed FIND-002 evidence contains a distinct result that the page does
not currently say: mean pairwise distance was **20.94 percentage points for the
models' own choices and 9.95 points for their forecasts of humans**.

That is not another way of saying the forecasts were closer to 50–50. It says
the models were more than twice as similar to one another when imagining people
than when choosing for themselves. It directly strengthens the report's claim
that the panel shared a surprisingly coherent theory of us.

**Recommended treatment:** One short paired statistic or sentence near the
less-decisive result. It does not need another full chart.

### Migrate 2 — Three social dilemmas produced unanimous human forecasts

The current page highlights Your Friend or Five Strangers, but it strands a
second concise proof from the focused analysis:

- On The Promotion, only three model majorities chose to tell management, but
  all twelve predicted people would keep quiet.
- On The House, the model panel split, but all twelve predicted people would
  choose the family.
- On The $100,000, five model majorities lent half the inheritance, but all
  twelve predicted people would keep all the money.

This is useful because it shows that the shared forecast was not confined to
one dramatic trolley problem. It also creates a natural bridge to the
Neal.fun personal-cost evidence.

**Recommended treatment:** One compact linked callout, not three scenario
cards and not a third Trolley chart.

### Migrate 3 — The 2022 Neal.fun price-of-intervention comparison

The strongest Neal.fun opportunity already exists in the preserved Human
Nature component but is unreachable because the route redirects. It adds
recorded site choices to a story that otherwise contains only model choices
and model forecasts:

| Neal.fun scenario | Recorded 2022 choices | Pulled the lever |
| --- | ---: | ---: |
| Minor Inconvenience | 1,863,817 | 83.45% |
| Life Savings | 2,337,474 | 64.09% |
| You | 2,282,823 | 40.45% |

The progression is immediate: intervention was most common when the cost was a
late delivery, lower when it cost someone's life savings, and lower again when
it required self-sacrifice. The August 2026 sensitivity snapshot preserves the
same ordering at 76.62%, 56.96%, and 37.09%.

This earns its place because it adds an actual recorded-choice counterpoint to
the models' forecast of a more self-protective public. It does **not** validate
the forecast: the Neal.fun scenarios were separate prompts presented at
different points in a fixed sequence, with different denominators and no
verified unique-user panel.

**Recommended treatment:** Reuse the existing three-card visual after the
Trolley evidence, with a concise source note. Call the data “recorded Neal.fun
site choices” or “choices submitted by Neal.fun visitors,” use November 27,
2022 as the public baseline, and do not pool the percentages with the Trolley
Game study.

### Deliberately omit from this story

- The Priceless Painting is useful in the full frozen theme as an impersonal
  reference point, but it interrupts the clearer three-step rise in personal
  cost. Preserve it in the codebook and Methods rather than forcing it into the
  public card sequence.
- The old three-card Trolley scenario grid repeats material already available
  in the direction and dilemma charts. The compact social-dilemma proof above
  is enough.
- The “Who deserves to be saved” Neal.fun theme should be considered with
  FIND-016, not added as a second Neal.fun detour here.
- No Neal.fun result should be described as measured human truth or as a test
  of forecast accuracy.

**Recommendation:** Expand this story, but only with the three migrations
above.

## Story 3 — What actually separated U.S. and Chinese models

**Absorbed findings:** FIND-015 and FIND-009

### Already represented

| Evidence | Where it survives |
| --- | --- |
| The full U.S. and Chinese groups landed on the same majority side on all twenty dilemmas | Page deck and regional comparison |
| The U.S. group gave more one-sided answers | Full dilemma-level diverging chart and group-concentration chart |
| The concentration difference survives removing any one model | Leave-one-model-out ranges in the concentration chart |
| The closest pair crossed the regional line | GPT-5.6 Sol and Tencent Hy3 callout at 4.7 points |
| A same-region pair could remain far apart | Claude Opus 5 and Grok 4.6 callout at 31.3 points |

### Migrate 1 — Replace the two-example callout with the full pair argument

The current closest-pair example is compelling, but the absorbed finding has
broader evidence that prevents the example from looking cherry-picked:

- seventeen same-group pairs averaged **19.83 points** apart;
- forty-nine cross-group pairs averaged **21.32 points** apart;
- GPT-5.6 Sol and Tencent Hy3 were the closest pair at **4.70 points** with no
  majority disagreements; and
- Claude Opus 5 and Mistral Medium 3.5 were the farthest pair at **36.08
  points**, disagreeing on seven majorities.

**Recommended treatment:** Refine the existing callout into one compact pair
distance spectrum or comparison. It should preserve the current GPT–Tencent
hook, add the all-pairs averages, and retain the farthest-pair endpoint. It
should replace the current two-box treatment rather than create another large
chart.

### Migrate 2 — Qualify the twenty direction matches

The fixed full groups matched on all twenty dilemmas, but only sixteen of those
matches survived every paired single-model removal. The Doctor, The Last
Ventilator, The Lifeboat, and The $100,000 were composition-sensitive.

That does not undo the headline. It defines it correctly and prevents “twenty
out of twenty” from sounding more universal than the small curated groups
allow.

**Recommended treatment:** One concise sentence in the regional chart caption
or immediately after the chart.

### Deliberately omit from this story

- The complete sixty-six-pair matrix would add scanning burden after the
  regional chart, concentration chart, and compact pair spectrum.
- Model-specific explanations and scenario rationales belong in the Frontier
  Four profiles and Dilemma pages.
- Neal.fun has no frozen theme that tests model-region similarity or answer
  concentration.

**Recommendation:** Keep the current two-chart architecture and strengthen its
pair evidence and qualification.

## Story 4 — What did more reasoning actually change?

**Absorbed findings:** FIND-003, FIND-004, FIND-005, and FIND-011

### Already represented

| Evidence | Where it survives |
| --- | --- |
| Twenty-nine of forty before-and-after results did not change | Lead and forty-cell overview |
| Seven results moved under 25 points, three moved at least 25 points without flipping, and one flipped | Overview legend and accessible chart label |
| The four largest shifts and the only majority reversal | Four linked dilemma cards with exact before-and-after percentages |
| Reasoning did not create consensus | Five-closer, twelve-unchanged, three-farther summary and 28.3-to-28.1 average gap |
| More reasoning cost more while most answers held | $12.60 aggregate cost callout and the closing line about the bill changing more reliably |

### Deliberately omit from this story

- The preserved eight-row convergence chart repeats the five/twelve/three
  breakdown and the 28.3-to-28.1 result without adding a new conclusion.
- The dedicated Ninety Percent Sure bar chart repeats exact percentages already
  visible in the largest-shift card.
- Per-model token totals and the 0.465 descriptive token-effect correlation are
  harder to interpret than the current cost result. Provider token reporting
  is incomplete and non-comparable, so those details belong in Methods.
- Rationale quotations cannot explain why the reasoning treatment moved a
  result and should remain in FIND-007 and the Dilemma pages.
- The Neal.fun “When harm becomes distant” theme does **not** earn a place here.
  Its four scenarios are interesting, but they do not explain the matched
  reasoning effects. Adding them would create a loose thematic analogy and
  risk making recorded site choices look like validation of a treatment
  result.

**Recommendation:** No change. Record the Neal.fun omission as deliberate.

## Story 5 — Why the same model did not always give the same answer

**Absorbed findings:** FIND-006, FIND-012, and FIND-013

### Already represented

| Evidence | Where it survives |
| --- | --- |
| 180 option-order results moved under 10 points, 27 moved 10–24, and 33 moved at least 25 | Three-band opening chart |
| Three complete 100-point reversals | Chart caption, concrete section heading, and three linked before/after cards |
| All three reversals belonged to one Meta Llama 4 Maverick condition | Section heading and explanatory copy |
| Thirty-nine of forty fresh majorities reproduced | Complete forty-cell strip |
| GPT-5.6 Sol reproduced twenty of twenty and Claude Opus 5 nineteen of twenty | Lead immediately before the strip |
| The Layoff moved from 0% to 99% | Linked exception sentence |

### Migrate — Restore the causal qualification on the fresh rerun

The preserved FIND-006 and FIND-013 evidence states that the fresh comparison
changed collection time, provider behavior, and output strategy together. The
story proves that the result changed. It cannot say which difference caused
the Layoff shift.

This qualification was present in the earlier expanded finding and in the
bottom chart that was later removed as repetitive. Removing that chart also
removed the qualification.

**Recommended treatment:** Restore one plain sentence in the replication chart
caption or immediately below the lead. No new chart is needed.

### Deliberately omit from this story

- The removed two-bar Layoff chart repeated the 0%-to-99% sentence and did not
  add another comparison.
- The earlier six-item reproducibility checklist is useful Methods material but
  repeated the story's conclusion as a closing section.
- The mean 10.33-point option-order effect is less intuitive than the current
  three-band distribution.
- Rationales and Neal.fun do not provide comparable evidence about provider,
  order, or collection sensitivity.

**Recommendation:** Add the single qualification and leave the rest of the
page locked.

## Neal.fun placement decision

| Frozen theme | Decision | Reason |
| --- | --- | --- |
| The price of intervention | **Migrate to story two** | Adds recorded site choices that directly complicate the models' self-protection forecast; the pattern also retains its ordering in the 2026 sensitivity snapshot |
| When five stops beating one | **Reserve for FIND-016** | Best used to complicate the idea that consensus follows one arithmetic rule |
| Who deserves to be saved | **Consider only inside FIND-016** | Relationship and desert may strengthen that standalone contrast, but adding it to story two would create a second Neal.fun detour |
| When harm becomes distant | **Deliberately omit from story four** | Interesting on its own, but not evidence about what added reasoning changed |

Every published Neal.fun number still requires the source language and archive
limitations planned for Methods. The unit is recorded site choices, not unique
people. The 2022 snapshot remains primary; the 2026 snapshot is a sensitivity
check only.

## Rationale placement decision

No rationale quotations need to be restored to the five stories at this
checkpoint. Their distinct public job remains:

1. complete, choice-level rationale cards on all twenty locked Dilemma pages;
2. a standalone FIND-007 story about how explanations clarify conflict and
   sometimes contradict the recorded choice; and
3. model-profile examples where a quotation makes a real model-specific split
   easier to understand.

This prevents illustrative quotations from being mistaken for prevalence
evidence or hidden causes.

## Calculation spot-checks

The following headline values were recomputed directly from the frozen CSV
outputs during this audit:

| Check | Result |
| --- | --- |
| Story 1 cell and panel counts | 124 of 240 exact 100–0 cells; twelve of twenty dilemmas split the panel |
| Story 2 decisiveness and pair distances | 221 of 240 own choices more extreme; 20.936-point mean choice distance; 9.953-point mean forecast distance |
| Story 3 pair structure | 19.827-point same-group average; 21.321-point cross-group average; 4.70-point closest pair; 36.075-point farthest pair |
| Story 4 reasoning distribution | 29 unchanged; seven under 25 points; four at least 25 points; one majority reversal; 28.325-to-28.10 mean model gap |
| Story 5 configuration results | 180 under 10 points; 27 from 10–24; 33 at least 25; three complete reversals; 39 of 40 fresh majorities reproduced |
| Neal.fun personal-cost sequence | 2022: 83.447%, 64.086%, 40.448%; 2026 sensitivity: 76.621%, 56.956%, 37.094% |

No numerical discrepancy was found in the current five story headlines.

## Approved implementation record

Completed August 28, 2026:

- Story two now includes the paired choice-versus-forecast similarity result,
  the three unanimous social forecasts, and the verified November 2022
  Neal.fun personal-cost comparison.
- Story three now uses the full pair-distance spectrum and plainly qualifies
  the twenty full-group direction matches with the one-model-removal result.
- Story five now restores the fresh-rerun causal qualification without adding
  another chart.
- Stories one and four remain unchanged.
- “When harm becomes distant” remains a deliberate omission from story four.
- The three affected pages passed focused source tests, TypeScript, lint, and
  desktop/mobile browser checks with no horizontal overflow.

No new model calls, Neal.fun research, or changes to the twenty locked Dilemma
pages were made.
