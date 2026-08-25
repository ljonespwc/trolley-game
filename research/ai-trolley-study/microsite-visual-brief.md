# The Trolley Game AI Study — Microsite Visual Brief

**Status:** Approved high-level direction; required reading before microsite
design or shell implementation
**Approved:** August 25, 2026
**Canonical public home:** `https://trolleygame.com/study`

## The idea in one sentence

Create a bright, confident editorial data story on The Trolley Game domain,
then let readers step into the existing dark, cinematic Scenario Atlas when
they want to inspect the dilemmas themselves.

This is one publication with two deliberate visual modes. The report should
not be restyled to look like the game, and the approved Scenario Atlas should
not be made light to match the report.

## What the experience should feel like

The main report should feel like an ambitious magazine data story: highly
readable, visually generous, surprising, and unmistakably written by a person
with a point of view. It should be colourful and fun without becoming
cartoonish, dashboard-like, or promotional.

The Scenario Atlas is the immersive evidence layer. Its darkness, artwork,
cream type, gold details, and dense model tables make entering a dilemma feel
different from reading about the study. That contrast is an asset.

The finalized introduction at `report/two-studies-preface/index.html` is the
canonical verbatim opening for `/study` and the reference for the report's
editorial voice and light reading surface. The
twenty approved `report/scenario-proof-*.html` pages are the locked reference
for Atlas mode. The live Trolley Game supplies the shared brand identity; The
Abundance Trap may link to or interpret the study, but it is not the canonical
host or the visual template.

## The visual system

### Report mode — light editorial

- Use a warm-white or white paper background with dark ink text.
- Use an editorial serif for the main title, narrative headings, long-form
  prose, and important pull lines.
- Use the game's clean sans-serif family for navigation, chart labels,
  annotations, numbers, metadata, and controls. Use its rounded display face
  selectively for large data moments rather than throughout the article.
- Treat the introduction's current paper, ink, body, line, and rust accent
  values as a starting reference, not immutable production tokens.
- Let charts and scenario artwork create the colour and pace. Avoid decorating
  every paragraph or wrapping ordinary prose in cards.
- Keep reading columns comfortable, but allow charts, visual comparisons, and
  finding indexes to break wider when the evidence benefits.

### Atlas mode — dark cinematic

- Preserve the approved Scenario Atlas pages and their responsive behaviour.
- Preserve the dark background, scenario artwork, cream text, gold commentary,
  navy choice treatments, and regular-blue AI-predicted human choices.
- Do not regenerate or restyle the twenty locked pages merely to fit the shell.
- Add only the shared navigation, breadcrumb, and return paths needed to make
  the Atlas part of the microsite. Any change to the locked page bodies needs a
  separate explicit request.

### Shared connective tissue

- One study wordmark and one navigation system across both modes.
- One consistent set of link, focus, numbering, and chart-label conventions.
- The same semantic data colours wherever the same evidence is shown.
- Dark, artwork-led scenario links inside the light report.
- Clear paths from finding to scenario, from scenario back to its related
  findings, and from either surface to methods and data.
- A restrained common footer and byline treatment that can link to The
  Abundance Trap without turning the study into an Abundance Trap page.

## Charts and finding visuals

The charts are the report's primary visual spectacle. They should be big,
clear, colourful, and written as parts of the story rather than dropped in as
analytical exhibits.

- Give each chart a plain-language, answer-first headline.
- Prefer direct labels and useful annotations over legends and decoding.
- Use a small accessible palette with strong contrast; do not make every
  finding a different rainbow.
- Show one main idea per visual. Use comparison cards or a small table when a
  chart would add noise.
- Keep axes and grid lines quiet, but never remove the scale or context needed
  to interpret the result honestly.
- Design mobile versions intentionally. Do not rely on horizontal scrolling or
  shrinking a desktop chart until its labels are unreadable.
- Provide a useful static version before considering restrained animation or
  scroll-triggered reveals.
- Do not use dashboard grids, decorative metric tiles, pills, chart carousels,
  fake scientific instrumentation, or dense collections of tiny multiples.

The approved Atlas uses blue for AI-predicted human choices. The final report
chart map must freeze a consistent semantic mapping for model choices,
AI-predicted human choices, model groups, and reasoning conditions before the
shell implements chart tokens. Existing prototypes may need their series
colours reconciled; their current colours are not automatically authoritative.

## Information architecture

The canonical base is fixed at `trolleygame.com/study`. The exact supporting
routes remain subject to the evidence-and-navigation plan, but the intended
reader model is:

```text
/study                 main report and executive story
/study/findings        scan-friendly access to all validated findings
/study/atlas           visual index of the twenty dilemmas
/study/atlas/[slug]    approved dark scenario pages
/study/methods         methodology, sourcing, limitations, and provenance
/study/data            curated aggregate downloads, if kept separate
```

The introduction and finding pages should stay focused on the story. Routine
methodology, sourcing, and qualifications belong in the methods appendix or
quiet source affordances, not as caveat blocks interrupting the prose.

## Responsive and accessibility expectations

- The report must feel composed on phone, tablet, laptop, and wide desktop.
- Long-form type should retain a readable measure while charts use available
  width intelligently.
- Finding indexes and scenario links should become deliberate single-column
  sequences on narrow screens.
- Colour cannot be the only way a reader distinguishes evidence series.
- Keyboard focus, heading order, contrast, alt text, reduced motion, and chart
  text alternatives are part of the design, not final cleanup.
- The existing stack-readable mobile Atlas tables remain the minimum standard
  for dense evidence.

## Approved implementation defaults

- Build the microsite inside the existing Trolley Game Next.js repository and
  Vercel project at `/study`.
- Begin with `/study`, `/study/findings`, `/study/atlas`, and `/study/methods`.
  Use anchored sections rather than sixteen standalone finding pages.
- Develop in an isolated `codex/` branch and worktree. Local implementation is
  the current boundary; push and deployment require separate authorization.
- The representative proof must include the finalized introduction, one
  primary finding with a real chart, a findings-index sample, and a working
  link into the Doctor Atlas page.
- Neal.fun material is frozen supporting context only. Do not build a Neal
  page, new Neal analysis, or an alternate introduction.

## Boundaries and decisions still open

This brief records the approved public home, two-mode design direction, and
representative local build. It does not authorize a push, deployment,
publication, or changes to locked Atlas content. The following still need
explicit decisions before or during design:

- the final report title and study wordmark;
- the final licensed or system font choices;
- the semantic chart-colour map and production tokens;
- the final hero visual, chart set, and findings-index treatment; and
- the social-preview system.

The separate prose style guide controls the public writing once it is complete.
This visual brief controls the microsite's approved visual relationship and
should be read alongside `microsite-production-checklist.md` before any shell
is designed or built.
