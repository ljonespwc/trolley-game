# The Trolley Game AI Study — Microsite Production Checklist

**Status:** Active working checklist
**Created:** August 25, 2026
**Last updated:** August 29, 2026
**Current phase:** The shared shell, expanded home, eight-story Findings index,
all eight story destinations, Dilemmas index and twenty locked dilemma pages,
and the Frontier Four overview and all four profiles are built and reviewed
locally. The original five synthesis stories still absorb thirteen analytical
findings; FIND-008, FIND-016, and FIND-007 now join them as first-class stories
while keeping their stable routes. The five-story evidence-retention audit is
approved and implemented, all eight stories have received focused editorial
and anti-repetition passes, and the homepage morality and “why now” additions
have been reviewed in place. The eight-story `Next` plus `See all stories`
progression is implemented. The complete Methods accordion, aggregate data
package, data dictionary, and story-level source links are also in place. The
remaining major work is metadata, final validation, and publication review.

## Purpose and authority

This is the coordinating reference for turning The Trolley Game AI study into
a public microsite. It records what already exists, what analysis remains, the
proposed site structure, unresolved decisions, and the gates required before
publication.

This checklist does not replace the numerical or experimental sources of truth:

- `experiment-spec.md` controls the study definitions.
- `analysis-question-register.md` and `analysis/answer-ledger.md` control the
  question and finding relationships.
- `analysis/findings/` contains the durable finding cards.
- `analysis/generated/` contains validated derived evidence.
- `analysis/dilemma-feature-codebook.md` controls the frozen Trolley Game poles.
- `analysis/neal-fun-thematic-codebook.md` controls the frozen Neal.fun themes.
- `microsite-visual-brief.md` controls the approved public home and two-mode
  visual direction.
- `microsite-content-production-map.md` controls the remaining page order,
  dependencies, and per-page production gates.
- The twenty approved `report/scenario-proof-*.html` pages are the locked
  Scenario Atlas evidence.

Checking an item here records progress. It does not authorize model calls,
provider spend, production-data access, publication, deployment, or changes to
the twenty locked scenario pages.

## 1. What we already have

| Piece | Status | Durable source | Job in the microsite |
| --- | --- | --- | --- |
| Frozen model-response evidence and reconciled study storage | Complete | `data/`, `results/`, SQLite reconciliation, and frozen manifests | Numerical source of truth |
| Validated quantitative analysis | Complete | `analysis/checkpoint-2-quantitative-analysis.md` and `analysis/generated/full-analysis-v1/` | Panel, forecast, reasoning, compute, stability, and configuration evidence |
| Validated focused meta-analysis | Complete | `analysis/checkpoint-4b-focused-meta-analysis.md` and `analysis/generated/focused-meta-analysis-v1/` | Five-chapter story, model-group findings, forecast directions, and consensus contrasts |
| Frontier Four profile analysis | Complete and independently checked | `analysis/checkpoint-5a-evidence-navigation-map.md` and `analysis/generated/report-evidence-map-v1/` | Validated four-model split, fingerprints, forecasts, pair distances, scenario doors, and reasoning inputs for the four profiles |
| Qualitative rationale analysis | Complete within its stated boundary | `analysis/checkpoint-3-rationale-analysis.md` | Makes disagreements legible without claiming hidden chain of thought or principle prevalence |
| Twenty Scenario Atlas pages | Finalized, approved, and locked | `report/scenario-proof-*.html` | Complete dilemma-level prompts, images, choices, model results, AI-predicted human choices, reasoning notes, and rationale cards |
| Scenario Atlas generator and validation | Complete | `scripts/build-report-foundation.ts` and `analysis/generated/scenario-atlas-v1*.json` | Deterministic source for the approved scenario pages |
| Five-chapter analytical hierarchy | Selected and approved | `analysis/checkpoint-4b-focused-meta-analysis.md` and `analysis/checkpoint-5a-evidence-navigation-map.md` | The five synthesis chapters remain intact inside an eight-story public reading path |
| Sixteen validated analytical findings | Complete internal evidence ledger | `analysis/findings/FIND-001*.md` through `FIND-016*.md` and `report/findings-brief/finding-inventory.csv` | Five synthesis stories absorb thirteen findings; the remaining three findings are promoted as first-class stories |
| Canonical “What We Found” working surface | Reference planning surface | `report/findings-brief/artifact.json`, `index.html`, and `source-notes.md` | Preserves the earlier hierarchy and chart concepts; the local microsite is now the implementation surface |
| Finding-page editorial and visual guide | Established and updated August 27 | `report-public-voice-and-finding-template.md` | Flexible evidence-led page system, public voice, chart language, responsive behavior, and anti-repetition rules |
| Canonical introduction | Finalized and approved | `report/two-studies-preface/index.html` | Verbatim opening for the `/study` report; not an alternate or provisional intro |
| Neal.fun 2022 and 2026 site-choice archives | Preserved and verified | `research/neal-fun-human-baseline/` | Pre-public-ChatGPT context and historical sensitivity evidence |
| Neal.fun thematic codebook | Frozen version 1 | `analysis/neal-fun-thematic-codebook.md`, `.json`, and freeze record | Defines four themes and the seventeen-scenario archival evidence set |
| Report production and validation workflow | Established | `report-production-plan.md` | Checkpoint 5 production and Checkpoint 6 validation gates |
| Remaining content production map | Complete and active | `microsite-content-production-map.md` | Controls the eight-story public Findings structure and remaining Methods, connection, metadata, and validation work |
| Microsite public home and visual direction | Approved | `microsite-visual-brief.md` | Fixes `trolleygame.com/study` as the canonical home and a light editorial report with a dark Scenario Atlas |
| Local microsite implementation | In progress on `codex/trolley-study-microsite` | `src/app/study/` | Home, eight-story findings index, all eight story destinations, Dilemmas, Frontier Four overview and all four profiles, preserved story-backed finding routes, and the Methods overview are available locally |

### Completed foundation checklist

- [x] Preserve and reconcile the model-response evidence.
- [x] Complete the broad quantitative analysis.
- [x] Complete the focused model-group and forecast-direction analysis.
- [x] Complete and independently check the dedicated Frontier Four profile
  analysis.
- [x] Complete the qualitative rationale review.
- [x] Select the current five-chapter report hierarchy.
- [x] Select and score the sixteen analytical findings.
- [x] Build, review, and lock all twenty Scenario Atlas pages.
- [x] Freeze the Neal.fun four-theme, seventeen-scenario codebook.
- [x] Establish the public voice and finding-section standard.
- [x] Approve `trolleygame.com/study` as the canonical public home.
- [x] Approve the light-editorial report and dark-Atlas visual relationship.
- [x] Add a Frontier Four comparison section and model-profile layer to the
  microsite information architecture.
- [x] Reconcile the analytical findings into five synthesis stories and three
  distinct findings, then promote all eight destinations into one public story
  sequence without changing their stable routes.

## 2. Focused analysis still required

The broad Trolley Game analysis is complete. The remaining work is bounded and
should not become another open-ended discovery pass.

### 2.1 Frozen Neal.fun context integration

**Purpose:** Use the already frozen archival themes only where they add useful
context to a Trolley Game finding. This is an editorial integration task, not a
new Neal.fun study or research stream.

- [x] Preserve the verified 2022 and 2026 archives and frozen four-theme
  codebook.
- [x] Map only useful frozen Neal context to the relevant Trolley finding IDs
  and approved Trolley scenario pages.
- [x] Move the already designed 2022 personal-cost comparison out of the
  redirected FIND-014 component and into the canonical second feature story,
  “What AIs think you would do under pressure.”
- [x] Review “When five stops beating one” and “Who deserves to be saved” for
  FIND-016, then deliberately omit both because the Trolley examples already
  carry the consensus argument and more Neal.fun material would repeat it.
- [x] Evaluate “When harm becomes distant” against the fourth reasoning story.
  Include it only if it strengthens the argument without implying that
  Neal.fun choices validate the models' human forecasts.
- [x] Verify each published Neal number directly against the archived snapshot
  at the point where it enters the report.
- [x] Keep the 2022 snapshot primary when the pre-public-ChatGPT comparison is
  the point; use the 2026 snapshot only when it materially qualifies that
  interpretation.
**Gate:** Do not create new Neal findings, model runs, pages, charts, scenario
entries, or a standalone Neal report. Frozen Neal material may appear only as
supporting evidence inside the Trolley Game story.

### 2.2 Trolley dilemma-by-dilemma forecast divergence

**Purpose:** Add a separate, selective view of where models' own choices most
meaningfully differed from their AI-predicted human choices. Do not add more
bars to the approved four-direction prototype.

- [x] Freeze a defensible eligibility rule before selecting dilemmas—for
  example, a large panel-level gap, several opposite-majority model cells, or a
  combination of both.
- [x] Rank all twenty dilemmas under that rule using validated source outputs.
- [x] Select only the eligible dilemmas; do not fill a quota.
- [x] Record counterexamples and dilemmas excluded despite a large raw gap.
- [x] Define the final visual contract and mobile presentation.
- [x] Link every displayed dilemma to its approved Scenario Atlas page.
- [x] Validate all source shares, direction labels, and denominators before the
  visual is built; displayed output still requires final chart QA.

**Gate:** The selection rule and full eligible ranking must exist before the
editorial subset is chosen.

### 2.3 Final evidence and visual map

**Purpose:** Give every chapter and public finding one appropriate evidence
format without turning the report into a dashboard.

- [x] Show that model conditions were decisive individually while the
  twelve-model group divided across dilemmas.
- [x] Prototype: compare models' own choices with AI-predicted human choices
  across the four robust moral directions.
- [x] Add the selective dilemma-level forecast-divergence visual.
- [x] Prototype: compare answer concentration across the frozen model groups.
- [x] Show the twenty U.S.–Chinese group-majority matches and their sensitivity.
- [x] Show the closest and farthest model relationships without implying that
  group labels determine morality.
- [x] Build the four-model U.S. frontier dilemma matrix.
- [x] Show the reasoning changes and the many unchanged judgments together.
- [x] Show the option-position reversals and fresh-control reproducibility
  evidence.
- [x] Present the unanimous-but-different-moral-register scenarios as contrast
  cards rather than a composite score.
- [x] Build the first qualifying frozen Neal.fun comparison inside the
  FIND-014 prototype.
- [x] Review further Neal.fun context and stop with the verified personal-cost
  comparison in story two; no additional frozen theme earned space elsewhere.
- [x] Decide which narrower findings need a chart, a compact comparison card, a
  small table, or only a scenario link.
- [x] Record every visual's source, denominator, supported claim, limitation,
  static fallback, and mobile treatment in the chart map.

**Gate:** Every visual must make one finding easier to understand than prose
alone. Every quantitative section needs adjacent interpretation rather than a
chart that is expected to explain itself.

### 2.4 Frontier Four profile analysis

**Purpose:** Turn the existing U.S. frontier evidence into one comparable
four-model section and four evidence-backed model profiles. The focused
meta-analysis already establishes that the four conditions split on seven of
twenty dilemmas; this checkpoint must answer the profile-level questions before
the individual pages are written.

- [x] Freeze the four exact model/provider condition IDs and reader-facing
  names used by the profiles.
- [x] Build each model's twenty-dilemma choice fingerprint with uncertainty,
  option-order, and repeated-response context where it materially changes the
  reading.
- [x] Compare each model's own choices with its AI-predicted human choices,
  including opposite-majority and largest-gap dilemmas.
- [x] Identify where each model diverged from the other Frontier Four
  conditions and from the full twelve-model panel.
- [x] Compare decisiveness, repeatability, and pairwise proximity without
  treating decisiveness as moral quality.
- [x] Select candidate scenario doors and stated rationales that best explain each
  model's distinctive pattern; keep rationales illustrative rather than
  quantitative.
- [x] For Claude Opus 5 and GPT-5.6 Sol only, integrate the matched direct and
  added-reasoning evidence without implying that Gemini or Grok received the
  same treatment.
- [x] Record counterexamples, robustness results, exact denominators, and the
  provider/model snapshot language required on every profile.
- [x] Produce validated machine-readable profile summaries and a four-model
  chart contract before writing the public pages.

**Gate:** Complete. The analysis is independently checked and the approved
Claude Opus 5 proof now provides the reusable public profile system. The other
three profiles may be built from the validated summaries without new model
calls.

### 2.5 Main-report rationale selection

- [x] Put the full approved rationale treatment on the Scenario Atlas pages.
- [x] Select only the strongest paired rationale examples needed by the main
  narrative.
- [x] Confirm every selected quotation matches its stored choice and condition.
- [x] Exclude or explicitly disclose choice–explanation contradictions.
- [x] Keep rationale quotations illustrative, not quantitative evidence about
  principle prevalence.

**Gate:** No further rationale quantification is required unless the report
later seeks prevalence claims, which would require independent double-coding.

## 3. What still needs to be produced

### 3.1 Evidence and editorial architecture

- [x] Create one evidence-and-navigation matrix connecting every public finding
  to its source output, visual, relevant scenarios, optional rationale evidence,
  optional Neal context, limitation, and next related story.
- [x] Freeze the analytical opening thesis and executive-summary claim set for
  review; public wording remains an editorial pass.
- [x] Freeze the order and purpose of the five main chapters for review.
- [x] Reconcile all sixteen analytical findings with the five synthesis stories
  and three distinct findings now promoted into the public story sequence.
- [x] Remove story-backed findings from the public index so no reader path
  repeats a feature story.
- [x] Map the Frontier Four overview and four planned model profiles to their
  validated outputs, relevant findings, and strongest scenario doors.
- [x] Place any useful frozen Neal context inline in the relevant Trolley
  chapter; do not build a consolidated Neal page.
- [x] Run an evidence-loss audit across all five feature stories. Compare each
  story with the analytical findings it absorbed, the earlier “What We Found”
  chapters and charts, the evidence-navigation map, preserved finding-page
  visuals, selected rationale examples, and frozen Neal.fun context.
- [x] Record each candidate as **migrate**, **already represented**, or
  **deliberately omit**, with a short reason. Restore only evidence that adds a
  distinct insight, stronger proof, or substantially clearer visualization.
- [x] Confirm that collapsing the thirteen story-backed finding pages did not
  strand any important chart, counterexample, denominator, quotation, or
  qualification outside the five canonical stories.
- [x] Run focused anti-repetition and human-voice passes across the homepage,
  Findings index, all eight stories, chart interpretations, and conclusions.
  Preserve final whole-site proofing in Section 3.5.

### 3.2 Microsite shell and navigation

- [x] Use `trolleygame.com/study` as the canonical public base.
- [x] Build inside the existing Trolley Game Next.js repository and Vercel
  project under `/study`.
- [x] Use a light, colourful editorial report mode and preserve the approved
  dark Scenario Atlas as the immersive dilemma mode, following
  `microsite-visual-brief.md`.
- [x] Establish the shared navigation, typography, spacing, colors, focus
  states, page-width system, and responsive baseline. Final cross-page and
  device QA remains in Section 3.5.
- [x] Codify the approved FIND-014 hierarchy as the shared editorial type
  system for light study pages: one page title, one deck, one body scale, quiet
  section headings, and a modestly larger home-introduction heading. Chart
  internals remain independently scaled.
- [x] Build the complete report entry and five standalone feature-story
  surfaces.
  - [x] Build chapters one through three with validated VIS-001 through VIS-005.
  - [x] Preserve chapters one through three as standalone feature-story routes
    after simplifying the home into an introduction and section doorways.
  - [x] Build chapter four from the four approved reasoning findings.
  - [x] Build chapter five after its three supporting findings are complete.
- [x] Build the findings index and its eight first-class story destinations.
  - [x] Add the original five feature stories and promote the three distinct
    findings into the same full-width story treatment.
  - [x] Remove the thirteen story-backed findings from the lower public list
    and redirect their old routes to the top of the relevant story.
  - [x] Build FIND-014, “What did AI assume about human nature?”, as the
    representative individual-page prototype with its own visual evidence,
    linked Atlas doors, reader questions, and frozen Neal.fun context.
  - [x] Review and lock the FIND-014 prototype before applying the individual
    finding-page system to the other routes or completing the remaining five
    (`7a7dd32`).
  - [x] Review and approve the rebuilt FIND-007 rationale finding.
  - [x] Build and activate FIND-016 as a distinct consensus finding.
  - [x] Build and activate FIND-008 without duplicating the Frontier Four
    profiles or Methods.
  - [x] Promote FIND-008 to the first story treatment on the Findings index,
    using a distinct Wallet image and color while preserving its stable route.
  - [x] Promote FIND-007, FIND-016, and FIND-008 beside the five existing
    feature stories as three more first-class stories while keeping their
    stable routes.
  - [x] Replace every story-ending CTA with a clear progression:
    `Next: [story title]`, plus a quieter
    `See all stories` escape link either below it or parenthetically. Settle
    that secondary treatment in one visual proof before applying it to all
    eight pages.
- [x] Build the Frontier Four overview skeleton at `/study/models` and connect
  it to the report navigation.
- [x] Complete the dedicated Frontier Four analysis and replace the overview's
  analysis-status copy with the approved public interpretation.
- [x] Build the four individual model profiles from the validated profile
  summaries.
  - [x] Build, review, refine, and approve Claude Opus 5 as the representative
    profile proof and reusable template (`86a32aa`).
  - [x] Build, review, refine, and approve GPT-5.6 Sol from the validated
    summaries and matched reasoning evidence.
  - [x] Review and approve the locally built Gemini 3.1 Pro Preview profile,
    including its option-order comparison.
  - [x] Review and approve the locally built Grok 4.6 profile, including its
    opposite human forecasts and two lone Frontier Four dissents.
- [x] Build the Scenario Atlas image/title index.
- [x] Integrate the twenty locked scenario pages without regenerating them.
- [x] Integrate the first useful frozen Neal context inside the FIND-014
  prototype without creating a separate Neal page.
- [x] Restore that FIND-014 Neal.fun comparison inside the canonical second
  feature story now that the standalone finding route redirects there.
- [x] Review additional frozen Neal context for FIND-016 and the fourth story,
  then deliberately omit it because it did not add enough beyond story two.
  Do not create a Neal page, Neal section index, or individual Neal scenario
  pages.
- [x] Build the four-part Methods overview shell.
- [x] Build the complete Methods and evidence surface.
- [x] Add curated downloadable aggregate tables where they improve trust.
- [ ] Connect all finding, scenario, methods, and next-story links.
- [x] Add page titles, descriptions, canonical URLs, Open Graph metadata, and
  social images.

### 3.3 Public narrative

- [x] Preserve the finalized introduction verbatim from
  `report/two-studies-preface/index.html` as the canonical `/study` opening.
- [x] Use the finalized introduction and section doorways instead of adding a
  separate executive-summary block to the homepage.
- [x] Write the five feature stories around approved evidence and visuals.
  - [x] Build chapter one, “How can twelve AIs be certain and still
    disagree?”, with the model-by-dilemma division chart and linked examples.
  - [x] Build chapter two, “The humans the models imagined,” with the broad
    four-direction comparison and seven linked dilemma divergences.
  - [x] Build chapter three, “Model passport did not predict morality,” with
    the twenty U.S.–Chinese majority matches, group-concentration sensitivity,
    closest-pair counterexample, and Frontier Four door.
  - [x] Build chapter four from the added-reasoning evidence family.
  - [x] Build chapter five from the option-order and fresh-rerun evidence.
- [x] Replace the sixteen-item public index with five stories and only the
  findings that stand apart from them.
- [x] Write and approve the Frontier Four overview and Claude Opus 5 profile.
- [x] Write and approve the GPT-5.6 Sol profile from the validated analysis and
  approved Claude template.
- [x] Review and approve the locally written Gemini 3.1 Pro Preview and Grok
  4.6 profiles.
- [x] Add concise frozen Neal context to the FIND-014 prototype.
- [x] Review further frozen Neal context and keep only the story-two comparison
  that adds a distinct human baseline; no separate Neal sections are required.
- [ ] Finish the remaining transitions from stories and scenarios into Methods;
  the shared `Next` plus `See all stories` story sequence is complete.
- [x] Deepen FIND-007 and FIND-016 and selectively add useful explanatory or
  editorial prose to the original five stories. Every addition introduces
  interpretation or clearer context rather than padding pages to equal lengths.
- [x] Build and review a homepage extension that asks where human morality
  comes from and uses the moral-personality story as its doorway. Explore
  innate moral instincts, education and culture, historic religious rules and
  traditions (including the Golden Rule, the Ten Commandments, and Jewish,
  Christian, and Muslim moral teaching), and the role of lived experience.
  Then ask what changes when an AI has rules and instruction but no human lived
  experience. Treat this as an open editorial question, source it carefully,
  and do not imply that one tradition supplies a universal morality or that
  consciousness has been settled.
- [x] Build and review a passage near the bottom of the homepage explaining
  why these questions matter now. AI is moving beyond copy-and-paste chat into
  systems that can act in files, codebases, databases, accounts, and business
  workflows. Use a few sourced, concrete examples—such as deleting files or
  data, publishing or sending something unintended, changing production
  systems, or making consequential recommendations—to show how a model's
  priorities can become real behavior. Focus on growing agency and consequence,
  not sensational failure stories; do not imply that rare incidents are normal
  or that catastrophe is inevitable. The section should end by making the
  editorial case for investigating AI judgment before these systems have still
  more authority.
- [x] Keep routine methodology in source affordances or the methods surface,
  not in the opening narrative.
- [x] Apply the public voice, number style, punctuation, and anti-repetition
  standards across the eight stories; retain a final whole-site proof in
  Section 3.5.

### 3.4 Methods and evidence

- [x] Build the reader-facing single-page Methods accordion.
- [x] Explain the twelve fixed model/provider conditions in reader language.
- [x] Explain direct choices, AI-predicted human choices, added reasoning, and
  stated rationales as separate evidence layers.
- [x] Document sample sizes, option-order balancing, retries, validity, and
  fresh-control comparisons.
- [x] Document provider-reported token, latency, and cost limitations.
- [x] Explain the Scenario Atlas and rationale quotation-selection rules.
- [x] Explain the Neal.fun 2022 and 2026 archive provenance, changing
  denominators, and fixed-order attrition.
- [x] Curate the downloadable aggregate datasets and their data dictionary.
- [x] Link important public claims to readable provenance without exposing
  secrets, machine-only identifiers, or raw internal paths.

### 3.5 Final validation and publication

- [ ] Recalculate every headline number from frozen sources.
- [ ] Verify every chart series, label, denominator, ordering, and static
  fallback.
- [ ] Verify that original-panel, forecast, reasoning, rationale, operational,
  authentic-player, and Neal evidence cannot be confused.
- [ ] Check every internal and external link.
- [ ] Test desktop, phone, and tablet reading paths.
- [ ] Test keyboard navigation, focus visibility, headings, alt text, color
  contrast, and reduced-motion behavior.
- [ ] Check page performance and image loading.
- [x] Check titles, descriptions, canonical URLs, Open Graph cards, and social
  share previews.
- [ ] Run repository checks, report validators, secret scans, and
  `git diff --check`.
- [ ] Complete a final claim-by-claim editorial and methodological review.
- [ ] Obtain explicit approval before publishing or deploying the microsite.

## 4. Proposed microsite structure

The canonical base is `trolleygame.com/study`. The first implementation uses
the approved route structure below inside the existing Trolley Game app.

```text
`/study` — Introduction and section doorways
├── Approved introduction
├── Findings doorway
├── Frontier Four doorway
└── The Dilemmas doorway

`/study/findings` — Eight first-class stories
├── Five synthesis-story routes
│   ├── `/study/stories/no-shared-moral-code`
│   ├── `/study/stories/humans-the-models-imagined`
│   ├── `/study/stories/model-passports`
│   ├── `/study/stories/reasoning-moved-edge-cases`
│   └── `/study/stories/model-name-was-not-enough`
└── Three distinct findings promoted into the same story treatment
    ├── `/study/findings/moral-personality` — lead story
    ├── `/study/findings/unanimous-moral-rules`
    └── `/study/findings/moral-rationales`

`/study/atlas` — The Dilemmas
├── Visual index of twenty dilemmas
└── Twenty finalized scenario pages

`/study/models` — Frontier Four
├── Four-model comparison and twenty-dilemma matrix
├── Shared explanation of what the profiles measure
└── Four model profiles
    ├── `/study/models/claude-opus-5`
    ├── `/study/models/gpt-5-6-sol`
    ├── `/study/models/gemini-3-1-pro-preview`
    └── `/study/models/grok-4-6`

`/study/methods` — Methods and evidence
├── Study design and model conditions
├── Choice, forecast, reasoning, and rationale definitions
├── Option-order and reproducibility treatment
├── Neal.fun archive provenance and limitations
├── Study limitations
└── Curated downloadable aggregate tables
```

This is the current implemented structure. The three distinct findings now
share the first-class story treatment on the index while retaining their
existing routes.

### Recommended information architecture

- The home page introduces the study and provides strong doorways into the
  findings, Frontier Four, and The Dilemmas; it does not contain full
  findings or chapters.
- The five synthesis chapters remain the canonical public destinations for the
  thirteen analytical findings they absorb.
- The findings index presents eight distinct stories in one reading sequence,
  led by moral personality.
- The Frontier Four overview is a prominent drill-down from the main report,
  not a replacement for the cross-model findings or a ranking of vendors.
- Each Frontier Four profile uses the same evidence order and links back to the
  exact dilemmas that make the model's pattern understandable.
- Absorbed finding routes redirect to the top of permanent story pages. Standalone
  findings retain stable, shareable routes and evidence-specific designs.
- Neal.fun appears only as bounded supporting context within relevant Trolley
  chapters. It does not receive a separate page or research lane.
- The public-facing Dilemmas section remains a visual index plus the twenty
  locked pages. Internal frozen artifacts may retain the Scenario Atlas name.
- Methods and downloads remain available without interrupting the public story.

### Traceability contract

```text
opening conclusion -> full finding -> evidence and limitation
finding            -> relevant Trolley scenarios -> rationale examples
finding            -> optional Neal thematic context
scenario           -> related findings -> methods or evidence
Frontier Four       -> model profile -> relevant scenarios and findings
visual             -> validated output -> source metadata
```

## 5. Decisions that remain

### Editorial and evidence decisions

- [ ] Approve the final one-sentence thesis.
- [ ] Approve the executive-summary claims.
- [x] Approve the final five-chapter reading order and evidence-navigation map.
- [ ] Approve the final hero visual.
- [x] Approve the dilemma-divergence inclusion rule and selected dilemmas.
- [x] Approve the placement of the one retained frozen Neal.fun comparison in
  story two and deliberately omit further Neal material.
- [x] Keep all sixteen findings in the analytical ledger while using the five
  stories as the public destinations for thirteen of them.
- [x] Approve the selected main-report rationale quotations.
- [x] Present the public Findings section as eight first-class stories rather
  than five stories plus three visually secondary findings.
- [x] Approve the eight-story index order with moral personality leading.
- [x] Review and approve the homepage morality passage, now folded into the
  main introduction rather than presented as a separate color block.
- [x] Review and approve the homepage “why now” passage and compact evidence
  block, now placed inside the main reading flow before the final section
  doorways.

### Information-architecture decisions

- [x] Use `/study` as an introduction and section-doorway page; preserve the
  five synthesis-story routes and present the three distinct finding routes in
  the same first-class story sequence.
- [x] Keep frozen Neal.fun context inline; do not create a consolidated Neal
  page.
- [x] Keep methods and evidence together at `/study/methods` for the first
  implementation.
- [x] Use the finalized introduction verbatim as the opening of `/study`.
- [x] Add `/study/models` and four planned `/study/models/[slug]` profiles for
  the Frontier Four; keep the remaining eight models in shared comparisons
  unless later evidence supports additional full profiles.

### Brand and publishing decisions

- [x] Use `trolleygame.com/study` as the canonical public home; use The
  Abundance Trap for interpretation and distribution rather than as the study's
  canonical host.
- [x] Use the light-editorial report and dark-Atlas system defined in
  `microsite-visual-brief.md`.
- [x] Use **The Trolley Game AI Study** as the microsite name and retain
  **Do AIs Share a Moral Code? We Prompted Them 70,720 Times to Find Out.**
  as the study-home headline and social title.
- [x] Use the existing Trolley Game repository and Vercel project at
  `trolleygame.com/study`.
- [ ] Approve social-preview copy and images.
- [ ] Approve the final publication build.

## 6. Recommended working sequence

### Current execution order

1. Review and approve the locally generated game and study social previews.
2. Run the final copy, link, numerical, responsive, accessibility, performance,
   and publication review.

### Gate A — Preserve and map the evidence

- [x] Freeze the Neal.fun archive and thematic context with no further research
  run planned.
- [x] Complete the selective Trolley forecast-divergence analysis.
- [x] Complete and validate the dedicated Frontier Four profile analysis.
- [x] Freeze the evidence-and-navigation matrix and final chart map.

### Gate B — Approve the microsite plan

- [x] Approve the five-chapter order and evidence-navigation map.
- [x] Approve the finalized homepage introduction and section-doorway
  structure; no separate executive-summary block is planned.
- [x] Approve the canonical public home and high-level visual direction.
- [x] Approve the supporting route structure, existing repository/Vercel
  project, and isolated microsite branch/worktree release lane.
- [x] Approve the shared shell, feature-story treatment, Frontier Four
  overview, and Claude profile proof.
- [x] Review and approve FIND-014 as the representative individual-finding
  proof.

### Gate C — Build and connect

- [x] Build the shared microsite shell and primary navigation baseline.
- [x] Finish integrating the complete Methods and evidence surface; the main
  report, eight-story Findings index, Dilemmas, retained Neal context, and
  Frontier Four pages are integrated.
- [ ] Connect every evidence and navigation path.

### Gate D — Write and polish

- [x] Complete the eight-story public narrative and homepage additions.
- [ ] Complete the visuals and accessible static fallbacks.
- [ ] Complete responsive, accessibility, performance, and sharing polish.

### Gate E — Validate and publish

- [ ] Complete numerical, source, chart, link, and narrative validation.
- [ ] Obtain explicit publication approval.
- [ ] Publish the approved microsite through the chosen route.

## 7. Explicitly not required

- [x] No additional broad model-discovery run.
- [x] No Neal.fun OpenRouter model study.
- [x] No Neal.fun Scenario Atlas or individual Neal scenario pages.
- [x] No pooled Trolley Game and Neal.fun percentages.
- [x] No quantitative rationale-principle claims without independent
  double-coding.
- [x] No authentic-player comparison until the Trolley Game sample clears its
  publication threshold.
- [x] No full profile pages for the remaining eight model conditions in the
  first implementation; they remain visible in shared charts and scenario
  tables.
- [x] No changes to the twenty locked Scenario Atlas pages without a new
  explicit request.

## 8. Working notes

Add dated decisions here only when they change this checklist's scope or close
an unresolved item. Keep numerical evidence, prose drafts, and design
experiments in their own authoritative artifacts.

- **August 25, 2026:** Created this checklist from the validated report plans,
  findings inventory, locked Scenario Atlas, rationale treatment, and frozen
  Neal.fun thematic scope.
- **August 25, 2026:** Approved `trolleygame.com/study` as the canonical home.
  Approved a light, colourful editorial report connected to—but visually
  distinct from—the locked dark Scenario Atlas. Recorded the direction in
  `microsite-visual-brief.md`.
- **August 25, 2026:** Approved the existing Trolley Game Next.js repository
  and Vercel project, the original four-route implementation, and an isolated
  `codex/` branch/worktree. The first proof contains the finalized introduction,
  one primary finding with a real chart, a findings-index sample, and a working
  Doctor Atlas link. No push, preview deployment, or production publication is
  authorized by this checkpoint.
- **August 25, 2026:** Closed the Neal.fun expansion lane. The preserved archive
  and frozen codebook may supply bounded supporting context, but no new Neal
  analysis, page, chart set, model run, or scenario atlas is planned.
- **August 25, 2026:** Added the Frontier Four as a canonical report section and
  model-profile layer. The local shell includes `/study/models` and navigation;
  four individual profile routes remain gated on a bounded, validated analysis
  of the existing frozen evidence. No new model calls are required or
  authorized by this decision.
- **August 25, 2026:** Integrated all twenty locked Scenario Atlas pages into
  canonical `/study/atlas/[slug]` routes and built the complete image/title
  index. The two homepage charts link to every approved scenario route, and
  all twenty routes were verified locally without regenerating or rewriting
  the approved scenario bodies. No push, deployment, or publication is
  authorized by this checkpoint.
- **August 25, 2026:** Completed Checkpoint 5A. Froze and independently
  validated the seven-dilemma forecast-divergence rule, four Frontier Four
  profiles, sixteen-finding evidence-and-navigation matrix, and twelve visual
  contracts in `analysis/checkpoint-5a-evidence-navigation-map.md` and
  `analysis/generated/report-evidence-map-v1/`. No model calls, spend, changes
  to the locked Atlas pages, push, or deployment occurred.
- **August 25, 2026:** Completed the representative Checkpoint 5A build. Replaced
  the Frontier Four skeleton with the validated four-by-twenty comparison,
  added VIS-003 to the report home, built the complete Claude Opus 5 profile,
  connected the new evidence to Atlas, findings, and methods routes, and passed
  desktop, 390-pixel phone, WCAG A/AA, link, overflow, project, and independent
  evidence validation. The other three profiles remain gated on review. No
  push, deployment, publication, model calls, or changes to the locked Atlas
  page bodies occurred.
- **August 25, 2026:** Built report chapters two and three locally from the
  frozen Checkpoint 5 evidence. Added VIS-002, VIS-004, and VIS-005; folded the
  approved VIS-003 and Frontier Four door into their final narrative sequence;
  and connected FIND-002, FIND-014, FIND-015, and FIND-009 to the new report
  anchors. No model calls, spend, locked-Atlas changes, push, deployment, or
  publication occurred.
- **August 27, 2026:** Reconciled the checklist with the current local
  microsite. The home, findings index, three feature stories, Dilemmas index and
  twenty locked pages, Frontier Four overview, and shared design system are in
  place. Eleven findings have evidence-backed routes; FIND-014 is the
  representative individual-page proof under review, ten existing findings
  still require that approved treatment, and five findings remain inactive.
  Claude Opus 5 is reviewed and approved as the reusable Frontier profile
  template in local commit `86a32aa`; GPT-5.6 Sol, Gemini 3.1 Pro Preview, and
  Grok 4.6 remain. The Methods page is still only a four-part overview, and
  chapters four and five remain unbuilt. The broad analysis and dedicated
  Frontier Four profile analysis are complete; remaining analysis is bounded
  to publication-number verification, rationale selection, and final
  claim/chart validation. No push, deployment, publication, model calls, or
  changes to the twenty locked dilemma pages occurred.
- **August 27, 2026:** Created `microsite-content-production-map.md` as the
  dependency-led control for the remaining twenty substantive pages. It
  separates the ten existing finding shells from five inactive findings,
  sequences the seven findings that unlock chapters four and five, and puts
  the three remaining model profiles first because Claude already establishes
  their shared evidence grammar. The complete Methods drill-down follows the
  content waves so it documents the final public evidence surfaces.
- **August 27, 2026:** Built the GPT-5.6 Sol profile from the validated
  Frontier Four sources and the approved Claude profile system. The page
  distinguishes its nineteen full-panel majority matches, sole break on The
  Promotion, five opposite human forecasts, complete twenty-majority fresh
  reproduction, closest cross-region match, and the study's only added-
  reasoning majority reversal. It was connected from `/study/models` for
  editorial review and subsequently approved.
- **August 27, 2026:** Lance approved the GPT-5.6 Sol profile. Built Gemini 3.1
  Pro Preview and Grok 4.6 from the validated Frontier Four sources, added a
  dedicated option-order comparison for Gemini, and connected both complete
  profile cards from `/study/models`. Lance reviewed and approved both pages
  after focused copy and presentation refinements. No model calls, spend,
  locked-Dilemmas changes, push, deployment, or publication occurred.
- **August 27, 2026:** Built the four linked reasoning findings as one public
  evidence family: all forty matched choice shifts, convergence versus
  divergence, the sole majority reversal, and the cost and provider-reported
  token record. Activated FIND-011, added frozen-source adapters and validation
  tests, and recomposed the dense forty-cell chart for mobile.
  No model calls, spend, locked-Dilemmas changes, push, deployment, or
  publication occurred.
- **August 27, 2026:** Built the fourth feature story, “What did more reasoning
  actually change?”, from FIND-003, FIND-004, FIND-011, and FIND-005. The story
  introduces the twenty-nine unchanged comparisons before the four large
  shifts, preserves the sole majority reversal as an exception, and closes on
  the nearly unchanged model-to-model gap and added cost. It is connected from
  the third feature story and Findings index and is ready for editorial review.
- **August 27, 2026:** Built the three configuration findings and fifth feature
  story from the frozen option-order and fresh-control evidence. FIND-006 now
  separates the two tests and preserves their denominators; FIND-012 shows the
  three exact Llama position reversals and their first-versus-second-position
  pattern; FIND-013 preserves all forty fresh comparisons and expands The
  Layoff as the sole majority break. “Why the same model didn't always give the
  same answer” is connected as the fifth Findings card and ends with the test
  details needed for reproducibility. No model calls, spend, locked-Dilemmas
  changes, push, deployment, or publication occurred.
- **August 28, 2026:** Completed the full editorial and visual refinement pass
  on the fifth feature story. Tightened its setup and chart language, clarified
  the 50/50 position-following reversals and 0%-to-99% rerun, removed the
  repetitive closing section, and normalized its major vertical gaps. All five
  feature stories and all four Frontier Four profiles are now built and reviewed
  locally. Remaining public content is two required standalone findings, one
  provisional finding decision, and the complete Methods and evidence surface;
  metadata, final validation, and publication approval follow.
  The latest fifth-story changes remain uncommitted pending Lance's final visual
  spot-check. No push, deployment, publication, model calls, or locked-Dilemmas
  changes occurred.
- **August 28, 2026:** Audited the live Neal.fun integration after collapsing
  thirteen analytical findings into five feature stories. The designed
  personal-cost comparison still exists in the FIND-014 component, but its
  route now redirects before that component renders, leaving no Neal.fun
  material on a reachable public page. Recorded four bounded corrections: move
  the existing comparison into story two; use the “When five stops beating
  one” and optional “Who deserves to be saved” themes in FIND-016; test “When
  harm becomes distant” against story four without treating it as forecast
  validation; and document the archive fully in Methods. This does not reopen
  Neal.fun research or authorize a standalone Neal page, model run, combined
  dataset, or new scenario pages.
- **August 28, 2026:** Added a five-story evidence-loss audit before the
  remaining standalone-page and Methods work. Each canonical story must be
  checked against its absorbed findings, the earlier “What We Found” charts,
  preserved finding-page visuals, the evidence map, rationale examples, and
  frozen Neal.fun context. This is a recovery check, not permission to make the
  stories longer by default: candidates must be recorded as migrate, already
  represented, or deliberately omit, and only distinct or materially stronger
  evidence should return to a story.
- **August 28, 2026:** Lance approved the five-story retention map as written.
  Implemented its six targeted restorations: story two gained the cross-model
  forecast-similarity result, three unanimous social forecasts, and the
  verified November 2022 Neal.fun personal-cost comparison; story three gained
  the full pair-distance spectrum and a plain-language qualification of its
  twenty full-group matches; story five regained the fresh-rerun causal
  qualification. Stories one and four remain unchanged, and “When harm becomes
  distant” is deliberately omitted from story four. Focused evidence tests,
  TypeScript, lint, and desktop/mobile browser checks passed with no horizontal
  overflow. No model calls, new Neal.fun research, locked-Dilemmas changes,
  push, deployment, or publication occurred.
- **August 28, 2026:** Added an editorial and information-architecture decision
  to consider promoting the three remaining findings into an eight-story
  reading path. If approved, all eight stories will use a sequential `Next`
  CTA with a secondary `See all stories` route. Also queued a sourced homepage
  exploration of innate morality, learned cultural and religious rules, lived
  experience, and what a rules-based AI may lack. These are checklist items
  only; no story routes, CTAs, homepage copy, or public structure changed.
- **August 28, 2026:** Added a second homepage task for later editorial work:
  explain why AI judgment deserves scrutiny as systems move from producing text
  to acting in files, databases, code, accounts, and workflows. Candidate
  examples include unintended deletion, publishing, messaging, production
  changes, and consequential recommendations. The eventual copy must use
  verified examples, emphasize expanding agency rather than fear, and remain
  separate from the existing “where does morality come from?” passage. No
  homepage copy or public route changed.
- **August 28, 2026:** Promoted FIND-008 moral personality to the first story
  treatment on the Findings index while keeping its stable `/study/findings/`
  route. Added the requested light-blue homepage section on where human morals
  come from and a dark closing section on why AI judgment matters as systems
  gain the ability to act. The closing section uses three linked examples: the
  reported PocketOS database deletion, OpenAI's Hugging Face incident report,
  and Chaz Schlarp's Claude-assisted peripheral reverse-engineering test.
- **August 28, 2026:** Reworked the two homepage additions after the first
  visual review. The human-morality discussion now opens the existing moral-
  compass section, the three recent AI examples now support the existing
  why-now argument inside the prose column, and `Explore AI morality from every
  angle` again closes the page.
- **August 28, 2026:** Approved and implemented the eight-story Findings
  presentation. Moral personality leads, the original five synthesis stories
  retain their routes, and FIND-016 and FIND-007 now receive the same
  first-class card treatment. Completed focused editorial, transition,
  hierarchy, spacing, dilemma-preview, and anti-AI-pattern passes across all
  eight stories. Further Neal.fun additions were deliberately omitted after
  review; the verified story-two comparison is the only retained public use.
  Local commit `fd94b23` closes the final two story passes. Methods remains the
  next substantive build, followed by sharing and metadata, final validation,
  and publication approval. No push or deployment occurred.
- **August 28, 2026:** Added the shared eight-story progression footer. Every
  story now points to the next title in Findings-index order and includes a
  quieter `See all stories` link. The final story loops to moral personality so
  every route has the same treatment. The first oversized treatment was
  rejected during visual review; the accepted revision uses a small `Next
  story` label, restrained title scale, a simple top rule, and a secondary
  index link.
- **August 29, 2026:** Completed the local metadata system across the combined
  Trolley Game and AI Study. The public name is **The Trolley Game AI Study**;
  every major public route now has a specific title, description,
  `trolleygame.com` canonical URL, Open Graph metadata, Twitter metadata, and a
  generated 1200×630 social card. The dark game and light editorial study use
  related but distinct card treatments. Account, results, sign-in, gameplay,
  circle, pair, and private invitation routes are explicitly excluded from
  search. Representative cards were rendered and inspected locally, all major
  public routes were checked for canonical and Open Graph coverage, and the
  production build completed. Social-card approval and final publication
  validation remain open. No push or deployment occurred.
