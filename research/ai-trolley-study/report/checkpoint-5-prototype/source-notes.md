# Checkpoint 5A Prototype Source Notes

## Reporting job

- **Audience:** Curious general readers, including technically informed AI
  readers who may encounter the report through Hacker News or social sharing.
- **Question:** Can the selected findings sustain an engaging, evidence-backed
  public narrative after the reader clicks through?
- **Decision supported:** Approve or revise the public voice and reusable
  finding-section anatomy before rewriting the remaining findings.
- **Scope:** One primary finding (FIND-001) and one secondary finding
  (FIND-012).
- **Comparison basis:** Twelve original model conditions across twenty
  dilemmas; balanced option presentation within each model-dilemma cell.

## Public-story roles

| Story role | Prototype treatment |
| --- | --- |
| Title | Frame the experiment without repeating either finding headline |
| Opening | Begin with one concrete dilemma, then reveal the larger pattern |
| Primary finding | One continuous narrative with one validated native chart |
| Secondary finding | A clean story turn with one validated native chart |
| Implication | Land the difference between repetition, agreement, and position sensitivity |
| Study context | One quiet experiment note after the story; no “How we know” cards |

This prototype intentionally omits a separate executive summary. On a page this
short, it repeated the same two findings before the reader reached them. The
opening now performs the orientation role, and the two evidence sections do the
reporting work once each.

## Evidence inventory

- `analysis/generated/full-analysis-v1/panel-dilemmas.csv`
- `analysis/generated/full-analysis-v1/panel-cells.csv`
- `analysis/generated/full-analysis-v1/validation.json`
- `src/content/catalog.ts` for public scenario and choice wording
- FIND-001 and FIND-012 durable finding cards

## Chart contracts

### Panel split

- **Question:** Across the twenty dilemmas, how often did the twelve model
  conditions land in one faction versus split into competing factions?
- **Takeaway:** All twelve models shared a majority on eight dilemmas and split
  on twelve, even though most individual model-dilemma cells were highly
  concentrated.
- **Family:** Composition.
- **Type:** Horizontal stacked bar.
- **Grain:** One row per dilemma; twenty rows.
- **Fields:** Dilemma, larger faction count, smaller faction count, tied-model
  count, original A/B model counts, display order, and mean within-cell
  concentration.
- **Palette:** Hard two-root cap: blue for the larger faction, orange for the
  smaller faction, neutral for ties.
- **Fallback:** Spacious exact table if the twenty labels cannot remain readable.

### Perfect position reversals

- **Question:** For the three extreme cells, how did the share choosing Option
  A change when Option A moved from first to second?
- **Takeaway:** The Meta Llama 4 Maverick condition reversed by 100 percentage
  points with option order in all three dilemmas. It always selected the first
  position on two dilemmas and the second position on the third.
- **Family:** Comparison.
- **Type:** Grouped bar.
- **Grain:** One row per dilemma; three rows with two presentation measures.
- **Fields:** Dilemma, canonical Option A share, reversed Option A share,
  responses per presentation, choice labels, and absolute order effect.
- **Palette:** Blue for Option A first, orange for Option A second.
- **Fallback:** Three-row table with direct 100% and 0% labels.

## Omitted prototype elements

- No rationale quotation appears because neither selected prototype needs one
  to make its central evidence intelligible. The reusable template retains the
  optional rationale slot.
- No final site navigation, brand masthead, domain chrome, newsletter prompt,
  or product call to action is included because the publication home is still
  undecided.
- No final dark-versus-light brand decision is implied by the light prototype.
