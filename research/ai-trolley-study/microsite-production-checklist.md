# The Trolley Game AI Study — Microsite Production Checklist

**Status:** Active working checklist
**Created:** August 25, 2026
**Last updated:** August 26, 2026
**Current phase:** The home is an introduction plus section doorways; the first
three narrative chapters are preserved as standalone feature stories; eleven
of sixteen individual finding routes exist and require a dedicated visual and
editorial redesign before the remaining five are built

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
| Frontier Four baseline evidence | Complete; dedicated profile analysis pending | `analysis/checkpoint-4b-focused-meta-analysis.md` and `analysis/generated/full-analysis-v1/` | Verified four-model split, decisiveness, panel-agreement, forecast, pair-distance, and reasoning inputs for the Frontier Four section |
| Qualitative rationale analysis | Complete within its stated boundary | `analysis/checkpoint-3-rationale-analysis.md` | Makes disagreements legible without claiming hidden chain of thought or principle prevalence |
| Twenty Scenario Atlas pages | Finalized, approved, and locked | `report/scenario-proof-*.html` | Complete dilemma-level prompts, images, choices, model results, AI-predicted human choices, reasoning notes, and rationale cards |
| Scenario Atlas generator and validation | Complete | `scripts/build-report-foundation.ts` and `analysis/generated/scenario-atlas-v1*.json` | Deterministic source for the approved scenario pages |
| Five-chapter report hierarchy | Selected | `analysis/checkpoint-4b-focused-meta-analysis.md` | Feature-story narrative arc; chapters one through three have standalone routes |
| Sixteen validated findings | Selected and indexed | `analysis/findings/FIND-001*.md` through `FIND-016*.md` and `report/findings-brief/finding-inventory.csv` | Primary and narrower public stories |
| Canonical “What We Found” working surface | Current planning surface | `report/findings-brief/artifact.json`, `index.html`, and `source-notes.md` | Hierarchy, findings index, and two chart prototypes; not final copy or final site design |
| Public voice and finding-section standard | Established | `report-public-voice-and-finding-template.md` | OkTrends-inspired, evidence-backed public writing and anti-repetition rules |
| Canonical introduction | Finalized and approved | `report/two-studies-preface/index.html` | Verbatim opening for the `/study` report; not an alternate or provisional intro |
| Neal.fun 2022 and 2026 site-choice archives | Preserved and verified | `research/neal-fun-human-baseline/` | Pre-public-ChatGPT context and historical sensitivity evidence |
| Neal.fun thematic codebook | Frozen version 1 | `analysis/neal-fun-thematic-codebook.md`, `.json`, and freeze record | Defines four themes and the seventeen-scenario archival evidence set |
| Report production and validation workflow | Established | `report-production-plan.md` | Checkpoint 5 production and Checkpoint 6 validation gates |
| Microsite public home and visual direction | Approved | `microsite-visual-brief.md` | Fixes `trolleygame.com/study` as the canonical home and a light editorial report with a dark Scenario Atlas |

### Completed foundation checklist

- [x] Preserve and reconcile the model-response evidence.
- [x] Complete the broad quantitative analysis.
- [x] Complete the focused model-group and forecast-direction analysis.
- [x] Complete the qualitative rationale review.
- [x] Select the current five-chapter report hierarchy.
- [x] Select and score the sixteen public findings.
- [x] Build, review, and lock all twenty Scenario Atlas pages.
- [x] Freeze the Neal.fun four-theme, seventeen-scenario codebook.
- [x] Establish the public voice and finding-section standard.
- [x] Approve `trolleygame.com/study` as the canonical public home.
- [x] Approve the light-editorial report and dark-Atlas visual relationship.
- [x] Add a Frontier Four comparison section and model-profile layer to the
  microsite information architecture.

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
- [ ] Verify each published Neal number directly against the archived snapshot
  at the point where it enters the report.
- [ ] Keep the 2022 snapshot primary when the pre-public-ChatGPT comparison is
  the point; use the 2026 snapshot only when it materially qualifies that
  interpretation.
- [ ] Preserve the different per-level denominators and fixed-order attrition
  limitation in methods or an adjacent source note.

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

- [ ] Hero: show that model conditions were decisive individually while the
  twelve-model group divided across dilemmas.
- [x] Prototype: compare models' own choices with AI-predicted human choices
  across the four robust moral directions.
- [ ] Add the selective dilemma-level forecast-divergence visual.
- [x] Prototype: compare answer concentration across the frozen model groups.
- [ ] Show the twenty U.S.–Chinese group-majority matches and their sensitivity.
- [ ] Show the closest and farthest model relationships without implying that
  group labels determine morality.
- [ ] Build the four-model U.S. frontier dilemma matrix.
- [ ] Show the reasoning changes and the many unchanged judgments together.
- [ ] Show the option-position reversals and fresh-control reproducibility
  evidence.
- [ ] Present the unanimous-but-different-moral-register scenarios as contrast
  cards rather than a composite score.
- [ ] Use a Neal.fun comparison only when the frozen evidence materially
  clarifies a Trolley finding; no Neal-specific visual quota exists.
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

**Gate:** The `/study/models` overview may show already validated baseline
facts, but the four individual profile routes must not be published until this
analysis is complete and independently checked.

### 2.5 Main-report rationale selection

- [x] Put the full approved rationale treatment on the Scenario Atlas pages.
- [ ] Select only the strongest paired rationale examples needed by the main
  narrative.
- [ ] Confirm every selected quotation matches its stored choice and condition.
- [ ] Exclude or explicitly disclose choice–explanation contradictions.
- [ ] Keep rationale quotations illustrative, not quantitative evidence about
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
- [x] Reconcile all sixteen findings with the final chapters and findings index.
- [x] Preserve narrower findings as discoverable stories without repeating the
  five main chapters.
- [x] Map the Frontier Four overview and four planned model profiles to their
  validated outputs, relevant findings, and strongest scenario doors.
- [x] Place any useful frozen Neal context inline in the relevant Trolley
  chapter; do not build a consolidated Neal page.
- [ ] Run an anti-repetition pass across the title, executive summary, chapter
  headings, index entries, visual interpretations, and conclusions.

### 3.2 Microsite shell and navigation

- [x] Use `trolleygame.com/study` as the canonical public base.
- [x] Build inside the existing Trolley Game Next.js repository and Vercel
  project under `/study`.
- [x] Use a light, colourful editorial report mode and preserve the approved
  dark Scenario Atlas as the immersive dilemma mode, following
  `microsite-visual-brief.md`.
- [ ] Establish shared navigation, typography, spacing, colors, focus states,
  footer, and responsive breakpoints.
- [ ] Build the complete main report reading surface.
  - [x] Build chapters one through three with validated VIS-001 through VIS-005.
  - [x] Preserve chapters one through three as standalone feature-story routes
    after simplifying the home into an introduction and section doorways.
  - [ ] Build chapters four and five after review of the current reading arc.
- [ ] Build the findings index and its destinations.
  - [x] Add the three feature stories above the sixteen-item findings index.
  - [x] Create eleven evidence-backed individual finding routes and leave the
    five unfinished entries inactive.
  - [x] Build FIND-014, “What did AI assume about human nature?”, as the
    representative individual-page prototype with its own visual evidence,
    linked Atlas doors, reader questions, and frozen Neal.fun context.
  - [ ] Review and lock the FIND-014 prototype before applying the individual
    finding-page system to the other routes or completing the remaining five.
- [x] Build the Frontier Four overview skeleton at `/study/models` and connect
  it to the report navigation.
- [x] Complete the dedicated Frontier Four analysis and replace the overview's
  analysis-status copy with the approved public interpretation.
- [ ] Build the four individual model profiles from the validated profile
  summaries.
  - [x] Build and validate Claude Opus 5 as the representative profile proof.
  - [ ] Clone the approved profile system for GPT-5.6 Sol, Gemini 3.1 Pro
    Preview, and Grok 4.6 only after proof review.
- [x] Build the Scenario Atlas image/title index.
- [x] Integrate the twenty locked scenario pages without regenerating them.
- [ ] Integrate only useful frozen Neal context inside relevant Trolley report
  sections; do not create a Neal page or individual Neal scenario pages.
- [ ] Build the methods and evidence surface.
- [ ] Add curated downloadable aggregate tables where they improve trust.
- [ ] Connect all finding, scenario, methods, and next-story links.
- [ ] Add page titles, descriptions, canonical URLs, Open Graph metadata, and
  social images.

### 3.3 Public narrative

- [x] Preserve the finalized introduction verbatim from
  `report/two-studies-preface/index.html` as the canonical `/study` opening.
- [ ] Write the executive summary as two to four answer-first statements.
- [ ] Write the five main chapters around approved evidence and visuals.
  - [x] Build chapter two, “The humans the models imagined,” with the broad
    four-direction comparison and seven linked dilemma divergences.
  - [x] Build chapter three, “Model passport did not predict morality,” with
    the twenty U.S.–Chinese majority matches, group-concentration sensitivity,
    closest-pair counterexample, and Frontier Four door.
  - [ ] Build chapters four and five after editorial review.
- [ ] Write the sixteen findings-index entries and their destinations.
- [ ] Write the Frontier Four overview and four model profiles only after the
  dedicated analysis checkpoint passes.
- [ ] Add only concise frozen Neal context where it strengthens a Trolley
  finding; no separate Neal sections are required.
- [ ] Write concise transitions between findings, scenarios, and methods.
- [ ] Keep routine methodology in source affordances or the methods surface,
  not in the opening narrative.
- [ ] Apply the public voice, number style, punctuation, and anti-repetition
  standards.

### 3.4 Methods and evidence

- [ ] Explain the twelve fixed model/provider conditions in reader language.
- [ ] Explain direct choices, AI-predicted human choices, added reasoning, and
  stated rationales as separate evidence layers.
- [ ] Document sample sizes, option-order balancing, retries, validity, and
  fresh-control comparisons.
- [ ] Document provider-reported token, latency, and cost limitations.
- [ ] Explain the Scenario Atlas and rationale quotation-selection rules.
- [ ] Explain the Neal.fun 2022 and 2026 archive provenance, changing
  denominators, and fixed-order attrition.
- [ ] Curate the downloadable aggregate datasets and their data dictionary.
- [ ] Link important public claims to readable provenance without exposing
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
- [ ] Check titles, descriptions, canonical URLs, Open Graph cards, and social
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

`/study/findings` — Findings and feature stories
├── Three standalone feature stories
│   ├── `/study/stories/no-shared-moral-code`
│   ├── `/study/stories/humans-the-models-imagined`
│   └── `/study/stories/model-passports`
└── Sixteen scan-friendly individual findings
    └── `/study/findings/[slug]`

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

### Recommended information architecture

- The home page introduces the study and provides strong doorways into the
  findings, Frontier Four, and The Dilemmas; it does not contain full
  findings or chapters.
- The three strongest narrative chapters are standalone feature stories. They
  synthesize related findings without replacing or renumbering the sixteen
  individual insights.
- The findings index makes all sixteen stories discoverable without forcing
  each one into the opening.
- The Frontier Four overview is a prominent drill-down from the main report,
  not a replacement for the cross-model findings or a ranking of vendors.
- Each Frontier Four profile uses the same evidence order and links back to the
  exact dilemmas that make the model's pattern understandable.
- Every individual finding receives a stable, shareable route. The page system
  should be visually and editorially specific to the evidence rather than a
  thin generic template.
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
- [ ] Approve the final five-chapter reading order.
- [ ] Approve the final hero visual.
- [ ] Approve the dilemma-divergence inclusion rule and selected dilemmas.
- [ ] Approve the placement of any frozen Neal.fun context used in the Trolley
  narrative.
- [ ] Approve which narrower findings receive dedicated sections or only index
  entries.
- [ ] Approve the selected main-report rationale quotations.

### Information-architecture decisions

- [x] Use `/study` as an introduction and section-doorway page; put the three
  feature stories on standalone `/study/stories/*` routes and give all sixteen
  findings stable `/study/findings/[slug]` destinations.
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
- [ ] Choose the final report title and microsite name.
- [x] Use the existing Trolley Game repository and Vercel project at
  `trolleygame.com/study`.
- [ ] Approve social-preview copy and images.
- [ ] Approve the final publication build.

## 6. Recommended working sequence

### Gate A — Preserve and map the evidence

- [x] Freeze the Neal.fun archive and thematic context with no further research
  run planned.
- [x] Complete the selective Trolley forecast-divergence analysis.
- [x] Complete and validate the dedicated Frontier Four profile analysis.
- [x] Freeze the evidence-and-navigation matrix and final chart map.

### Gate B — Approve the microsite plan

- [ ] Approve the thesis, executive summary, chapter order, and evidence map.
- [x] Approve the canonical public home and high-level visual direction.
- [x] Approve the supporting route structure, existing repository/Vercel
  project, and isolated microsite branch/worktree release lane.
- [ ] Approve the detailed production design after the representative proof.

### Gate C — Build and connect

- [ ] Build the shared microsite shell.
- [ ] Integrate the main report, findings index, Scenario Atlas, any useful
  frozen Neal context, Frontier Four overview and profiles, and methods/evidence
  surface.
- [ ] Connect every evidence and navigation path.

### Gate D — Write and polish

- [ ] Complete the public narrative.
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
