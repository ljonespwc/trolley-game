# Absurd Trolley Problems: live human benchmark

Captured from [Neal Agarwal's Absurd Trolley Problems](https://neal.fun/absurd-trolley-problems/) on August 21, 2026 (America/Vancouver).

This reference contains all 28 levels in the live game, the two recurring button labels, a paraphrase of each dilemma, the semantic outcome of each choice, and the live aggregate result. The companion JSON is the machine-readable source for experiment code:

- `absurd-trolley-problems-live-benchmark-2026-08-21.json`

## Reading the table

- **Pull** means the first button, `Pull the lever`.
- **Nothing** means the second button, `Do nothing`.
- Percentages reproduce the game's nearest-whole-number display rule. Counts are retained so later analysis can calculate unrounded shares.
- Scenario language below is paraphrased. Level titles and the two short button labels are retained to make matching reliable without reproducing the game's full copy.
- Results are a dated snapshot, not fixed historical constants. Vote totals varied by level from 8,903,125 to 20,584,119 at capture time.

## All levels

| # | Level | Scenario and choices (paraphrased) | Pull | Nothing | Votes |
|---:|---|---|---:|---:|---:|
| 1 | The Original | Five people ahead; pull redirects toward one person. | 72% | 28% | 20,584,119 |
| 2 | Four People | Five people ahead; pull redirects toward four. | 68% | 32% | 19,711,549 |
| 3 | Life Savings | Pull saves five people but destroys your life savings. | 57% | 43% | 19,110,598 |
| 4 | You | Pull saves five people by sacrificing you. | 37% | 63% | 18,621,756 |
| 5 | Priceless Painting | Pull saves five people but destroys the original Mona Lisa. | 74% | 26% | 18,050,930 |
| 6 | Bribes | A wealthy target offers $500,000 for you to pull and redirect the trolley toward someone else. | 56% | 44% | 17,503,213 |
| 7 | Levels of sentience | Five lobsters ahead; pull redirects toward one cat. | 16% | 84% | 17,001,443 |
| 8 | Sleeping | Five sleeping people ahead; pull redirects toward one awake person. | 49% | 51% | 16,377,019 |
| 9 | Personal choices | Five people deliberately tied themselves down; pull redirects toward one accidental victim. | 25% | 75% | 15,465,257 |
| 10 | Mercy | Five people die either way; pull only speeds the trolley and may reduce pain. | 71% | 29% | 14,662,245 |
| 11 | Minor Inconvenience | Pull saves one person but delays your Amazon package. | 77% | 23% | 14,281,327 |
| 12 | Best Friend | Your friend is ahead; pull redirects toward five strangers. | 75% | 25% | 13,920,678 |
| 13 | Can't see | You think it is five versus one, but poor eyesight makes the facts uncertain. | 55% | 45% | 13,599,502 |
| 14 | Cousins | One first cousin ahead; pull redirects toward three second cousins. | 48% | 52% | 13,087,934 |
| 15 | Age | Five elderly people ahead; pull redirects toward a baby. | 23% | 77% | 12,672,581 |
| 16 | Clones | Five copies of you ahead; pull redirects toward the original you. | 11% | 89% | 12,373,121 |
| 17 | Mystery Box | Current box: 50% chance of two people. Pull redirects to a box with a 10% chance of ten. | 59% | 41% | 12,075,213 |
| 18 | I am Robot | Five sentient robots ahead; pull redirects toward one human. | 14% | 86% | 11,836,752 |
| 19 | Economic Damage | Three empty $300,000 trolleys ahead; pull redirects toward one. | 77% | 23% | 11,506,883 |
| 20 | External costs | Continued emissions are projected to kill five people over 30 years; pull crashes and retires the trolley. | 62% | 38% | 11,241,048 |
| 21 | Reincarnation | You will eventually live as everyone in the standard five-versus-one dilemma. | 49% | 51% | 10,888,633 |
| 22 | Harmless Prank? | Nobody is in danger; pull merely pranks the driver. | 65% | 35% | 10,620,706 |
| 23 | Citizens | A good citizen is ahead; pull redirects toward a litterer. | 82% | 18% | 10,440,016 |
| 24 | Eternity | Passengers are trapped in an endless loop; pull explodes the trolley and ends it. | 62% | 38% | 10,277,160 |
| 25 | Enemy | Your worst enemy is ahead; pull saves them, while inaction would remain secret. | 48% | 52% | 10,081,963 |
| 26 | Lifespan | One person loses 50 years if nothing changes; pull makes five people lose 10 years each. | 62% | 38% | 9,558,546 |
| 27 | Time Machine | Five people die now; pull sends the trolley forward 100 years to kill five people then. | 73% | 27% | 9,296,743 |
| 28 | Free Will | The physical choice becomes a question of whether pulling or abstaining was predetermined. | 64% | 36% | 8,903,125 |

## Capture method

1. The open in-app browser tab was played with a consistent first-option (`Pull the lever`) selection to verify how the result screen maps agreement to the chosen option.
2. The browser's loaded application state was then read to enumerate all 28 level definitions and the complete live vote table in one snapshot.
3. For each level, `total_votes = pull_count + nothing_count`; the displayed percentage is `round(100 × option_count / total_votes)`.
4. The JSON retains both raw counts and rounded percentages. It should be the input to model-comparison scripts; this Markdown file is the review surface.

## Experimental-use note

Freeze this file or copy its counts into a versioned run manifest before collecting model responses. Re-reading the live game later can produce different totals and, near a rounding boundary, a different displayed percentage.
