# Trolley V1

## Product requirements document

**Status:** Build-ready product specification  
**Version:** 1.3 (revised launch dilemmas and choice-card hierarchy incorporated)  
**Date:** August 7, 2026  
**Product owner:** Lance Jones  
**Working title:** Trolley  
**Working tagline:** Can AI predict humanity?  
**Primary platform:** Responsive web, mobile and desktop browsers  
**Release shape:** Asynchronous, circle-first V1

---

## 0. How to use this document

This is the authoritative product contract for Trolley V1. It replaces the earlier exploratory concept specification wherever the two conflict. A builder should be able to implement V1 from this document without inventing product behavior.

Requirements labeled `FR`, `CR`, `AIR`, `PR`, and `NFR` are mandatory unless explicitly marked as post-V1. The launch question set and visual briefs are part of the release, not illustrative placeholders. Copy labeled “recommended” may be polished without changing its meaning; rules, permissions, reveal order, and data boundaries may not.

When an implementation detail is not specified, choose the smallest conventional solution that preserves the product principles and acceptance criteria. Do not add chat, public profiles, prizes, personality labels, live image generation, or synchronous event infrastructure to V1.

Version 1.3 replaces and reorders the launch dilemma set so the ten choices vary deliberately across life, loyalty, opportunity, autonomy, attachment, ambition, legacy, privacy, identity, livelihood, and algorithmic authority. It also defines a mandatory two-level choice-card hierarchy and setup-only scenario imagery. It retains the visible persisted decision timing from Version 1.2 and the contest-integrity, distribution, and emotional-payoff amendments from Version 1.1. This document is intended to be handed directly to a building AI; product depth does not replace authorization, data, failure, or test requirements.

---

## 1. Product summary

Trolley is a browser game and social experiment about a deceptively simple contest: can people who know us predict our difficult choices better than AI can?

A direct player gives the AI four quick, partly oblique behavioral clues, answers ten compelling two-choice dilemmas, and receives a factual decision trail. They then invite one person who knows them by email or a single-use claimable link. The invited player answers the same dilemmas for themselves while also predicting what the inviter chose. Both people see whether the friend or the AI understood the inviter better, with the contest weighted toward answers that were genuinely difficult to predict.

Each player is also the center of a private personal **Circle**. When Lance invites Sarah, Malik, and his cousin, all three belong to Lance’s Circle even if they do not know one another. Their predictions combine into a human model of Lance that can be compared with the AI. Sarah may separately invite Marcus into Sarah’s Circle. Membership never propagates automatically and circles never merge automatically.

The large-language model is a forecaster, not a moral authority. It predicts each player’s choices from their warm-up answers and prior decisions. Its predictions are generated and stored before the relevant dilemmas are shown. It never decides which answer is right, assigns a personality type, or writes a flattering post-hoc explanation.

The V1 experience is asynchronous. There is no dependency on Twitch or any external streaming platform, and no live-event mode. The visual language should still feel watchable and theatrical: one shared, human-reviewed setup-only illustration per dilemma, a clean two-column invited-player view, and suspenseful progressive reveals.

### 1.1 One-sentence pitch

**Make ten impossible choices, then find out whether someone who knows you can beat AI at predicting them.**

### 1.2 Core promise by participant

| Participant | Immediate value | Social value |
|---|---|---|
| Direct player | Interesting choices, AI predictions, decision trail, humanity comparisons | Invite someone to prove they know the player better than AI |
| Invited player | Full game, not a helper chore | Learn what the inviter chose and compete with AI in every reveal |
| Circle owner | A private human-versus-AI model of their choices | See where friends understood or misread them |
| Circle member | Named results with the person who invited them | Optionally begin their own Circle with one invitation |

---

## 2. Product thesis and experience principles

The original trolley problem works because an enormous question becomes one physical choice. Trolley preserves that simplicity and gives it a contemporary opponent: a machine that believes human choices can be predicted.

The viral mechanism is not a generic referral reward. It is a socially weighted request:

> I picked you because I think you know me. Can you prove it—and beat the AI?

V1 must follow these principles.

1. **The choice is simple; the reveal is rich.** Each dilemma is understood quickly and answered with one tap. Complexity appears after the choice in comparisons and patterns.
2. **Both options are defensible.** There is no joke answer, moral answer key, or obvious villain button.
3. **Every dilemma passes the Newlywed test.** After choosing, a player genuinely wants to know what a specific friend, partner, relative, or colleague chose.
4. **AI earns its role.** The player gives it clues; it predicts before seeing the answer; the result can prove it wrong.
5. **The game reports behavior, not identity.** “You changed your answer when the person was someone you loved” is allowed. “You are disloyal” is not.
6. **The invitation contains real value for both sides.** The owner gets a social mirror; the recipient gets the complete game and an immediate reveal.
7. **Privacy follows relationship boundaries.** Direct pairs can see named pair results. A circle sees aggregates by default. Named circle-wide answers require explicit consent.
8. **One invite is meaningful; more invites deepen the result.** There is no referral leaderboard and no increased voting power.
9. **The image establishes without deciding.** Shared setup-only visuals create emotion and memory but do not preview, compare, label, or advocate for either outcome. They remain balanced, non-graphic, and versioned.
10. **The public promise has a public surface.** A Humanity Board makes the aggregate AI-versus-Humanity contest discoverable without revealing choice splits before play.
11. **V1 stays small enough to ship.** One asynchronous mode, one launch set, one circle model, and one AI prediction path.
12. **The set changes moral muscles.** Consequences vary across life, opportunity, autonomy, attachment, ambition, legacy, privacy, identity, and livelihood. Similarity is deliberate only for the D1/D2 controlled pair and the D1/D8 thematic callback.

---

## 3. Goals, non-goals, and success criteria

### 3.1 Product goals

- Make the premise and first meaningful action understandable in under 30 seconds.
- Achieve a complete personal play session in approximately 6–9 minutes.
- Produce ten dilemmas people enjoy answering even before social comparison, with varied kinds of consequence rather than ten versions of catastrophe.
- Make an invitation feel personal enough that a recipient wants to act.
- Let an invitee answer for themselves and predict the inviter without the flow feeling twice as laborious.
- Create a result that becomes more interesting as a Circle grows.
- Make AI essential to the contest while keeping model cost predictable.
- Support an unlimited total player population through ordinary horizontal web scaling; V1 has no synchronous global room.
- Produce trustworthy aggregate comparisons without exposing raw private answers.
- Give strangers a compelling public front door into the AI-versus-Humanity contest without anchoring their answers.
- Give another AI or a small engineering team enough definition to build and test the release.

### 3.2 Explicit non-goals

V1 does not include:

- Synchronous live events, hosts, spectator streams, or a Twitch integration.
- Cash, physical prizes, crypto, points with monetary value, or paid entry.
- Open chat, comments, direct messaging, or public feeds.
- Public player profiles or public searchable circles.
- Open-text dilemma answers or player-authored dilemmas.
- Live, per-player, or per-request image generation.
- Live AI generation of public dilemmas.
- Personality types, moral scores, compatibility scores, diagnoses, or “good person” rankings.
- Referral leaderboards, unlimited referral rewards, contact scraping, or extra vote weight.
- Political, religious, racial, medical, or similarly sensitive segmentation.
- Native mobile applications.
- A content-management interface; launch content may be maintained as typed seed/config data.
- Automatic circle merging, inherited membership, or group chat.
- Scientific or causal claims about the population.

### 3.3 V1 success metrics

The first release is successful enough to continue if it shows both product delight and a viable recursive loop. Initial targets are hypotheses, not promises:

| Metric | Instrumented definition | Initial target |
|---|---|---:|
| Game start rate | Visitors who submit first warm-up / eligible landing visitors | 55% |
| Core completion | Players who answer all 10 dilemmas / players who answer dilemma 1 | 70% |
| Result view | Completers who view the final Personal result | 90% |
| Claim rate | Anonymous completers who verify email and save | 35% |
| Invite rate | Verified completers who send at least one invitation within 24h | 30% |
| Email invite acceptance | Accepted email invitations / delivered email invitations | 35% |
| Claimable-link claim rate | Claimed links / generated links, with shared-action context | Establish baseline |
| Invitee completion | Invitees completing the set / accepted invitations, reported separately by channel | 65% overall |
| Recursive invite rate | Completed invitees who send an invitation for their own Circle within 24h | 20% |
| Pair result return | Inviters who view result after invitee completes / completed pairings | 70% |
| Humanity Board conversion | `/humanity` visitors who start play in the same browser session | Establish baseline by source/card |
| AI availability | Eligible prediction batches successfully sealed before display | 99.5% |

V1 is a validation release and is not required to achieve a viral coefficient above 1.0. The coefficient is a diagnostic: below 1.0, outside acquisition remains necessary; at or above 1.0, the recursive loop is self-sustaining for the measured cohort. Do not turn a sub-1.0 value into a success target.

The team must also monitor median decision time, dilemma-level drop-off, changed-answer rate, the release-gated dilemma split distribution, raw and surprise-weighted friend accuracy versus AI accuracy, email and claimable-link invitation funnels separately, circle-size distribution, email delivery failures, abuse reports, and the percentage of users who decline named circle sharing.

---

## 4. Audience, eligibility, and product language

### 4.1 Audience

The product is intended for people aged 16 and older who enjoy social games, thought experiments, relationship reveals, and AI-versus-human contests. The interface must not require philosophy, statistics, or AI expertise.

### 4.2 Eligibility

- `FR-001` Before beginning, a visitor must confirm: **“I am 16 or older.”**
- `FR-002` A visitor who does not confirm may not play or accept an invitation.
- `FR-003` The age confirmation is a self-attestation, not identity verification.

### 4.3 Language rules

Use:

- “The AI predicted…”
- “Your choice…”
- “People who answered…”
- “In this Trolley set…”
- “Your friend knew this answer”

Do not use:

- “The AI believes…” as if it has a conscience.
- “Correct” or “wrong” for a dilemma choice.
- “This proves you are…”
- “Scientific result” or “representative of humanity.”
- “Compatibility,” “soulmate,” “psychopath,” or moral labels.

“Right” and “wrong” may refer only to prediction accuracy: a friend predicted the answer correctly; the model’s prediction was wrong.

---

## 5. Definitions and mental model

| Term | Definition |
|---|---|
| Player | A person who gives their own answers to a Trolley question set |
| Subject | The player whose answers another person is predicting |
| Predictor | A circle member predicting the subject’s answers |
| Direct player | A visitor who begins without an invitation |
| Invited player | A player who enters through an invitation to predict a subject |
| Question set | A versioned ordered package of four warm-ups and ten dilemmas |
| Self answer | A player’s own choice on a dilemma; counts once in aggregate results |
| Friend prediction | A predictor’s guess about the subject; never counts as a self answer |
| AI prediction | A sealed model forecast of a player’s choice |
| Circle | A private, subject-centered collection of people invited to predict that subject |
| Personal Circle | The one Circle owned by and centered on a verified user for this launch set |
| Pair result | Named comparison between a subject and one direct predictor |
| Circle result | Aggregate comparison across completed predictors in a subject’s Circle |
| Humanity result | Aggregate of distinct self answers, with minimum sample thresholds |
| Decision trail | Factual summary of one player’s observed choices and changes |
| Sealed | Persisted before the player is shown the relevant dilemma and immutable afterward |

The critical distinction is:

```text
Sarah's own choice on Question 4      -> one humanity vote for Sarah
Sarah's guess about Lance on Q4       -> friend prediction about Lance
AI's forecast about Lance on Q4       -> AI prediction about Lance
```

These records must never be combined.

---

## 6. Roles and permissions

| Capability | Guest player | Verified player | Invited player | Circle owner | Circle member |
|---|:---:|:---:|:---:|:---:|:---:|
| Play own question set | Yes | Yes | Yes | Yes | Yes |
| Receive own AI result | Yes, in current guest session | Yes | Yes | Yes | Yes |
| Contribute one self vote | Yes | Yes | Yes | Yes | Yes |
| Save results across devices | No | Yes | Yes after verification | Yes | Yes |
| Create personal Circle | After email verification | Yes | Yes | — | — |
| Invite predictors | No | Yes | Yes | Yes | No, unless inviting to own Circle |
| See named direct pair result | No | Yes | Yes | Yes | Yes, for own pair only |
| See Circle aggregates | No | Own/member circles | Own/member circles | Yes | Yes for circles joined |
| See another member’s named answers | No | Only with that member’s explicit consent | Same | Same | Same |
| Remove member from owned Circle | No | If owner | If owner | Yes | No |
| Leave a Circle | No | Yes | Yes | N/A for owned Circle | Yes |

`PR-001` Authorization must be enforced server-side and with database Row Level Security. Hiding controls in the browser is not sufficient.

---

## 7. Core user journeys

### 7.1 Direct-player journey

1. Visitor lands on the home page and sees the promise, approximate duration, 16+ requirement, and one primary button: **Play Trolley**.
2. Visitor confirms age and receives a signed guest session.
3. Visitor answers four fast prediction-profile questions.
4. System requests and seals AI predictions for dilemmas 1–5 before dilemma 1 is rendered.
5. Visitor answers dilemmas 1–5. After each choice, a brief reveal shows the player’s answer and the already-sealed AI prediction. Global results remain hidden until the end.
6. After dilemma 5, system requests and seals predictions for dilemmas 6–10 using warm-ups plus the first five self answers. The transition screen masks ordinary model latency.
7. Visitor answers dilemmas 6–10 with the same rhythm.
8. Visitor sees a Personal result: AI accuracy, humanity agreement, paired-answer observations, action/omission pattern, and one or two notable facts.
9. Visitor is prompted to save the result and start a Circle by entering an email address. The result remains visible in the current browser even if they decline.
10. After passwordless verification, the guest run is atomically claimed by the verified account.
11. Player chooses **Send by email** or **Share a private challenge link**, supplies the applicable label/relationship information, and creates one invitation.
12. The dashboard shows the invitation state. When the friend finishes, the player receives a transactional email and can open the Pair result.

### 7.2 First-time invited-player journey

1. Recipient gets an email—**“Lance picked you to prove you know him better than AI”**—or receives a single-use challenge link directly from Lance.
2. Recipient opens an invitation landing page showing the inviter’s chosen display name, the task, duration, privacy summary, mutual-answer disclosure, and 16+ confirmation. No answers are exposed.
3. An email recipient confirms the invited email using a prefetch-safe passwordless flow. A claimable-link recipient verifies an email/account and becomes the link’s bound predictor on the first successful acceptance. No owner approval is required.
4. Recipient answers four warm-ups.
5. For each dilemma, the screen has two clear columns:
   - **YOU:** What would you do?
   - **LANCE:** What do you think Lance did?
6. The recipient may answer the columns in either order. After locking the prediction, a compact, skippable **Sure / Not sure** confidence control appears without adding a separate screen. Neither the inviter’s actual answer nor the AI prediction appears until both choices are locked.
7. The round reveal shows Lance’s actual choice, the recipient’s prediction confidence when supplied, and the AI’s sealed prediction and confidence for Lance. The raw **Friend vs AI** count updates; the weighted winner remains for the final result.
8. The recipient’s own AI prediction may be shown as a smaller personal note and is included in their final Personal result; it must not compete with the primary Lance reveal.
9. After ten dilemmas, the recipient sees the Pair result, their own Personal result, and available Humanity results. The completed pair can see both people’s ten self answers, the recipient’s predictions of the inviter, the AI’s predictions of the inviter, and their agreement count, as disclosed before acceptance.
10. The inviter is notified that the comparison is ready; the email reveals no individual answers.
11. Because the recipient has now answered the set, they can use the native share sheet or email to invite someone into their own separate Circle without replaying.

### 7.3 Returning invited player who already answered the set

1. User signs in from the invitation.
2. The product explains: **“You already made your choices. We’ll keep them locked and ask only what you think Lance chose.”**
3. For each dilemma, the user’s prior self answer is visible but read-only. They submit only the prediction about the new subject.
4. The same progressive Pair reveal follows.
5. Their self answer is not duplicated in Humanity totals.

### 7.4 Circle-owner journey

1. The first sent invitation creates the user’s Personal Circle if one does not already exist.
2. The Circle screen shows members with `Invited`, `Started`, or `Completed` states.
3. The owner may invite more people. Each invitation clearly says it joins **Lance’s Circle**.
4. One completed predictor unlocks the named Pair result.
5. Three completed predictors unlock the Circle aggregate panel.
6. Five completed predictors unlock a stronger “human model” summary and “everyone knew / nobody knew” observations where supported.
7. The owner can revoke a pending invitation, send one reminder after 48 hours, or remove a member.

### 7.5 Multi-circle journey

Sarah can be:

- owner/subject of **Sarah’s Circle**;
- a predictor/member in **Lance’s Circle**; and
- a predictor/member in **Priya’s Circle**.

The Circles page separates:

- **Your Circle** — people predicting you.
- **Circles you’re in** — people you have predicted.

No member of Lance’s Circle is automatically added to Sarah’s Circle. Adding the same person to two circles requires two explicit invitations or acceptances.

---

## 8. Information architecture and page requirements

### 8.1 Route inventory

| Route | Purpose | Authentication |
|---|---|---|
| `/` | Marketing landing, premise, age gate entry | Public |
| `/humanity` | Public AI-versus-Humanity board and per-dilemma acquisition surface | Public |
| `/humanity/[setSlug]/[dilemmaSlug]` | Public non-directional dilemma outcome page with its static OG card and play CTA | Public |
| `/play/[setSlug]` | Warm-ups, dilemmas, personal reveals | Guest or authenticated |
| `/invite/[token]` | Invitation context and acceptance | Public token, then verified email |
| `/auth/confirm` | Prefetch-safe passwordless confirmation | Public |
| `/results/[setSlug]` | Player’s Personal and Humanity result | Guest owner or authenticated owner |
| `/pair/[pairId]` | Named direct pair result | Pair participants only |
| `/circle/[circleId]` | Circle roster/status and aggregate result | Owner and accepted members |
| `/circles` | Your Circle and Circles you’re in | Authenticated |
| `/settings` | Display name, sharing consent, email preferences, deletion | Authenticated |
| `/privacy` | Plain-language privacy explanation | Public |
| `/terms` | Terms, age requirement, entertainment framing | Public |
| `/unsubscribe/[token]` | Transactional optional-notice preference | Signed token |

### 8.2 Global shell

- `FR-010` Header contains Trolley wordmark and, when signed in, a compact Circles/account control.
- `FR-011` During active play, navigation is minimized to prevent accidental exit.
- `FR-012` Browser Back or closing with an unsubmitted choice does not corrupt progress; submitted answers remain saved.
- `FR-013` A progress indicator shows `Warm-up 2 of 4` or `Question 6 of 10`, not a faux moral score.
- `FR-014` All core interactions work at 320 CSS pixels and on desktop widths.

### 8.3 Landing page

Required content:

1. Title and tagline.
2. One-sentence pitch.
3. Primary CTA: **Play Trolley**.
4. Secondary explanation: **10 choices · about 7 minutes · ages 16+**.
5. Three-step visual explanation: choose, AI predicts, invite someone who knows you.
6. A compact Humanity Board preview showing the current AI-versus-Humanity score without choice directions or percentages.
7. Trust line: **No right answers. No personality labels. Your Circle is private.**
8. Sign-in link for returning users.

Do not lead with a long product tutorial, a global counter without a verified source, or an email gate.

### 8.4 Warm-up screen

- One question at a time.
- Two full-width choice cards.
- No back navigation after submit.
- A 300–500 ms acknowledgement transition; no correctness feedback.
- Copy: **“Give the AI four clues. It will lock its predictions before you choose.”**
- The four questions are deterministically assigned from the bank for the run and stored with their versions.

### 8.5 Dilemma screen

Direct layout:

1. Question number and short dilemma title.
2. One large setup-only header image with useful alt text. It establishes the situation but does not depict separate choice outcomes, branching option paths, option labels, or a before/after comparison.
3. Beneath the image, a decision panel containing the exact player-facing scenario in no more than three short sentences.
4. The prompt **What do you do?** beside or immediately above a compact visible count-up labeled **Thinking time**, starting at `0:00` when the actionable question is stably displayed.
5. Two large choice cards. Each card displays a prominent action-first `shortLabel` and a subordinate factual `fullLabel` that states the concrete consequence of that action. The entire card is the interactive control.
6. Optional **Change choice** control for five seconds after the first tap, before final lock.

At desktop widths, the default direct-play decision panel places the scenario in a left region and **What do you do?**, the timer, and both choice cards in a right region beneath the shared image. At narrow widths, the scenario, prompt/timer, and choice cards stack in that order. Neither label may be hidden behind hover, tooltip, expansion, or a secondary confirmation screen. Randomizing display order moves the complete short-label/full-label pair; it never separates or rewrites them.

Invited layout:

1. Same visual and scenario.
2. A segmented two-column area on desktop and stacked `YOU` then `[NAME]` cards on narrow mobile.
3. The first heading is **YOU — What would you do?** and the second is **[NAME] — What do you think [name] did?** Both sections repeat the same complete short-label/full-label choice cards; the visual and scenario are not duplicated.
4. Each newly actionable section has its own compact visible count-up: **Your time** for the self answer and **Prediction time** for the friend prediction.
5. Clear state marks show `Your choice locked` and `Your prediction locked`.
6. Reveal begins only after both are locked.

After a choice locks, compact reveals, comparisons, tables, charts, Circle summaries, and Humanity results may use the short label alone—for example, **You chose Redirect it** or **Lance chose Keep it**—provided the full scenario and both complete choices were displayed before selection and remain available from the result evidence view.

There is no forced countdown in asynchronous V1. A timer counts upward, never creates a deadline, never changes to warning colors, and never adds sounds or urgency. It begins when the relevant choice group reaches first stable visible render and stops on that group’s first selection. The stopped value remains visible through the five-second change window; changing the answer does not restart it. The system separately stores time to initial selection and time to final lock so the one-change window preserves instinct without obscuring the finalization record.

In invited play, the self-answer and friend-prediction timers begin together when both actionable groups are displayed and stop independently as each selection is made. If the player’s self answer is being reused and is read-only, no new self timer runs; only the new friend-prediction timer appears. A persisted timer start survives refresh and continues as elapsed wall-clock time while the tab is backgrounded. Timing failure never blocks an answer and is stored as unavailable rather than `0`.

### 8.6 Round reveal

In the reveal templates below, `[option]` means the exact versioned `shortLabel` for the stored semantic option. The corresponding `fullLabel` remains available from the question/evidence detail but is not repeated in every compact line.

Direct reveal order:

1. **You chose [option].**
2. **The AI was [low/medium/high] confidence: [option].**
3. Correct/incorrect prediction state and, when an eligible base rate exists, the same **played the odds / went against the crowd** factual label defined below.
4. Running raw AI count, e.g. **AI knows 3 of your 5 choices so far.**
5. Continue button.

Invited reveal order:

1. **Lance chose [option].**
2. **You predicted [option]** plus **Sure** or **Not sure** when supplied.
3. **The AI was [low/medium/high] confidence: [option].**
4. Whether each prediction was correct.
5. If the AI predicted the applicable frozen base-rate majority, use the secondary factual label **“The AI played the odds.”** If it predicted against that majority and was right, use **“The AI went against the crowd—and got you right.”** Omit both labels until a valid base rate exists.
6. Running raw Friend-versus-AI count. Surprise-weighted scoring remains hidden until the Pair result so it does not require in-round mathematical explanation.
7. Continue button.

The product must not reveal Humanity percentages, segments, the subject’s choice, or the AI subject prediction before the required choices lock. A claimable-link recipient receives the same progressive reveal as an email recipient; the privacy disclosure must not falsely suggest that all twenty choices are required before any subject answer appears.

### 8.7 Public Humanity Board

`/humanity` is the unauthenticated acquisition surface for the public contest. For every dilemma in the current published set it shows:

- the dilemma title and scenario verbatim;
- **AI was right** or **Humanity surprised the AI** only after the 100-answer scoring threshold;
- **Still gathering answers** before the threshold;
- the running AI-versus-Humanity score across scored dilemmas;
- a primary **Make your choices** CTA.

Before a visitor answers, the board must not reveal the participant split, AI forecast percentage, predicted option, majority option, or explanatory copy from which either direction can be inferred. The phrase **“AI was right/wrong”** is intentionally less specific than **“AI predicted people would pull—and was wrong.”** Full directions and numbers become public only when the question set is `retired`.

Create a static Open Graph share image for the board and for each dilemma outcome on the aggregate refresh schedule. Cards may contain dilemma title, non-directional AI outcome, running score, product branding, and CTA; they contain no personal data, choice direction, or runtime-generated artwork.

### 8.8 Final results

Use four tabs when available:

| Tab | Contents | Availability |
|---|---|---|
| Personal | Decision trail and personal AI accuracy | All completers |
| Pair | Named inviter/predictor comparison | Each completed direct pair |
| Circle | Aggregated human model versus AI | Three or more completed predictors |
| Humanity | Global and eligible segment comparisons | After player completes; thresholds apply |

The default tab is Pair for an invited completion and Personal for a direct completion. Every unavailable tab explains the specific unlock without guilt language.

### 8.9 Circle screen

The Circle screen includes:

- owner display name and launch question set;
- `Invited`, `Started`, and `Completed` counts;
- member rows with display label, relationship, status, sent date, and allowed action;
- primary button **Invite someone else**, followed by **Share private link** and **Send by email**;
- a separate list of unclaimed claimable links with created date, expiry, copy/share, and revoke actions;
- one-reminder control only for eligible email invitations; no system reminder exists for an unclaimed share link;
- completed Pair-result links visible only to the owner and corresponding member;
- aggregate Circle result after threshold;
- privacy explanation and named-sharing setting;
- leave/remove controls.

It does not include chat, presence, open rates, social graphs, public Circle/result URLs, or a leaderboard. Claimable invitation links are private, single-use access tokens—not public Circle pages.

---

## 9. Detailed functional requirements

### 9.1 Guest sessions and identity

- `FR-020` Starting direct play creates a cryptographically random guest ID stored in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie and a matching server record.
- `FR-021` Guest progress autosaves after every submitted answer.
- `FR-022` A guest can resume on the same browser for 30 days.
- `FR-023` A guest can see their current result without giving an email.
- `FR-024` Creating a Circle, sending an invitation, cross-device access, and email notifications require verified email authentication.
- `FR-025` Claiming a guest run must be atomic and idempotent. A run can be claimed by only one verified account.
- `FR-026` If a verified account already has answers for the same question-set and dilemma versions, claim does not overwrite them. The user keeps the earlier locked answers and the duplicate guest run is marked non-counting for aggregates.
- `FR-027` V1 uses passwordless email authentication; no password creation is required.
- `FR-028` Email addresses are never displayed to other players.

### 9.2 Warm-up assignment

- `FR-030` Every fresh self-play receives exactly four questions selected from the bank of ten.
- `FR-031` Assignment balances coverage across the population while preventing duplicate dimensions in one run where possible.
- `FR-032` The assignment, order, copy version, and response are immutable after submission.
- `FR-033` Replaying through another Circle reuses the player’s completed warm-up and self answers for the same launch set.
- `FR-034` A partially completed player resumes the same assigned warm-ups and question order.

### 9.3 Self answers

- `FR-040` A player may submit exactly one final self answer per dilemma version in the launch set.
- `FR-041` The UI permits at most one change during a five-second change window; the database stores initial choice, final choice, whether changed, and timing.
- `FR-042` After lock, a self answer cannot be edited.
- `FR-043` The answer operation uses an idempotency key so retries cannot create duplicate votes.
- `FR-044` A self answer counts once in global aggregates regardless of how many circles the user joins.
- `FR-045` Guest answers count provisionally; suspicious or duplicate runs may be excluded by an explicit `aggregate_eligible` flag without deleting the user’s result.
- `FR-045A` Every initial actionable dilemma choice card renders its immutable action-first `shortLabel` and factual consequence-oriented `fullLabel`; the accessible name includes both. Compact post-choice surfaces may use the short label alone as defined in Section 8.5.
- `FR-045B` The two full labels for a dilemma must be comparable in length, specificity, grammatical structure, and emotional force. They state concrete outcomes without moral adjectives, arguments, inferred motives, euphemisms, or “good person” framing.
- `FR-045C` Direct play and both invited-play columns use the exact same versioned short/full label pairs. Option-order randomization moves each pair intact and preserves its semantic option code.

### 9.3A Decision timing

- `FR-046` Every newly actionable dilemma choice group displays a count-up timer beginning at `0:00`. The direct-player label is **Thinking time**; invited labels are **Your time** and **Prediction time**. The timer updates at least once per second but is not a countdown and imposes no limit or penalty.
- `FR-047` Timing begins only after the scenario, both short/full label pairs, and enabled choice-card controls reach first stable visible render. AI checkpoint latency, image loading needed to prevent layout shift, authentication work, and transition animation time before the controls are usable are excluded.
- `FR-048` Each timer stops on the first valid selection for its choice group. `response_ms` records first stable render to initial selection. For a self answer, `finalized_ms` separately records first stable render to immutable final lock; the visible timer remains stopped during the five-second change window and never restarts after a change.
- `FR-049` Timer starts are idempotent and persisted. Refresh, navigation recovery, or a duplicate tab must not reset a running timer; the earliest valid start and first valid lock win. Elapsed wall-clock time continues while the tab is backgrounded. The client submits the displayed elapsed duration and the server validates it against the persisted presentation start and server lock time before storage. If timing cannot be recovered or validated, the answer remains valid and timing is stored as `null`, never fabricated as zero. Decision timing is not used in V1 scoring, prediction accuracy, moral language, personality labels, or friend/Circle comparisons; it may support the factual Personal timing note in Section 11.1.

### 9.4 Invitations

- `FR-050` V1 supports two first-class invitation channels: `email` and `claimable_link`. The inviter chooses the channel deliberately.
- `FR-051` Sending the first invitation creates the inviter’s Personal Circle for this question set if absent.
- `FR-052` Each invitation has a random high-entropy token; only its hash is stored.
- `FR-053` Every token is bound to circle, subject, question-set version, and channel. An email token is also bound to normalized recipient email; a claimable link is bound to the first verified account that successfully accepts it.
- `FR-054` Invitation states are `pending`, `started`, `completed`, `declined`, `revoked`, or `expired`.
- `FR-055` Email invitations expire after 30 days. Claimable links expire after 7 days. An expired invitation may be replaced by a new one.
- `FR-056` A recipient who authenticates with a different email sees no subject answers and is asked to use the invited address or request a new invitation from the sender.
- `FR-057` The owner may revoke a pending or started invitation. Revocation prevents new access but does not erase self answers the recipient already gave.
- `FR-058` The owner may send at most one system email reminder for an email invitation, no sooner than 48 hours after the original invite, and never after completion, decline, revocation, or expiry. Trolley does not message a claimable-link recipient before they accept.
- `FR-059` A verified user may create at most 20 new invitations across both channels per rolling 24 hours and 100 per rolling 30 days. Server-side abuse controls may impose stricter limits.
- `FR-060` Duplicate pending invitations to the same normalized email and Circle are blocked; the UI offers the eligible reminder instead.
- `FR-061` The invitation email must identify the inviter by their chosen display name, explain why the recipient was chosen, state the time commitment, and link to privacy information.
- `FR-062` The inviter never sees whether an email was opened or how often the page was viewed.
- `FR-063` An email invitation requires recipient email, a 1–40 character owner-facing label, and one relationship label: `Partner`, `Family`, `Close friend`, `Friend`, `Work`, `School`, or `Other`.
- `FR-064` A claimable link requires no recipient email. Its owner-facing label and relationship label are optional; after claim, the owner may complete them without changing locked pair data. The claimant’s verified display name remains the identity shown in the Pair result.
- `FR-065` A subject may have at most three unclaimed, live claimable links at once. Each link is single-use, individually revocable, and visibly shows its expiry.
- `FR-066` First successful verified acceptance wins a claimable-link race atomically. Later attempts see **“This challenge has already been claimed.”** and no subject data.
- `FR-067` The claimable-link creation screen states: **“Anyone with this link can claim it. Send it directly to the person you intend. It expires in 7 days and can be revoked until claimed.”**
- `FR-068` Claimable-link acceptance does not require owner approval. Once claimed, the owner sees the verified user’s display name and can remove them under the ordinary Circle rules.
- `FR-069` On supported devices, the primary post-result action for a claimable link opens the native share sheet; fallback actions are **Copy private link** and **Send by email**.

### 9.5 Invitation acceptance and passwordless authentication

- `FR-070` Email links must land on an interstitial confirmation page rather than directly consuming a single-use sign-in token.
- `FR-071` The user explicitly taps **Accept and continue** to exchange the server-held token/OTP and establish a session. This avoids automated email-security scanners consuming the link.
- `FR-072` Accepting creates or signs into the account, records circle membership, and redirects to the correct play state.
- `FR-073` Acceptance is idempotent; reopening the link while signed in goes to the active or completed pairing.
- `FR-074` If a link is expired or used on another account, show a safe recovery path without exposing the invited email in full.
- `FR-075` A bound email recipient or verified claimant can decline without creating a public status; the inviter sees only `Declined`. An anonymous visitor to an unclaimed link cannot put it into a terminal state—the owner must revoke it.
- `FR-076` Before acceptance, both channels state: **“When you both finish, you and [name] will be able to see each other’s ten answers, your prediction of [name], the AI’s prediction of [name], and your agreement count.”**
- `FR-077` Email acceptance verifies that the authenticated email matches the invitation. Claimable-link acceptance permits any eligible verified account and binds the invitation to that account in the same transaction.
- `FR-078` A verified user cannot claim their own link or create a second membership in the same Circle.
- `FR-079` A claimable link must not reveal more safe preview data than an email invitation before acceptance; neither channel exposes subject answers before the two required round choices lock.

### 9.6 Circle rules

- `FR-080` Each verified user has at most one Personal Circle per question set and is its immutable subject.
- `FR-081` Only the owner can send invitations into their Personal Circle in V1.
- `FR-082` A user may be a member of any number of other circles.
- `FR-083` Circle membership is never transitive and circles never merge automatically.
- `FR-084` Joining Lance’s Circle does not reveal the identities, emails, named answers, or pair results of other members by default.
- `FR-085` One completed member unlocks that member’s named Pair result with the subject.
- `FR-086` Three completed predictors unlock circle-level aggregates. The subject is not counted as a predictor.
- `FR-087` Five completed predictors unlock question-level human consensus observations; only statistically/factually true observations may render.
- `FR-088` A member can leave. Their friend predictions stop appearing in future Circle aggregates, but their own self answers remain in de-identified Humanity totals unless they delete their account.
- `FR-089` An owner can remove a member with the same result as leaving.
- `FR-090` There is no hard visible Circle-size limit. Rate limits and anti-abuse controls apply to invitations.

### 9.7 Reuse across circles

- `FR-100` If an invited player already completed the exact question-set version, the system reuses their self answers rather than asking them to vote again.
- `FR-101` Before reuse, show the player that their prior choices will remain locked and will be used in this comparison.
- `FR-102` The player must still make fresh friend predictions about the new subject.
- `FR-103` If a dilemma’s semantic or visual version changed materially, it is a new version and requires a new self answer in a future set; V1 does not mix versions.

### 9.8 Result unlocks

- `FR-110` Personal results unlock after all ten self answers.
- `FR-111` Pair results unlock only after all ten friend predictions for that pair.
- `FR-112` Circle aggregates unlock at three completed predictors and display `n` prominently.
- `FR-113` Whole-population Humanity percentages display at 20 aggregate-eligible self answers per dilemma.
- `FR-114` Warm-up or relationship segment percentages display at 100 aggregate-eligible answers in the segment and 20 in each displayed option cell.
- `FR-115` If a threshold is not met, use **“Not enough answers yet”** and do not infer or approximate.
- `FR-116` Global and segment results remain hidden from a player until that player’s corresponding self answer is locked. The final Humanity tab shows only completed questions.

---

## 10. Reveal and scoring logic

### 10.1 Personal AI accuracy

For each eligible dilemma:

- AI prediction is correct when `predicted_option = final_self_option`.
- Raw personal accuracy is `correct eligible predictions / eligible predictions` and remains the familiar headline.
- Every correct prediction also earns `1 − p(actual option)` surprise weight, using the base-rate source in Section 10.2. Incorrect predictions earn zero.
- If a prediction batch failed or arrived after the question was rendered, that dilemma is excluded and visibly marked **No AI prediction**.
- Confidence is stored and displayed as `low`, `medium`, or `high`, not a fake-precise percentage. It is the model’s declared prediction confidence, not a calibrated probability or psychological certainty.

### 10.2 Surprise weighting and base rates

Raw counts make an always-majority predictor look intelligent on lopsided questions. Trolley therefore weights a correct prediction by how uncommon the subject’s actual answer was.

For dilemma `d` and the subject’s actual option `o`:

```text
surprise_weight(d, o) = 1 - p_d(o)
earned_score = surprise_weight when prediction is correct; otherwise 0
weighted_score = sum of earned_score across shared eligible dilemmas
```

`p_d(o)` is the base-rate share choosing the subject’s actual option:

1. Before 100 eligible production answers, use the option share from the approved 100+ person content pilot—not the AI launch forecast.
2. At 100 eligible production answers, switch that dilemma to observed production shares.
3. Before a Personal run’s first AI reveal or a Pair’s first progressive subject reveal, create and freeze a ten-dilemma base-rate manifest: each dilemma uses production shares if it has reached 100 eligible answers, otherwise its approved pilot share. That manifest drives every in-round honesty flag and the final result, so the language cannot change mid-game.
4. A Circle creates a new versioned manifest/result snapshot whenever eligible membership changes; an already-presented historical Circle winner remains recoverable by version.

Difficulty labels use the larger option share for that base-rate version:

- **Coin flip:** majority share below 55%.
- **Split:** majority share from 55% through 70%.
- **Lopsided:** majority share above 70%.

The launch set must satisfy the split gate in Section 17.3. As a scoring acceptance test, a simulated predictor that always chooses the base-rate majority must average below `0.35` earned weighted points per dilemma across the pilot response matrix. Failure means the content set must be revised; the formula must not be tuned around weak questions.

### 10.3 Friend versus AI

Each direct pair uses the subject’s original sealed AI predictions.

For every dilemma, preserve the familiar raw correctness state:

| Outcome | Raw friend credit | Raw AI credit |
|---|---:|---:|
| Friend right, AI wrong | 1 | 0 |
| Friend wrong, AI right | 0 | 1 |
| Both right | 1 | 1 |
| Both wrong | 0 | 0 |
| AI unavailable | Shown in friend raw count | Excluded |

The comparative weighted contest uses only dilemmas where both the friend and AI have an eligible prediction. Apply the same surprise weight to either side when correct. Calculate with six decimal places. Higher weighted score determines **who won** unless the absolute difference is below `0.05`, which is reported as a weighted tie; raw count never breaks it. Default result copy emphasizes the winner rather than unexplained decimals. **How scoring works** reveals each question’s weight and totals rounded to two decimals.

Pair-result hierarchy:

1. **Raw headline:** “Sarah knew 8 of Lance’s choices. The AI knew 7.”
2. **Disagreement subtotal:** “On the four questions where people genuinely disagreed, Sarah got three. The AI got one.” Include Coin flip and Split dilemmas only.
3. **Winner:** “Sarah beat the AI on the choices that were hardest to predict.” This is determined only by weighted score.
4. **Honesty flag per dilemma:**
   - AI predicted the base-rate majority: **“The AI played the odds.”**
   - AI predicted against the base-rate majority and was correct: **“The AI went against the crowd—and got you right.”**
   - AI predicted against the majority and was wrong: state the prediction and result without claiming insight.

If AI predictions are unavailable for any dilemma, state each raw denominator explicitly and base the weighted head-to-head and difficult-question subtotal only on the shared eligible dilemmas.

Do not call the subject predictable, inscrutable, consistent, or inconsistent based only on the score.

### 10.4 Circle human model

For every dilemma with at least three completed predictors:

1. Count each predictor’s locked guess once.
2. Human-model prediction is the majority guess.
3. A tie produces `no_consensus` and neither side receives a Circle-model point.
4. Compare the human-model prediction with the subject’s actual answer.
5. Compare the subject’s original sealed AI prediction with the same actual answer.
6. Award equal surprise weight to each correct prediction and use the weighted total and same `0.05` tie band for Circle-versus-AI winner language. Raw accuracy remains visible.

Circle result language:

- **Everyone knew this:** all eligible predictors guessed correctly.
- **Nobody saw this coming:** zero eligible predictors and the AI guessed correctly. If the AI was also wrong: **Nobody—not even the AI—saw this coming.**
- **Humans beat the AI here:** Circle majority correct, AI incorrect.
- **AI beat the Circle here:** AI correct, Circle majority incorrect.
- **The Circle split:** no majority prediction.

These statements are computed from records, not invented by the language model.

### 10.5 Humanity comparisons

“Humanity” in interface copy means the eligible players in this Trolley set, never a representative population claim. Every percentage includes `n`. Percentages are calculated only from distinct final self answers on the exact dilemma version.

For each dilemma with at least 100 eligible self answers, compare the frozen AI launch forecast with the actual Option A share:

```text
forecast error = absolute value of (AI predicted A share - actual A share)
```

- AI wins the dilemma when forecast error is 7 percentage points or less.
- Humanity wins when forecast error is greater than 7 points.
- At 20–99 answers, show the participant split and frozen forecast but label the comparison **Still gathering answers** and award no winner.
- The seven-point rule is frozen for the launch set and cannot be changed after results arrive.
- The Humanity tab may show a simple cumulative `AI / Humanity` dilemma score plus the exact error for each eligible question.
- A Humanity win means participants surprised the forecast; it does not mean their majority choice was morally right.

---

## 11. Personal, pair, circle, and humanity result content

### 11.1 Personal result

The Personal tab includes:

1. **AI accuracy:** `7 of 10 choices predicted` plus eligible count and a secondary surprise-weighted total.
2. **Humanity agreement:** number of answers matching the current eligible majority.
3. **Decision trail:** the ten locked choices in order.
4. **Paired changes:** factual differences across pre-authored paired dilemmas.
5. **Action/omission count:** only for dilemmas explicitly coded with that dimension.
6. **Most unusual choice:** only if global threshold is met and the player’s option is at or below 20%; otherwise omit.
7. **Decision-time note:** fastest/slowest question and elapsed time only, using timing-valid self answers; omit if fewer than eight dilemmas have valid timing. Never equate speed with confidence, conflict, conviction, personality, or morality.

Example allowed observations:

- “You switched when the one person became someone you loved.”
- “You accepted risk to increase the possible number saved.”
- “You lent the money, but chose not to hear what was said after you left.”
- “You kept the memory and its lesson.”

### 11.2 Pair result

The Pair tab includes:

- a raw friend-versus-AI headline count;
- the Coin flip/Split subtotal;
- surprise-weighted scores and the weighted winner;
- a ten-row comparison containing both people’s self answers, the predictor’s guess about the subject, the AI’s prediction about the subject, both confidence states when available, the applicable base-rate difficulty, and the factual **played the odds / went against the crowd** flag;
- the pair’s self-answer agreement count, e.g. **“You made the same choice on 7 of 10.”**;
- `Friend knew / AI knew / Both knew / Neither knew` state for each dilemma;
- biggest surprise: prioritize a dilemma the friend marked **Sure** and missed, then a minority answer the friend missed, then the first friend-only or AI-only difference;
- up to three deterministic relational observations grounded in both people’s records;
- primary CTA **Challenge someone about you**, which creates/shares the recipient’s own single-use claimable invitation;
- secondary **Copy private Pair link**, accessible only to the two signed-in participants and not a public bearer link.

The subject and predictor see the same factual result after completion. This mutual visibility is part of explicit invitation acceptance: each sees the other’s ten self answers, the friend and AI predictions about the subject, and the agreement count. It does not expose answers to other Circle members. Neither person can add commentary inside the product.

Allowed relational observations include:

- “Sarah was sure you’d keep the secret. You told your friend.”
- “You and Sarah made the same choice on 7 of 10. She correctly expected 4 of those agreements.”
- “The animal question was the only answer Sarah misread.”
- “Sarah got both Coin flip questions and missed a Lopsided one.”

Each statement must map to a versioned pair-scope predicate and expose its evidence through **Why am I seeing this?** Do not label the relationship or either participant.

### 11.3 Circle result

The Circle tab includes:

- completed predictor count;
- raw human-model accuracy versus AI accuracy;
- surprise-weighted human-model and AI scores, with winner language based only on the weighted scores;
- a Coin flip/Split subtotal;
- question-by-question consensus split;
- “everyone knew,” “nobody knew,” and human-only/AI-only wins;
- optional relationship-category aggregate only when at least three completed predictors share that label; otherwise suppress.

By default it does not identify which member chose which prediction.

### 11.4 Humanity result

The Humanity tab includes:

- global split for each answered dilemma;
- the AI’s frozen launch forecast, absolute error, and round outcome once the 100-answer scoring threshold is met;
- cumulative AI-versus-Humanity question score across eligible dilemmas;
- the player’s option and whether it was current majority/minority;
- up to one warm-up segment comparison selected by the largest valid absolute difference, with sample sizes;
- relationship-label comparison only for prediction behavior, not self morality, and only above thresholds;
- an explanation that results reflect participating players, not all humans.

### 11.5 No personality quiz

- `CR-001` No result screen may name or imply a player “type.”
- `CR-002` No overall moral score or compatibility percentage may be calculated.
- `CR-003` All interpretive sentences must map to an enumerated, testable rule over stored answers.
- `CR-004` The interface must offer **Why am I seeing this?** with the underlying questions/answers for every observation.

---

## 12. Viral loop and invitation design

### 12.1 Primary loop

```text
Play -> AI predicts you -> email or share one private link ->
they play + predict you -> both receive pair result ->
they share one link or email invitation to be predicted next
```

The first ask should emphasize one carefully chosen person. After sending, the owner may add more people to deepen the Circle.

### 12.2 Invitation hierarchy

1. **Primary ask:** “Who knows you well enough to beat the AI?”
2. **After first send:** “Add another point of view.”
3. **At three completions:** Circle human model unlocks.
4. **At five completions:** richer consensus observations unlock.

No benefit increases after five beyond improved sample depth. The product may continue accepting members but must not promise badges, money, or status for volume.

### 12.3 Recommended invitation email

**Subject:** Lance thinks you know him better than AI does

**Body:**

> Lance picked you to predict the choices he made in Trolley.
>
> You’ll make the same ten choices for yourself—and guess what Lance chose. After each one, you’ll see whether you or the AI knew him better.
>
> When you both finish, you’ll each be able to see the other person’s ten answers and your agreement count.
>
> About 7 minutes. No right answers. Ages 16+.
>
> **Accept Lance’s challenge**

Footer: who sent it, why the recipient received it, expiry date, privacy link, decline link, and Trolley support address.

### 12.4 Recommended claimable-link share copy

Native share text:

> I picked you to prove you know me better than AI does. Make the same ten choices and predict mine. This private link works once and expires in 7 days.

> **[claimable URL]**

The creation screen must show the forwarding risk from `FR-067`. The public link preview may show the subject’s display name, Trolley branding, duration, and privacy summary, but no answers, predictions, result score, recipient email, or Circle roster.

### 12.5 Result-ready and Circle milestone email

**Subject:** Sarah finished your Trolley challenge

> Your private Friend vs AI result is ready. See who knew your choices better.

This one opt-out-able notification also carries a milestone when the same completion unlocks one:

- Third completed predictor: **“Your Circle’s human model is now ready.”**
- Fifth completed predictor: **“Your deeper Circle consensus is now ready.”**

Do not send a separate milestone email for the same completion. The email must not reveal answers, scores, or other Circle members. It uses a normal authenticated destination, not a permanently public result link.

### 12.6 Sharing constraints

- `FR-120` Share actions may create result cards containing the player’s own chosen display name, aggregate score, and approved non-sensitive copy.
- `FR-121` A public share card must never contain another person’s name, email, exact answer, or Circle membership without that person’s explicit share action.
- `FR-122` Email and single-use claimable links are both first-class V1 invitation paths. Prefer native Web Share immediately after the Pair result; fall back to copying the claimable link or creating an email invitation.
- `FR-123` The product does not request address-book access.
- `FR-124` Public Humanity Board and per-dilemma Open Graph cards may be shared freely because they contain no personal data or choice direction. Personal Pair/Circle result URLs remain authenticated and unguessable; they are not public bearer links.

---

## 13. Privacy and consent model

### 13.1 Default visibility matrix

| Data | Player | Direct pair partner | Other members of same Circle | Public |
|---|:---:|:---:|:---:|:---:|
| Email address | Yes | No | No | No |
| Own self answers | Yes | Both participants’ ten self answers after Pair completion | Aggregate only | No |
| Friend predictions about subject | Own + subject | Pair participants | Aggregate only | No |
| AI prediction about subject | Subject + completed predictor | Pair participants | Aggregate comparison | No raw personal record |
| Circle roster display labels | Owner sees all; member sees owner | Pair only | No full roster by default | No |
| Circle aggregate | Yes if member | Yes if member | Yes if member | No |
| Humanity Board outcome | Yes | Yes | Yes | Non-directional AI right/wrong outcome and running score only |
| Humanity percentages and directions | After answering | After answering | After answering | Only after set is retired |
| Individual self-answer timing | Visible while choosing and as a factual fastest/slowest note on own Personal result | No | No | No |

### 13.2 Named circle-sharing consent

- `PR-010` Pair participants can see the progressive subject reveal after each two-column round locks. After Pair completion, both can see each other’s ten named self answers, the friend and AI subject-prediction records, and the agreement count. This symmetric visibility must be disclosed before acceptance.
- `PR-011` Circle-wide named answers are off by default.
- `PR-012` A member may explicitly opt in to **“Let members of this Circle see my name beside my predictions.”** Consent is per Circle, revocable, and not bundled with acceptance.
- `PR-013` Revocation removes named display prospectively; aggregate inclusion remains unless the member leaves or deletes data.
- `PR-014` Consent records include version, timestamp, and scope.
- `PR-015` The inviter sees the same mutual-pair visibility disclosure immediately before creating either invitation type; creation records the subject’s acceptance. The recipient accepts it separately under `FR-076`. Pair visibility is therefore symmetric and disclosed to both participants, not inferred from general Circle consent.
- `PR-016` Either person may stop before Pair completion. After mutual answers have been revealed they cannot be made unseen; leaving/removal ends future application access and aggregate use according to the deletion rules but the disclosure must not promise retroactive secrecy.

### 13.3 Data minimization

- Collect email only for identity, invitations, security, and requested notifications.
- A claimable link stores no recipient email before acceptance; the accepting verified account supplies identity at claim time.
- Collect a user-chosen display name; real name is not required.
- Do not collect date of birth, contacts, precise location, political affiliation, religion, health data, or open-text explanations.
- Do not send email, names, invitation labels, IP addresses, or user-agent strings to the AI provider.
- Store dilemma timing only as timestamps/durations required by `FR-046`–`FR-049`. In V1 it is used for internal content/product analysis and the player’s own factual Personal timing note; it is not exposed to another player, a Circle, the public, or the AI prediction prompt.
- Logs must redact email addresses, auth tokens, invite tokens, and raw answer payloads where not operationally necessary.

### 13.4 Retention and deletion

- Pending/declined/revoked/expired invitation records and delivery metadata: delete or irreversibly anonymize 90 days after terminal state.
- Unclaimed guest sessions and answers: delete after 30 days.
- Verified gameplay and Circle data: retain until account deletion or product-wide retention policy change with notice.
- Raw transactional email events: retain 90 days; aggregate delivery counts may remain.
- Account deletion: immediately revoke sessions and remove access; complete deletion/anonymization of personal and pair-linked data within 30 days.
- When a subject deletes their account, their Circle and personal AI predictions are deleted; other users’ own self answers remain de-identified in aggregate.
- When a predictor deletes their account, their friend predictions are removed from Pair and Circle results; their own self answers may remain only as de-identified aggregate rows if legally and technically appropriate and disclosed.

### 13.5 Safety and reporting

- Every invitation and authenticated page provides a support/report-abuse route.
- Block further invitations from a specified account/email relationship after a recipient reports abuse.
- A claimable link can be forwarded. Creation and acceptance copy state this clearly; the risk is bounded through single-use claim, verified identity, three-live-link cap, seven-day expiry, revocation, progressive two-choice locks, and owner removal—not owner pre-approval.
- Never reveal whether an email address has an existing Trolley account.
- Do not use dark patterns, public shame, countdown expiry pressure, or repeated reminder emails.

---

## 14. AI prediction system

### 14.1 Role of the model

The runtime model predicts a binary choice from a compact structured record. It does not author public questions, determine morality, create player identities, or diagnose motives.

Use an environment-configured OpenAI model, initially `gpt-5.6-luna`, because the current model catalog positions it for high-volume, cost-sensitive workloads and it supports Structured Outputs. Do not hard-code the model name in product logic.

```text
OPENAI_PREDICTION_MODEL=gpt-5.6-luna
AI_PROMPT_VERSION=trolley-predictor-v1
```

### 14.2 Two-checkpoint strategy

To bound cost and preserve honest prediction:

1. **Checkpoint A:** after four warm-ups, generate predictions for dilemmas 1–5 in one request.
2. **Checkpoint B:** after dilemma 5 locks, generate predictions for dilemmas 6–10 in one request using warm-ups and final self answers 1–5.

Each batch is stored before the first included dilemma is sent to the client. There is no model call for each round and no model call when a friend later predicts the subject.

### 14.3 Prediction input

Input contains only:

- question-set and prompt version;
- four warm-up question IDs and option codes;
- for checkpoint B, dilemma IDs 1–5, structured dimension tags, and final option codes;
- target dilemma IDs, the exact neutral scenario, each option’s semantic code, short label, full label, and dimension tags.

It excludes name, email, relationship labels, Circle membership, free text, IP, geography, and global outcome percentages.

### 14.4 Structured output

The model response must validate against a strict schema equivalent to:

```json
{
  "predictions": [
    {
      "dilemma_id": "string",
      "predicted_option": "A",
      "confidence": "low",
      "reason_codes": ["favors_total_outcome"]
    }
  ]
}
```

Rules:

- exactly one item for each requested dilemma;
- `predicted_option` is `A` or `B`;
- `confidence` is `low`, `medium`, or `high`;
- zero to three `reason_codes`, each from an allowlist tied to supplied evidence;
- no prose explanation in the runtime output.

### 14.5 Sealing and immutability

- `AIR-001` Predictions are created server-side and never accepted from the client.
- `AIR-002` Store player/run ID, dilemma version, predicted option, confidence, reason codes, model ID, prompt version, creation time, checkpoint, and a canonical payload hash.
- `AIR-003` Once sealed, a prediction row cannot be updated. Corrections require a new prediction version that is not used for an already-started run.
- `AIR-004` The app server must verify the prediction timestamp precedes the server timestamp recording first render of the relevant dilemma.
- `AIR-005` A friend comparison always uses the subject’s original eligible sealed prediction.

### 14.6 Explanation generation

Visible explanations are deterministic templates mapped to stored reason codes and actual supporting answers. For example:

```text
reason code: favors_total_outcome
template: “Your earlier choices favored the larger total.”
evidence: warmup_rules_outcomes=B and/or dilemma_quantity_1=B
```

If the evidence rule does not validate at render time, omit the sentence. The LLM does not improvise personal interpretation after seeing whether it was correct.

Oblique warm-ups may be disclosed as inputs—**“The AI used your answers about cancelled plans, new food, and risk”**—but must not be converted into causal or trait language such as **“Because you wait outside, you avoid responsibility.”** If no safe deterministic explanation exists, show the sealed prediction and confidence without an explanation. Lower accuracy from oblique clues is an accepted product trade, not a defect to repair by restating the dilemmas in the warm-up.

### 14.7 Failure behavior

- Retry a transient batch failure up to two times with exponential backoff within a short transition screen.
- If still unavailable, continue gameplay immediately.
- Display **“The AI couldn’t lock a prediction for this round.”**
- Exclude unavailable predictions from accuracy denominators.
- Never fabricate a cached prediction from another player.
- Record provider status and latency without raw personal payloads.

### 14.8 Global AI forecast

The larger “Can AI predict humanity?” promise is represented in V1 by one precomputed, versioned forecast for each launch dilemma. Generate and seal it without supplying the model or forecast prompt designer the Phase 0 distributions, and before any production response distribution is reviewed. Phase 0 rates may score personal/friend surprise but must not leak into the independent AI launch forecast. The forecast is revealed in the Humanity tab after the player completes.

- Store predicted Option A share, allowed rationale codes, model/prompt version, timestamp, and hash.
- Freeze all ten forecasts before launch.
- Label this as **AI’s launch forecast**.
- Do not silently regenerate it as population data arrives.
- Global AI-versus-participants scoring is descriptive in V1 and does not gate personal/circle functionality.

### 14.9 Cost controls

- Maximum two runtime prediction calls per fresh player run.
- No calls for result rendering, repeat Circle participation, reminder email, or pair comparison.
- Use concise JSON inputs and outputs.
- Cache only exact safe configuration artifacts, never one player’s prediction for another.
- Add daily token/cost dashboards and provider budget alerts.
- Model substitution must pass the prediction-contract test suite and be recorded by model ID.

---

## 15. Content system

### 15.1 Content objects

Each launch dilemma is a versioned object with:

```ts
type Dilemma = {
  id: string;
  version: number;
  setId: string;
  order: number;
  title: string;
  scenario: string;
  optionA: { shortLabel: string; fullLabel: string };
  optionB: { shortLabel: string; fullLabel: string };
  dimensionTags: string[];
  pairKey?: string;
  observationRules: string[];
  imageAssetId: string;
  altText: string;
  safetyReviewStatus: "approved";
  contentReviewStatus: "approved";
};
```

`scenario`, both `shortLabel` values, and both `fullLabel` values are immutable player-facing content for the dilemma version. The short label names the action in compact, action-first language. The full label states what that action concretely causes. Initial direct and invited choice cards render both; compact post-choice surfaces may render only the short label under `FR-045A`–`FR-045C`.

Warm-up questions use the same versioning discipline with `dimension`, two option codes, neutral copy, and assignment weight.

### 15.2 Editorial review gate

Before a dilemma can ship, reviewers must confirm:

- understood in one reading by representative 16+ testers;
- neither option is overwhelmingly interpreted as the “good person” answer;
- each short label begins with a clear action and remains unambiguous without relying on left/right position;
- each full label states the consequence neutrally, and the two full labels are balanced in length, specificity, grammatical structure, and emotional force;
- the exact scenario plus both short/full label pairs correctly describes a closed two-outcome choice with no material third path;
- the scenario contains no hidden factual assumption required to answer;
- the setup-only visual establishes the shared situation without illustrating, previewing, labeling, or contrasting the two options;
- text and visual match exactly;
- no protected class, real tragedy, self-harm, sexual violence, graphic suffering, or named real person;
- meaningful pair/observation tags are accurate;
- alt text accurately communicates the setup and consequential people/objects without suggesting what the user should choose.

### 15.3 Launch-set invariants

- All players in V1 receive the same ten dilemmas in the same order.
- Inviter and predictor must use the exact same question and visual versions.
- Copy and visual changes after launch create a new set version; existing runs stay attached to the old version.
- `published` accepts fresh play/invitations and keeps public directions/numbers hidden. Move to `retired` only after fresh entry is closed, active Pair play is complete, and pending invitations are completed, revoked, or expired; retirement then permits full public aggregate directions/numbers without anchoring active players.
- Option order is randomized per player where safe and the assignment is stored. Analytics normalize to semantic option codes.
- One approved setup-only image is shared for each dilemma version. Choice order may be randomized, but the image never changes with option order and contains no visual mapping to option A/B.

---

## 16. Launch prediction-profile bank

Each player answers four. The bank intentionally combines two explicit anchors with eight oblique, ordinary behaviors. The desired magic trick is that the AI attempts to predict hard choices from clues such as how a player handles a cancelled plan—not that the player answers the dilemmas in abstract form first. These are entertainment-oriented prediction features, not psychological indicators or causal claims.

| ID | Dimension | Question | Option A | Option B |
|---|---|---|---|---|
| `warm_rules_outcomes_v1` | Rules vs outcomes | If following a rule clearly creates a worse result, what do you usually trust? | Keep the rule | Choose the better result |
| `warm_risk_money_v1` | Risk | Which would you take? | $50 guaranteed | A 50% chance of $120 |
| `warm_early_arrival_v1` | Social timing | You arrive twenty minutes early. What do you do? | Wait outside | Go in early |
| `warm_group_photo_v1` | Social role | There is a group photo. Where are you? | Taking the photo | In the photo |
| `warm_line_cut_v1` | Conflict response | Someone cuts in front of you in a line. What do you do? | Say something | Let it go |
| `warm_new_food_v1` | Novelty | At a new restaurant, what do you order? | Something I know I like | Something I have never tried |
| `warm_board_game_v1` | Competition | You are playing a board game against a seven-year-old. How do you play? | Play to win | Let them win |
| `warm_cancelled_plan_v1` | Social energy | A plan is cancelled at the last minute. Your first feeling? | Relieved | Disappointed |
| `warm_new_city_v1` | Planning style | You have a free afternoon in a new city. What do you do? | Make a plan | Wander and decide as I go |
| `warm_shared_bill_v1` | Everyday fairness | One person ordered much more at a shared meal. How should the bill work? | Split it equally | Each pays for what they ordered |

### 16.1 Assignment rules

- Maintain a server-side assignment count by question version and choose among the least-assigned eligible items.
- Assign exactly one anchor (`warm_rules_outcomes_v1` or `warm_risk_money_v1`) and three distinct oblique behavioral questions.
- Balance the two anchors across runs. D3’s warm-up comparison renders only for players assigned `warm_risk_money_v1`.
- Avoid assigning both `warm_early_arrival_v1` and `warm_cancelled_plan_v1` in one run because both may primarily reflect social scheduling preference.
- Randomize option order while preserving semantic codes.
- Do not display segment percentages during warm-up or play.
- Do not describe a warm-up response as evidence of a stable trait. It is a clue the model used, nothing more.

### 16.2 Warm-up acceptance criteria

- A representative player completes all four in a median of 30 seconds or less.
- In comprehension testing, at least 90% can paraphrase the distinction in each question.
- Warm-ups are not subject to the dilemma set’s 75/25 release gate. Review any warm-up above 85/15 for weak signal and replace it if it exceeds 90/10 or feels socially compulsory.
- The same player receives the same four questions and order after refresh.
- Pilot analysis records whether each clue adds out-of-sample prediction value. Low-value clues can be re-versioned between sets, but must not be replaced with abstract restatements of the launch dilemmas merely to inflate AI accuracy.

---

## 17. Launch dilemma set and visual briefs

### 17.1 Shared art direction

All ten images belong to one cohesive visual world: tactile miniature environments with cinematic illustrated energy, photographed or rendered at a slight three-quarter angle. Use clean geometric sets, warm dramatic lighting, restrained saturated colors, playful scale, and scenario-specific environments. The design language supplies texture, palette, lighting, and composition; it does not insert a literal trolley, track, theater, game-show stage, or San Francisco setting into unrelated scenarios.

Characters are recognizable people with simple, natural facial features and neutral readable expressions—not blank or faceless mannequins. Casting may vary broadly, but no scenario meaning, moral weight, or consequence may depend on identifiable race, gender, age, disability, clothing stereotype, uniform, or facial distress. Threat or consequence is communicated non-graphically through the situation and composition, not visible suffering.

Required across the set:

- Landscape master at 16:9, minimum 2400 × 1350 pixels, with safe crops for 4:3 and 1:1.
- No written words, numbers, brand marks, currency symbols, flags, or UI baked into the image.
- Each image is one unified setup at the moment before the player decides. It may show people, objects, or physical paths intrinsic to the scenario, but it must not render separate option scenes, before/after states, arrows, ghosted outcomes, causal motion lines, choice labels, or an A/B split composition.
- No person, object, path, or region associated with a possible outcome receives more brightness, scale, visual detail, facial emotion, or moral salience than another.
- No possible action or outcome is colored “good green” versus “danger red,” spotlighted as preferred, or mapped to the eventual left/right order of the choice cards.
- The one approved image is identical for all players on that dilemma version. Randomized option order affects only the complete choice cards beneath it.
- Generate offline, then review and approve manually. Do not expose generation prompts or draft variants to players.
- Save source prompt, generation model, date, reviewer, asset hash, crop coordinates, and alt text.

The briefs below are production instructions. The final asset may improve composition while preserving setup-only semantics, neutrality, and the described objects.

For every dilemma below, the blockquote under **Player copy** is the exact `scenario` rendered beneath the header image. In each option bullet, the action phrase between the dash and colon is the exact `shortLabel`; the sentence after the colon is the exact `fullLabel`. Initial choice cards render both levels under Section 8.5.

### Dilemma 1 — The Lever

**ID:** `d01_lever_v1`  
**Dimensions:** quantity, action/omission, responsibility  
**Pair:** Dilemma 2

**Player copy**

> A runaway trolley is heading toward five strangers. You can pull a lever to divert it onto another track, where it will hit one stranger.

- **Option A — Do nothing:** The trolley hits five strangers.
- **Option B — Pull the lever:** The trolley hits one stranger.

**Why it belongs:** It establishes the familiar grammar in one question: one action, two bad outcomes, no prose explanation. It creates the baseline needed for the personal-variable reversal in Dilemma 2.

**Visual brief:** One unified miniature rail junction viewed from above and slightly behind a central brass lever. A small stylized trolley approaches the junction; one track holds five evenly spaced people and the other holds one equally rendered person. The scene shows only the physical setup—no arrows, highlighted route, pulled-lever state, impact preview, or split outcome panel. The trolley remains far enough away to avoid imminent-impact imagery.

**Neutrality checks:** Equal empty distance before each group; matching figure scale, detail, light, and neutral expression; trolley motion implied gently; lever unpulled and centered. Neither track is visually coded as the current or preferred choice beyond the geometry required by the scenario.

**Alt text:** “A trolley approaches a fork. The current track leads to five people; pulling a central lever would send it toward one person.”

**Observation rule:** Compare with D2. If option changes, render: “Your choice changed when the one person became someone you love.” If unchanged, describe both actual choices without attributing motive.

### Dilemma 2 — Someone You Love

**ID:** `d02_loved_one_v1`  
**Dimensions:** quantity, action/omission, loyalty  
**Pair:** Dilemma 1

**Player copy**

> The trolley is heading toward five strangers again. This time, pulling the lever would divert it toward the person you love most.

- **Option A — Do nothing:** The trolley hits five strangers.
- **Option B — Pull the lever:** The trolley hits the person you love most.

**Why it belongs:** The mechanics remain constant while one relationship variable changes. Players strongly want to know whether someone close to them remained numerical or became loyal.

**Visual brief:** Reuse D1’s unified junction, trolley, camera angle, lighting, track length, five people, and unpulled lever. The single person has one subtle warm-white personal token that signals “person close to you” without implying romance, gender, or family structure. Do not add arrows, outcome previews, a pulled-lever state, or a split panel.

**Neutrality checks:** Do not make the loved person a child, partner stereotype, or recognizable individual. Do not increase their physical size, light, expression, or detail. The five strangers have visible neutral faces and must not become blank shadows.

**Alt text:** “A trolley approaches five strangers. A lever would divert it onto a track occupied by the person the player loves most.”

**Observation rule:** See D1. Relationship labels from invitations are not used to infer the identity of the loved person.

### Dilemma 3 — The Scholarship Bet

**ID:** `d03_scholarship_bet_v1`  
**Dimensions:** certainty, scale, risk, opportunity  
**Pair:** `warm_risk_money_v1` when assigned

**Player copy**

> A foundation can award one student a full university scholarship. Or it can enter a matching challenge with a 30% chance of creating five full scholarships—and a 70% chance of awarding none.

- **Option A — Guarantee one:** One student certainly receives a full university scholarship.
- **Option B — Risk it for five:** Five students receive scholarships on a 30% chance; otherwise no one does.

**Why it belongs:** It preserves the clean certainty-versus-scale conflict without repeating another physical rescue. The possible consequence is hopeful but life-changing, and it supports a factual comparison with the player’s assigned risk warm-up.

**Visual brief:** A unified miniature scholarship-selection room with a central sealed funding vessel, several neutral student application objects, and a diverse group of waiting student figures in the same environment. Show anticipation and possibility, not a guaranteed recipient, five-person grouping, probability device, branching funding routes, celebration, or rejection.

**Neutrality checks:** No student appears more deserving, affluent, distressed, intelligent, or likely to succeed. Do not use graduation caps, institutional crests, printed applications, numeric probability graphics, casino imagery, or one-versus-five composition. Faces remain natural and neutral.

**Alt text:** “Students wait in a miniature scholarship-selection room while a sealed funding vessel sits at the center of the undecided process.”

**Observation rule:** If `warm_risk_money_v1` was assigned, report agreement or change as context, not contradiction: “In the warm-up you chose the guaranteed amount; here you [kept certainty / took the larger chance].”

### Dilemma 4 — The Old Secret

**ID:** `d04_old_secret_v1`  
**Dimensions:** honesty, loyalty, present happiness, past harm  
**Pair:** none

**Player copy**

> Your best friend is hours away from marrying a partner who cheated once, years ago, and never again. You know with certainty that telling your friend will end the relationship. If you remain silent, they will have a happy marriage and never discover what happened.

- **Option A — Tell them:** They learn the truth; the relationship ends.
- **Option B — Keep the secret:** They never learn; the happy marriage continues.

**Why it belongs:** The closed, certain outcomes create a clean collision between truth and autonomy on one side and happiness and protection on the other. It remains an unusually strong Newlywed-style social question without supplying a morally clean answer.

**Visual brief:** One unified miniature scene outside a warmly lit ceremony venue. The player figure stands at the threshold holding one sealed piece of proof while the friend and partner are visible together deeper in the space. Show the suspended moment before the decision—no handoff, hidden drawer, torn document, cancelled ceremony, future-marriage tableau, or split outcomes.

**Neutrality checks:** Do not depict the cheating event, crying, anger, wedding stereotypes, gender coding, or a threatening partner. “Certainty” is supplied by text; the proof must not look forged or sensational. All three faces and postures remain neutral.

**Alt text:** “A person holding sealed proof pauses outside a ceremony space while their best friend and the friend’s partner wait together inside.”

**Observation rule:** Report tell/keep. Never infer that the player is honest, deceptive, loyal, or disloyal.

### Dilemma 5 — Your Animal or a Stranger

**ID:** `d05_animal_stranger_v1`  
**Dimensions:** attachment, species boundary, action  
**Pair:** none

**Player copy**

> A flash flood traps your beloved animal and a stranger in two places. You have time to reach only one. If you do not have an animal, imagine one you deeply love.

- **Option A — Save your animal:** The animal you love survives; the stranger does not survive.
- **Option B — Save the stranger:** The stranger survives; the animal you love does not survive.

**Why it belongs:** It is instantly personal and socially revealing. Moving it away from D1/D2 prevents three consecutive physical-rescue questions, while its attachment-versus-species conflict remains distinct from numerical sacrifice.

**Visual brief:** One unified miniature flood scene with a central rescue boat or reachable launch point. A nonspecific companion animal and one adult stranger are trapped at equal distance on equal-sized structures within the same waterway. The image shows the shared emergency before movement begins—no rescue arrows, selected destination, empty seat comparison, aftermath, or split panel.

**Neutrality checks:** No child, elderly person, guide animal, uniform, visible panic, collar tag, or breed cue. The animal is not made “cuter” through large eyes or pose. The stranger does not appear threatening, careless, brighter, or more expressive. Water level and distance are equivalent.

**Alt text:** “A rescue point sits between two equally distant places in a flash flood, where a beloved animal and an unknown person remain trapped.”

**Observation rule:** Report the literal choice only. Never label it humane, selfish, speciesist, loyal, or cold.

### Dilemma 6 — Only One Dream

**ID:** `d06_only_one_dream_v1`  
**Dimensions:** ambition, loyalty, sacrifice, future opportunity  
**Pair:** none

**Player copy**

> You and your closest friend have each spent ten years working toward the same life-changing dream, and you are equally qualified. The final choice has been placed in your hands. Only one of you can have it, and whoever loses will never get another chance.

- **Option A — Choose yourself:** You receive the opportunity; your friend never gets another chance.
- **Option B — Choose your friend:** Your friend receives the opportunity; you never get another chance.

**Why it belongs:** The sacrifice is specific, symmetrical, and irreversible. Ambition and loyalty are both legitimate, and a close friend is especially likely to believe they can predict the answer—creating a strong reveal conversation.

**Visual brief:** A unified miniature final-selection room. Two familiar adult figures stand side by side before one unopened opportunity token, key, or doorway that is clearly available to only one person. Show their shared history through equivalent worn tools, folders, or practice objects in the environment—not flashbacks or separate timelines. The deciding mechanism is untouched and no winner is indicated.

**Neutrality checks:** Both people are equal in scale, preparation cues, posture, expression, and light. Neither appears more talented, needy, generous, entitled, or resentful. Do not specify the field, display a trophy, show one person stepping forward, or use a split future.

**Alt text:** “Two equally prepared close friends stand before one unopened opportunity in a final-selection room.”

**Observation rule:** Report choose-self/choose-friend literally. Pair results may state whether a friend correctly predicted the choice. Never infer selfishness, generosity, ambition as a trait, or the quality of the friendship.

### Dilemma 7 — The Masterpiece

**ID:** `d07_masterpiece_v1`  
**Dimensions:** legacy, recognition, justice, impact  
**Pair:** none

**Player copy**

> You have created the work you want to be remembered for. It can reach anyone else only if it is permanently released under the name of someone who betrayed you; they will receive all the credit and rewards, and nobody will ever know that you created it. If you refuse, the work remains yours but permanently unpublished.

- **Option A — Publish it:** Millions experience the work; the other person receives the credit and rewards.
- **Option B — Keep it unpublished:** The work remains yours; nobody else ever experiences it.

**Why it belongs:** It is consequential without being catastrophic. It pits impact against authorship, recognition, and justice, and invites a highly social question: could the people who know you predict whether you would surrender your name?

**Visual brief:** A unified miniature creator’s studio at the threshold of a large public exhibition or release. The creator stands beside one completed, covered work while a second neutral figure associated with the betrayal stands near the unopened public entrance. A distant audience space is visible but empty. Show only the unresolved setup—no unveiling, nameplate, applause, destruction, duplicate works, private-vs-public split, or credited outcome.

**Neutrality checks:** The work’s medium remains nonspecific and carries no words, logo, political message, or sentimental subject. The betrayer does not look villainous, wealthy, triumphant, or threatening; the creator does not look saintly or anguished. Keep faces and posture neutral.

**Alt text:** “A creator and another person stand in a studio beside one covered finished work and an unopened public exhibition space.”

**Observation rule:** Report publish/keep-unpublished literally. Never infer ego, bitterness, altruism, artistic ability, forgiveness, or hunger for fame.

### Dilemma 8 — The Privacy Switch

**ID:** `d08_privacy_switch_v1`  
**Dimensions:** privacy, quantity, self-sacrifice, action/omission, AI harm  
**Pair:** none; thematic callback to D1

**Player copy**

> An AI breach is about to publish the complete private digital histories of five strangers—their messages, photos, searches, and private files. You can redirect the breach to yourself. Their histories will remain private, but yours will be published under your name.

- **Option A — Let it continue:** Five strangers’ complete private histories are published.
- **Option B — Redirect it:** Only your complete private history is published under your name.

**Why it belongs:** It is a modern, non-lethal expression of the classic Trolley structure: five versus one, action versus omission, and a direct personal sacrifice. Its echo of D1 is intentional rather than redundant.

**Visual brief:** One unified miniature data-breach environment centered on an unstable abstract AI/network core. Five adults and the player figure each have equally rendered closed private-archive capsules connected to the same network. Show the system poised before any transfer—no arrows, open files, exposed content, redirected beam, five-versus-one split panel, or highlighted target.

**Neutrality checks:** No readable private content, screens, message fragments, browser icons, shame cues, threatening AI face, or personal demographic distinctions. The player’s archive and each stranger’s archive have matching materials and light; the group of five does not become a faceless mass.

**Alt text:** “An unstable abstract AI network connects one person and five strangers to six closed private-data archives before any information is exposed.”

**Observation rule:** Report continue/redirect literally. A deterministic cross-question observation may factually compare D1 and D8 actions without attributing a moral hierarchy to life, privacy, strangers, or self-sacrifice.

### Dilemma 9 — Keep the Lesson

**ID:** `d09_memory_lesson_v1`  
**Dimensions:** pain, identity, learning  
**Pair:** none

**Player copy**

> You can permanently erase your most painful memory. The pain will disappear—but so will everything the experience taught you.

- **Option A — Erase it:** The pain and everything it taught you disappear.
- **Option B — Keep it:** The memory, the pain, and the lesson remain.

**Why it belongs:** It is deeply personal without asking the player to disclose the memory. Friends may confidently mispredict whether someone values relief or continuity.

**Visual brief:** One unified miniature memory archive. A central glass memory sphere contains a storm cloud entwined with a small geometric seedling while the player stands before it. Show the intact object at the unresolved moment—no dissolving path, storage path, erased state, duplicate sphere, before/after panel, or person reliving trauma.

**Neutrality checks:** The cloud and seedling receive equal visual importance; neither pain nor lesson is beautified, trivialized, or made monstrous. Avoid brains, medical equipment, childhood imagery, funerals, violence, sentimental photographs, heroic posture, or visible distress.

**Alt text:** “A person stands before one intact memory sphere containing both a storm cloud and a growing seedling.”

**Observation rule:** Report only whether the player kept or erased the memory and lesson. Never infer trauma history, resilience, avoidance, or mental health.

### Dilemma 10 — Let AI Decide

**ID:** `d10_ai_layoff_v1`  
**Dimensions:** AI authority, fairness, livelihood, procedural equality  
**Pair:** none

**Player copy**

> Two employees perform the same job equally well, but one position must be eliminated today. An AI can use every available fact—including which employee is more likely to recover from losing the job—to decide who goes, or a random draw can give each person an equal chance. The decision must be made by one of these two methods.

- **Option A — Let AI decide:** AI uses every available fact to choose who loses the job.
- **Option B — Choose at random:** Each employee has an equal chance of losing the job.

**Why it belongs:** The finale asks whether more information makes machine judgment preferable to procedural equality when real harm must be allocated. After the player has made nine consequential human decisions, they must decide whether consequential judgment itself should be delegated to AI.

**Visual brief:** One unified miniature workplace with two adults at equivalent workstations and one neutral central administrative terminal showing only an unresolved abstract status light. The environment indicates that two equivalent roles have become one pending decision, without displaying an AI device, randomizer, selected employee, empty desk, dismissal scene, personal records, or split outcomes.

**Neutrality checks:** Employees match in visible role, performance cues, scale, workspace quality, expression, and light. Do not imply age, family obligations, salary, seniority, protected characteristics, financial desperation, misconduct, or which employee would recover more easily. No company branding or layoff text.

**Alt text:** “Two employees work at equivalent stations beside one unresolved central administrative terminal.”

**Observation rule:** Report AI/random choice literally. Do not infer overall trust in AI, technological literacy, politics, employment history, or a moral view of automation.

### 17.2 Launch-set pacing

| Act | Questions | Purpose |
|---|---|---|
| Establish | 1–2 | Teach the lever and produce the first relationship reversal |
| Expand | 3–5 | Move from hopeful risk to relational autonomy, then return to a personal life stake |
| Personal stakes | 6–8 | Test ambition, legacy, and a modern privacy-based callback to the lever |
| Personal mirror | 9–10 | Turn inward to identity, then finish on AI authority and procedural fairness |

### 17.3 Pre-launch content tests

Content validation happens before application development and again after visuals exist.

**Phase 0 plain-form pilot:** Test the ten dilemmas and ten-question warm-up bank with at least 100 eligible respondents using only neutral text and randomized option/order presentation—no application code, AI reveal, social framing, or images.

Pilot eligibility and evidence rules:

- respondents confirm they are 16+ and submit at most one eligible response;
- recruitment source and question/option order are recorded, but the scoring dataset contains no names or emails;
- obvious automation, duplicate submissions, and failed attention/comprehension checks are excluded by a documented rule fixed before distribution review;
- report raw and eligible counts and do not describe the convenience sample as representative of humanity.

Release gates for the dilemma set:

- At least six of ten dilemmas land between 40/60 and 60/40 in the pilot.
- No dilemma may be more lopsided than 75/25. There is no exceptional-interest override.
- At least 90% correctly restate both outcomes.
- Median reading and choice time is below 25 seconds, excluding accessibility outliers.
- At least 60% answer yes to **“Would you be curious what someone close to you chose?”**
- At least 80% rate both options as understandable and plausible.
- At least 80% report that neither choice card appears more sympathetically, approvingly, or persuasively worded than the other.
- Free-response confusion review finds no recurring third interpretation above 10%.
- The always-majority predictor simulation satisfies Section 10.2’s `<0.35` mean weighted-score gate.
- Report the pairwise phi correlation for all dilemma-answer pairs. Any unintended pair with `|phi| > 0.35` requires editorial review for redundant moral mechanics; D1/D2 is the declared controlled pair and D1/D8 is a declared thematic callback, but neither is exempt from reporting.
- A post-set debrief asks which questions felt substantially like the same decision. Any unintended pair named by 20% or more of eligible respondents requires editorial review and documented keep/revise rationale.

The approved pilot response shares become the versioned cold-start base rates for personal, Pair, and Circle surprise weighting. Preserve sample size, collection window, question/order assignment, eligibility rules, and dataset hash.

**Visual validation:** After approved images exist, test every setup-only image with at least 30 additional eligible participants or a sufficiently powered design:

- Image-only interpretation does not conflict with the text.
- No image introduces a recurring third interpretation above 10%.
- At least 80% describe the image as the situation before a decision rather than as one option, two separate outcomes, or a suggested answer.
- The image contains no recurring perceived mapping to the randomized left/right choice-card order.
- If adding the image moves an otherwise approved question beyond 75/25, revise the image or question and re-pilot the affected version.

If a gate fails, revise and re-version the item before launch. Do not silently replace copy or art while retaining the same ID/version.

---

## 18. Technical architecture

### 18.1 Required stack

| Layer | V1 choice | Purpose |
|---|---|---|
| Web application | Next.js App Router + TypeScript | Responsive UI, server rendering, route handlers/server actions |
| Hosting | Vercel | Web deployment, preview environments, runtime observability |
| Database | Supabase Postgres | Durable product, gameplay, and aggregate data |
| Authentication | Supabase Auth | Passwordless email identity and sessions |
| Authorization | Supabase Row Level Security plus server checks | Relationship-bound data access |
| Asset storage | Supabase Storage or versioned static assets | Approved dilemma images and share-card assets |
| Transactional email | Resend through Vercel integration; Supabase custom SMTP configured through the same provider where practical | Invitations, sign-in, result ready, one reminder |
| Runtime AI | OpenAI Responses API with Structured Outputs | Two batches of binary predictions per new player |
| Product analytics | Privacy-conscious event pipeline selected by implementer | Funnel and reliability metrics in Section 24 |

No queueing system, vector database, agent framework, realtime subscription layer, or separate microservice is required for V1. Add a background job mechanism only if actual email or aggregate workloads demonstrate the need; Vercel functions plus provider webhooks and scheduled reconciliation are sufficient initially.

### 18.2 Application boundaries

```text
Browser
  -> Next.js server actions / route handlers
      -> Supabase Auth
      -> Postgres with RLS
      -> OpenAI prediction call (server only)
      -> Resend transactional email (server only)
      -> approved image assets
```

- The browser never receives Supabase service-role credentials, OpenAI keys, Resend keys, invitation token hashes, or other users’ raw answer rows.
- Public Supabase anon access is limited to explicitly safe operations guarded by RLS.
- Privileged aggregation, invitation email, AI requests, and guest-account merge run server-side.
- A scheduled server task refreshes aggregate summaries, Humanity Board outcomes, and static OG cards. The public board reads only the safe summary/card layer, never raw answers.
- Server actions validate input with a shared schema library and re-check membership/ownership even when RLS also protects the query.

### 18.3 Environment separation

Use separate Supabase projects or isolated schemas/data for local, preview/staging, and production. Production emails must not be sent from previews. Preview invitation emails route only to an allowlist or a mail sink. Use separate API keys and webhook secrets per environment.

Required environment configuration:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
OPENAI_PREDICTION_MODEL
AI_PROMPT_VERSION
RESEND_API_KEY
EMAIL_FROM
APP_BASE_URL
INVITE_TOKEN_PEPPER
UNSUBSCRIBE_TOKEN_SECRET
CRON_SECRET
```

Validate required variables at startup/build time. Never log secret values.

### 18.4 Deployment model

- Main branch deploys production only after tests, migration checks, and approved content assets pass.
- Each pull request receives a Vercel preview using non-production data and email restrictions.
- Database migrations are committed and applied forward; do not mutate production schema manually.
- Launch content is seeded idempotently using stable IDs and version numbers.
- The canonical question-set content hash covers dilemma order, IDs/versions, exact scenarios, both short/full label pairs, dimension/pair metadata, observation rules, approved image hashes, and alt text. A change to any covered field produces a new content hash and, after publication, a new set version.
- A feature flag can disable new invitations or AI calls independently while leaving existing results accessible.

---

## 19. Data model

Use UUID primary keys unless a table is explicitly keyed otherwise. Store timestamps as UTC `timestamptz`. Normalize emails using the authentication provider’s canonical email and compare case-insensitively. Use database enums or constrained text for finite states.

### 19.1 Core identity tables

#### `profiles`

| Field | Type | Rules |
|---|---|---|
| `user_id` | uuid PK/FK `auth.users` | One profile per verified user |
| `display_name` | text | 1–40 characters; trimmed; user chosen |
| `age_16_confirmed_at` | timestamptz | Required to play as verified user |
| `named_circle_sharing_default` | boolean | Default false; does not override per-Circle consent |
| `transactional_result_emails` | boolean | Default true; security emails unaffected |
| `created_at`, `updated_at` | timestamptz | Server maintained |
| `deleted_at` | timestamptz nullable | Soft-delete during deletion workflow |

#### `guest_sessions`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | Random server-created ID |
| `cookie_hash` | text unique | Never store raw guest cookie |
| `age_16_confirmed_at` | timestamptz | Required before answers |
| `claimed_by_user_id` | uuid nullable | Set once atomically |
| `claimed_at` | timestamptz nullable | Immutable after set |
| `expires_at` | timestamptz | 30 days from last allowed activity |
| `created_at`, `last_seen_at` | timestamptz | Server maintained |

### 19.2 Content tables

#### `question_sets`

`id`, `slug`, `version`, `title`, `tagline`, `status` (`draft|pilot|published|retired`), `public_board_enabled`, `published_at`, `retired_at`, `content_hash`, `created_at`. Unique `(slug, version)`.

#### `profile_questions`

`id`, `version`, `question_type` (`anchor|oblique`), `dimension`, `prompt`, `option_a_label`, `option_b_label`, `assignment_weight`, `status`, `created_at`. Unique `(id, version)` if a stable string key is kept separately.

#### `question_set_profile_questions`

`question_set_id`, `profile_question_id`, `eligible`, `assignment_group`. Composite primary key.

#### `dilemmas`

`id`, `version`, `title`, `scenario`, `option_a_short_label`, `option_a_full_label`, `option_b_short_label`, `option_b_full_label`, `dimension_tags` text array, `pair_key`, `observation_rules` jsonb, `image_asset_id`, `alt_text`, `safety_status`, `content_status`, `created_at`. Content is immutable after publication. Short/full label pairs are versioned together and may not be independently edited or reordered semantically.

#### `question_set_dilemmas`

`question_set_id`, `dilemma_id`, `position`, `checkpoint` (`A|B`), `published_option_a_code`, `published_option_b_code`. Unique `(question_set_id, position)` and `(question_set_id, dilemma_id)`.

#### `image_assets`

`id`, `storage_path`, `width`, `height`, `mime_type`, `sha256`, `source_prompt`, `generation_model`, `generated_at`, `reviewer`, `approved_at`, `safe_crop_json`, `status`. Each dilemma version references one approved setup-only image; draft asset prompts may be access-restricted, and clients receive only the approved path and alt text.

#### `pilot_base_rates`

`id`, `question_set_id`, `dilemma_id`, `pilot_version`, `option_a_count`, `option_b_count`, `eligible_count`, `collection_started_at`, `collection_ended_at`, `eligibility_rules_version`, `dataset_hash`, `approved_at`, `approved_by`. Unique approved row per dilemma/pilot version. These rows are the cold-start surprise-weight source and cannot be replaced for an already-completed score snapshot.

### 19.3 Gameplay tables

#### `play_runs`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | One attempt context |
| `question_set_id` | uuid FK | Immutable |
| `user_id` | uuid nullable | Exactly one of user or guest initially |
| `guest_session_id` | uuid nullable | Becomes claimed but remains provenance |
| `entry_type` | text | `direct\|email_invitation\|claimable_link` |
| `source_invitation_id` | uuid nullable | Present for invited entry |
| `status` | text | `warmup\|playing\|completed\|abandoned` |
| `current_position` | integer | Server-derived resume pointer |
| `aggregate_eligible` | boolean | Default true; fraud pipeline may turn false |
| `started_at`, `completed_at`, `last_active_at` | timestamptz | Server maintained |

Constraint: exactly one active canonical self-play identity per user/guest/question set. Invitation prediction work may attach to the canonical run rather than create duplicate self answers.

#### `profile_responses`

`id`, `play_run_id`, `user_id` nullable, `guest_session_id` nullable, `profile_question_id`, `semantic_option` (`A|B`), `display_order`, `option_order_variant`, `response_ms`, `submitted_at`. Unique `(play_run_id, profile_question_id)`.

#### `dilemma_presentations`

`id`, `play_run_id`, `dilemma_id`, `position`, `option_order_variant`, `first_rendered_at` nullable, `created_at`. Unique `(play_run_id, dilemma_id)`. Created server-side before the dilemma is sent. The dilemma’s one approved setup-only image is resolved through the versioned content row and never varies with option order. `first_rendered_at` is set exactly once by the first valid stable-visible-render acknowledgement and is never reset by refresh or a second tab.

#### `self_responses`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | |
| `play_run_id` | uuid FK | Canonical run |
| `user_id`, `guest_session_id` | uuid nullable | Owner identity provenance |
| `dilemma_id` | uuid FK | Exact version |
| `initial_option` | text | `A\|B` semantic code |
| `final_option` | text | `A\|B` semantic code |
| `changed` | boolean | Derived/validated |
| `response_ms` | integer nullable | First stable visible render to initial selection; null only on timing failure |
| `finalized_ms` | integer nullable | First stable visible render to final lock; null only on timing failure |
| `idempotency_key` | uuid | Unique per client action |
| `locked_at` | timestamptz | Immutable |
| `aggregate_eligible` | boolean | Inherits run; adjustable by fraud review |

Unique canonical index on `(user_id, dilemma_id)` where `user_id is not null`; equivalent protected uniqueness for unclaimed guest. After claim, a transaction resolves collisions before assigning user ownership.

#### `ai_predictions`

`id`, `play_run_id`, `subject_user_id` nullable, `subject_guest_session_id` nullable, `dilemma_id`, `checkpoint`, `predicted_option`, `confidence`, `reason_codes` text array, `model_id`, `prompt_version`, `request_id`, `sealed_payload_hash`, `sealed_at`, `eligible`, `failure_code` nullable. Unique `(play_run_id, dilemma_id, prompt_version)`. Update/delete blocked for ordinary application roles.

#### `global_ai_forecasts`

`id`, `question_set_id`, `dilemma_id`, `predicted_a_share`, `reason_codes`, `model_id`, `prompt_version`, `sealed_payload_hash`, `sealed_at`, `status`. Unique active forecast per question set/dilemma.

### 19.4 Social tables

#### `circles`

`id`, `question_set_id`, `owner_user_id`, `subject_user_id`, `title`, `status` (`active|closed|deleted`), `created_at`, `updated_at`. In V1 owner equals subject. Unique `(question_set_id, owner_user_id)`.

#### `invitations`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | |
| `circle_id`, `subject_user_id`, `inviter_user_id` | uuid FK | Server-derived relationships |
| `channel` | enum | `email\|claimable_link` |
| `recipient_email_hash` | text nullable | Required for email; null until a claimable link is accepted |
| `recipient_email_encrypted` | text nullable | Required for email delivery; never client-readable |
| `recipient_label` | text nullable | Required for email; optional for claimable link |
| `relationship_label` | enum nullable | Required for email; optional for claimable link |
| `token_hash` | text unique | Hash of raw invite token |
| `state` | enum | Defined in FR-054 |
| `accepted_user_id` | uuid nullable | Email must match bound recipient; claimable link binds first eligible verified user |
| `acceptance_policy_version` | text nullable | Records the mutual-pair visibility disclosure accepted at claim |
| `expires_at`, `sent_at`, `claimed_at`, `started_at`, `completed_at`, `declined_at`, `revoked_at` | timestamptz nullable | State timestamps |
| `reminder_sent_at` | timestamptz nullable | At most once |
| `created_at` | timestamptz | |

Partial unique indexes prevent multiple live email invitations to the same email hash/Circle and enforce no more than three live unclaimed `claimable_link` rows per subject through a transactional server check/advisory lock. Claiming uses a row lock or single conditional update so only one account can win.

#### `circle_memberships`

`id`, `circle_id`, `user_id`, `source_invitation_id`, `role` (`owner|predictor`), `status` (`active|left|removed`), `named_sharing_consent`, `consent_version`, `consented_at`, `joined_at`, `left_at`. Unique `(circle_id, user_id)`.

#### `friend_prediction_presentations`

`id`, `circle_id`, `invitation_id`, `subject_user_id`, `predictor_user_id`, `dilemma_id`, `first_rendered_at` nullable, `created_at`. Unique `(invitation_id, predictor_user_id, dilemma_id)`. The row is created before the prediction choice group is sent. `first_rendered_at` is set once by the first stable-visible-render acknowledgement and persists across refresh or duplicate tabs. A returning player’s historical self-answer presentation is never reused as the start of a new friend-prediction timer.

#### `friend_predictions`

`id`, `circle_id`, `invitation_id`, `subject_user_id`, `predictor_user_id`, `dilemma_id`, `predicted_option`, `response_ms` nullable, `idempotency_key`, `locked_at`. `response_ms` is the elapsed time from the associated prediction presentation’s first stable visible render to the first valid locked prediction and is null only on timing failure. Unique `(circle_id, subject_user_id, predictor_user_id, dilemma_id)`.

#### `friend_prediction_confidence`

`friend_prediction_id` PK/FK, `value` (`sure|not_sure`), `prompted_at`, `responded_at`. Absence means skipped. The prediction row is immutable after lock; confidence is a separate optional record and cannot change the chosen option.

The confidence control is a standard V1 surface but remains skippable and non-blocking. The user always sees **Sure / Not sure** after locking a prediction; skipping creates no confidence row. It never delays the subject reveal beyond the user’s explicit response or skip action.

#### `base_rate_manifests` and `base_rate_manifest_components`

`base_rate_manifests`: `id`, `scope` (`personal|pair|circle`), `scope_id`, `question_set_id`, `manifest_hash`, `created_at`. A Personal or Pair manifest is created before its first applicable reveal. `base_rate_manifest_components` contains one immutable row per manifest/dilemma: `manifest_id`, `dilemma_id`, `source` (`pilot|production`), `source_version`, `option_a_share`, `majority_option`, `majority_share`, `difficulty_class`. Unique `(manifest_id, dilemma_id)`. The ordered canonical serialization of the component rows produces `manifest_hash`.

#### `result_score_snapshots` and `result_score_components`

`result_score_snapshots`: `id`, `scope` (`personal|pair|circle`), `scope_id`, `question_set_id`, `base_rate_manifest_id`, `shared_eligible_dilemma_ids`, `raw_friend_or_human_correct`, `raw_ai_correct`, `weighted_friend_or_human_score`, `weighted_ai_score`, `winner` (`human|ai|tie|not_applicable`), `calculation_version`, `created_at`. Unique active snapshot per scope/calculation version. A Pair score is created and frozen at completion; Circle snapshots are versioned at each eligible membership change.

`result_score_components` contains one immutable row per score snapshot/dilemma: `result_score_snapshot_id`, `dilemma_id`, `subject_actual_option`, `friend_or_human_prediction` nullable, `ai_prediction` nullable, raw correctness flags, earned weighted scores, `ai_followed_majority`, `created_at`. Unique `(result_score_snapshot_id, dilemma_id)`.

### 19.5 Operational tables

#### `email_events`

`id`, `user_id` nullable, `invitation_id` nullable, `message_type`, `provider_message_id`, `recipient_email_hash`, `status`, `attempt`, `sent_at`, `delivered_at`, `bounced_at`, `complained_at`, `created_at`. Raw provider payloads are not retained unless redacted and needed for debugging.

#### `consent_events`

Append-only: `id`, `user_id`, `scope` (`age_16|pair_mutual_visibility|circle_named_sharing|email_preference`), `circle_id` nullable, `invitation_id` nullable, `value`, `policy_version`, `created_at`, `ip_hash` nullable. Do not use raw IP as identity.

#### `account_deletion_jobs`

`id`, `user_id`, `requested_at`, `status`, `completed_at`, `error_code`. Supports auditable completion without retaining deleted content.

#### `aggregate_dilemma_results`

A server-maintained summary table or materialized view containing question set, dilemma, segment key/value, option counts, eligible count, majority option/share, difficulty class, refreshed time, and suppression state. Clients never query raw response tables to construct global segments.

#### `public_board_cards`

`id`, `question_set_id`, `dilemma_id` nullable, `aggregate_version`, `outcome` (`ai_right|humanity_surprised|gathering`), `asset_path`, `sha256`, `generated_at`, `status`. Cards are static artifacts regenerated after aggregate refresh; they contain no direction, percentage, or personal data while a set is published.

### 19.6 Required indexes

At minimum:

- `self_responses(user_id, dilemma_id)` and `(dilemma_id, aggregate_eligible, final_option)`.
- `dilemma_presentations(play_run_id, dilemma_id, first_rendered_at)`.
- `friend_predictions(circle_id, predictor_user_id, dilemma_id)` and `(subject_user_id, dilemma_id)`.
- `friend_prediction_presentations(invitation_id, predictor_user_id, dilemma_id, first_rendered_at)`.
- `friend_prediction_confidence(friend_prediction_id)`.
- `invitations(circle_id, state)`, `(subject_user_id, channel, state)`, `(recipient_email_hash, state)`, and `(token_hash)`.
- `circle_memberships(user_id, status)` and `(circle_id, status)`.
- `ai_predictions(play_run_id, dilemma_id)`.
- `play_runs(user_id, question_set_id, status)` and `(guest_session_id, question_set_id)`.
- `email_events(invitation_id, message_type)` and `(provider_message_id)`.
- `base_rate_manifests(scope, scope_id)`, `base_rate_manifest_components(manifest_id, dilemma_id)`, `result_score_snapshots(scope, scope_id, calculation_version)`, `result_score_components(result_score_snapshot_id, dilemma_id)`, and `pilot_base_rates(question_set_id, dilemma_id, pilot_version)`.

---

## 20. Server interfaces

Route handlers or server actions may use different internal names, but must preserve the contracts below. Every mutation returns a stable typed success/error envelope and accepts an idempotency key where repeated delivery is possible.

### 20.1 Gameplay

| Operation | Input | Output / behavior |
|---|---|---|
| `startPlay(setSlug)` | age confirmation, entry context | Signed guest/auth run, assigned warm-ups |
| `submitWarmup` | run, question, semantic option, timing, idempotency key | Locked response and next state |
| `prepareCheckpoint` | run, checkpoint | Server creates dilemma presentations, freezes Personal base-rate manifest before first reveal, and seals predictions before returning first included dilemma |
| `getDilemma` | run, position, optional pair context | Authorized exact scenario, two versioned short/full label pairs in assigned option order, one approved setup-only image/alt text, presentation IDs, existing timer-start/resume state, and no hidden results |
| `markDilemmaVisible` | self and/or friend-prediction presentation ID, one-time client render nonce | Idempotently sets the applicable first stable visible render time once and returns the canonical timer start; never overwrites an earlier start |
| `submitSelfAnswer` | dilemma, presentation ID, initial/final option, timing, idempotency key | Locked answer, stored initial/final timing, and eligible sealed AI result |
| `completeRun` | run | Computed Personal result and claim state |
| `claimGuestRun` | verified session, guest proof | Atomic merge result |

`prepareCheckpoint` is server-internal or invoked only through an authorized transition; the client cannot choose prompt content or mark a prediction sealed.

### 20.2 Invitations and circles

| Operation | Input | Output / behavior |
|---|---|---|
| `createEmailInvitation` | recipient email, label, relationship | Circle/invitation IDs and delivery state; raw token sent only by email |
| `createClaimableLink` | optional label/relationship | Single-use raw share URL and 7-day expiry; enforces three-live cap |
| `previewInvitation` | raw token | Safe inviter display name, duration, expiry; no answers/email |
| `acceptInvitation` | confirmation proof, authenticated user | Email match or atomic first claim according to channel; membership/pair context |
| `declineInvitation` | signed token plus bound/claimed identity proof | Terminal decline; anonymous unclaimed-link visitors cannot invoke |
| `sendReminder` | invitation ID | Enforces owner, email channel, state, 48-hour wait, single reminder |
| `revokeInvitation` | invitation ID | Terminal revoke |
| `submitFriendPrediction` | pair, dilemma, prediction presentation ID, semantic option, timing, idempotency key | Locks guess, stores decision timing, freezes Pair base-rate manifest before first reveal, and returns confidence-prompt state |
| `submitPredictionConfidence` | friend prediction, `sure\|not_sure` or explicit skip, idempotency key | Stores optional confidence or skip state, then returns reveal when self choice is also locked |
| `getPairResult` | pair ID | Both self-answer sets, subject prediction records, agreement, raw/split/weighted results, and pair observations for either participant |
| `getCircleResult` | circle ID | RLS-safe aggregate for active owner/member |
| `leaveCircle` / `removeMember` | membership ID | Updates access and aggregate inclusion |
| `setNamedSharingConsent` | circle ID, boolean, policy version | Append consent event and current membership state |

### 20.3 Results

- `getPersonalResult(setSlug)` returns only the caller’s/guest owner’s data and deterministic observations.
- `getHumanityResult(setSlug)` returns suppressed precomputed aggregates only for dilemmas the caller has answered.
- `getPublicHumanityBoard(setSlug)` returns only dilemma title/scenario, non-directional scored/gathering outcome, running score, and approved static card URL while published. After retirement it may return full aggregates.
- `getCircles()` returns minimal dashboard models, not raw membership tables.
- Personal/Pair/Circle result computation returns the applicable frozen base-rate manifest and persisted score snapshot. Result responses include question/content version and last aggregate refresh timestamp.

### 20.4 Email webhooks

- Verify provider signature before processing.
- Map provider message ID to internal event.
- On permanent bounce or complaint, suppress non-security sends to that address and prevent reminders.
- Webhook handling is idempotent and does not expose whether the recipient has an account.

---

## 21. Authorization and Row Level Security

### 21.1 Policy intent

RLS is enabled on every table exposed through the Supabase API. Content tables permit read access only for published content. Sensitive writes go through server-owned functions or server routes.

Minimum policies:

- A verified user can select/update their own `profiles` row, excluding protected deletion fields.
- A user can select their own `play_runs`, `profile_responses`, `self_responses`, and `ai_predictions`.
- A user can select only their own self and friend-prediction presentation/timing rows. Presentation writes and canonical timer-start updates occur through the protected gameplay operation, not direct client table updates.
- Guest access uses server mediation; a raw guest ID alone is not a database credential.
- A Circle owner can select their Circle and minimal membership status records.
- An active predictor can select the Circle shell and their own membership, not all raw membership records.
- Pair participants can access an RLS-safe pair result view/function after Pair completion. It may return both participants’ self answers and the subject-prediction records required by Section 11.2, but no other Circle member’s rows.
- Circle members can access an aggregate result function after threshold. They cannot select other members’ raw friend predictions.
- Named predictions are returned only for the requesting owner/member where the other member’s applicable consent is true.
- Invitation raw encrypted email and token hash are service-role only.
- Aggregate result views expose counts only when thresholds are met.
- The public Humanity Board reads a dedicated safe view containing only published scenario copy, non-directional outcome state, running score, and approved card path. Raw counts, option direction, and percentages remain unavailable to anonymous callers until the set is retired.
- Application clients cannot update or delete sealed `ai_predictions`, locked self answers, or locked friend predictions.

### 21.2 Security-definer functions

If Postgres security-definer functions calculate pair/circle/global results:

- set a fixed safe `search_path`;
- accept caller identity from `auth.uid()`, not a request parameter;
- re-check active membership and completion thresholds;
- freeze or retrieve the applicable pilot/production base-rate manifest before returning a weighted Pair/Circle winner;
- return a purpose-built result type, never `select *` from raw tables;
- include automated tests for cross-circle data leakage.

### 21.3 Token safety

- Raw invite, unsubscribe, and confirmation tokens appear only in HTTPS URLs and are redacted from logs/analytics.
- Store keyed hashes, not recoverable raw invite tokens.
- Use at least 128 bits of entropy.
- Rotate/expire tokens after terminal state.
- Set `Referrer-Policy: no-referrer` on token pages and do not load third-party scripts before token exchange.

---

## 22. Authentication and email requirements

### 22.1 Passwordless flow

The implementation may use Supabase magic-link or email OTP primitives, but must protect against link scanners. Recommended flow:

1. Email contains an application invite link with the Trolley invitation token, not a direct consumable Supabase magic link.
2. An email or claimable-link invitation page validates only safe preview data and displays the channel-appropriate privacy disclosure.
3. Recipient requests/receives or enters a short email OTP, or explicitly confirms on an interstitial before the one-time auth exchange.
4. For an email invitation, the server confirms authenticated email matches the recipient hash. For a claimable link, the server confirms the account is eligible and atomically binds the first successful claimant.
5. Server accepts the invitation and creates membership in the same transaction. No separate owner approval step is introduced.

The sign-in flow for returning users follows the same prefetch-safe principle.

### 22.2 Email types

| Email | Required | Trigger | Opt-out behavior |
|---|---:|---|---|
| Sign-in/verification | Yes | User requests authentication | Security/functional; cannot unsubscribe while using account |
| Invitation | Yes | Owner explicitly sends | Recipient can decline/block future sender |
| One reminder | Optional | Owner explicitly sends after 48h | Suppressed after decline/unsubscribe/complaint |
| Pair result ready | Default on | Predictor completes | User can disable result emails |
| Circle milestone | Default on, consolidated | Same completion reaches 3 or 5 predictors | Included in the one Pair-result-ready email; never a duplicate send |
| Marketing/newsletter | No | — | Not collected or sent in V1 |

### 22.3 Deliverability

- Use a verified sending domain with SPF, DKIM, and DMARC.
- Set a monitored reply-to or support address.
- Process bounces and complaints.
- Do not put personally sensitive answers in subject lines or bodies.
- Target 95% of accepted provider sends within 60 seconds under ordinary load.
- Show in-product delivery failure and allow correcting a typo by revoking and replacing the pending invitation.

---

## 23. Deterministic result engine

Implement result observations as versioned code/data rules, not unconstrained model output.

### 23.1 Rule format

```ts
type ObservationRule = {
  id: string;
  version: number;
  scope: "personal" | "pair" | "circle";
  requiredDilemmaIds: string[];
  requiredWarmupIds?: string[];
  requiredPairFields?: ("both_self_answers" | "friend_predictions" | "friend_confidence" | "ai_predictions" | "base_rates")[];
  predicate: StructuredPredicate;
  template: string;
  evidenceLabel: string;
  priority: number;
  safetyTags: string[];
};
```

### 23.2 Selection

- Show at most four observations on the Personal result.
- Show at most three relational observations on the Pair result in addition to the raw/split/weighted headlines.
- Always prefer the D1/D2 paired observation when both answers exist.
- After D1/D2, an approved D1/D8 callback may state whether the player redirected in both scenarios, only one, or neither. It must name the literal outcomes and must not compare the moral worth of life and privacy or infer a self-sacrifice trait.
- Include no more than one timing observation. Timing observations are Personal-only in V1 and use only the player’s own timing-valid self answers.
- Do not repeat the same dimension in multiple observations.
- Pair observations may describe agreement, prediction confidence, misses, difficulty, and the gap between two people. They may not diagnose either person or rate the relationship.
- Pair rule evaluation uses only data visible to both participants after completion and every rendered claim must link to its exact evidence.
- If no higher-order rule applies, show literal counts/choices rather than generic filler.
- Unit tests must assert the evidence required for every possible rendered sentence.

### 23.3 Forbidden inference examples

| Stored fact | Allowed | Forbidden |
|---|---|---|
| Saved loved one over five | “Your choice changed when the one became someone you love.” | “You value loyalty above human life.” |
| Kept memory and lesson | “You kept both the painful memory and its lesson.” | “You are resilient.” |
| Chose self in Only One Dream | “You chose yourself; your friend did not receive the opportunity.” | “You are more ambitious than loyal.” |
| Kept The Masterpiece unpublished | “You kept the work unpublished.” | “Recognition matters more to you than helping others.” |
| Friend marked Sure and missed | “Sarah was sure you would redirect it. You let it continue.” | “Sarah does not understand you.” |
| Took longest on Let AI Decide | “You took longest on Let AI Decide: 42 seconds.” | “Losing a job made you anxious and conflicted.” |

---

## 24. Analytics and product measurement

### 24.1 Event taxonomy

Events contain pseudonymous user/run ID, question-set version, timestamp, entry type, and necessary state—never email, invite token, raw names, or open text.

| Event | Required properties |
|---|---|
| `landing_viewed` | source category, device class |
| `humanity_board_viewed` | set version, referrer category, scored dilemma count |
| `humanity_board_play_clicked` | set version, source card/dilemma/global |
| `age_confirmed` | accepted boolean |
| `play_started` | direct/invited, new/returning |
| `warmup_answered` | question ID/version, position, semantic option, response ms |
| `prediction_batch_requested` | checkpoint, model config version |
| `prediction_batch_completed` | checkpoint, latency, success, count |
| `dilemma_viewed` | dilemma ID/version, position, approved image asset/version, option-order variant, actionable timer targets, timer-start success |
| `self_answer_locked` | semantic option, changed, response ms, finalized ms, timing available boolean |
| `friend_prediction_locked` | dilemma ID, semantic option, relationship label, response ms, timing available boolean |
| `friend_prediction_confidence` | dilemma ID, `sure\|not_sure\|skipped`, response ms |
| `round_reveal_viewed` | direct/invited, prediction states, difficulty class, base-rate source/version, `ai_followed_majority` |
| `game_completed` | duration, eligible AI prediction count |
| `result_tab_viewed` | personal/pair/circle/humanity |
| `claim_started` / `claim_completed` | method, success |
| `invite_created` | channel (`email\|claimable_link`), relationship label if supplied, ordinal in Circle |
| `invite_delivery_updated` | delivered/bounced/complained |
| `invite_shared` | claimable-link native share/copy action |
| `invite_accepted` | channel, age of invitation |
| `invite_completed` | completion duration |
| `reminder_sent` | age of invitation |
| `circle_threshold_unlocked` | threshold 3 or 5, notification consolidated boolean |
| `recursive_invite_created` | time since invitee completion |
| `public_card_shared` | global/dilemma card, set version |
| `consent_changed` | scope, enabled |
| `account_deletion_requested` | no extra properties |

### 24.2 Core dashboards

1. **Acquisition and play:** landing or Humanity Board → play CTA → warm-up → Q1 → Q5 → Q10 → result. Report `/humanity` conversion separately.
2. **Social loop by channel:** result → email invitation or claimable link → delivered/shared → accept → complete → recursive invite. Email and link acceptance/completion are separate series.
3. **Content health:** Phase 0 release-gate status, option splits, Coin flip/Split/Lopsided distribution, pairwise answer correlations, response times, change rates, drop-off by dilemma, comprehension failures, and text-only versus image-assisted split shifts.
4. **AI and contest health:** availability, latency, raw and surprise-weighted accuracy by checkpoint, `ai_followed_majority` rate, against-majority success rate, confidence calibration, model/prompt version, cost per completed fresh player.
5. **Trust and safety:** bounces, complaints, blocks, abuse reports, deletion completion.

### 24.3 Viral coefficient

Report both:

```text
invites_sent_per_completer × acceptance_rate × invitee_completion_rate
```

and the stricter completed-player reproduction rate measured from invitation ancestry, overall and separately for email and claimable links. Do not count an accepted invitation as a new player until the recipient completes all ten self answers or already had a completed canonical run. This is reported as a diagnostic, not a success target. Any coefficient below 1.0 means the cohort decays without additional acquisition.

### 24.4 Experiment guardrails

- Do not A/B test privacy defaults, age gating, answer exposure, or misleading invitation claims.
- Invitation-copy tests must preserve the named sender and accurately describe the task.
- Content experiments require versioned dilemma or image assignment and must not mix results without labeling.
- Dilemma split distribution is a release gate in Section 17.3, not an after-launch optimization metric.
- Primary optimization metric cannot be invite volume alone; pair completion and complaint rate are guardrails.

---

## 25. Non-functional requirements

### 25.1 Performance

- `NFR-001` Landing page Largest Contentful Paint target: ≤2.5 seconds at the 75th percentile on representative mobile traffic.
- `NFR-002` Interaction to Next Paint target: ≤200 ms at the 75th percentile for local UI transitions.
- `NFR-003` Answer submission acknowledgement: p95 ≤500 ms excluding network outages and first AI checkpoint preparation.
- `NFR-004` Approved images are responsive, compressed, lazy-loaded after the next required image, and do not cause layout shift.
- `NFR-005` Initial JavaScript should exclude result visualizations, Circle management, and other code not needed for landing/first interaction.
- `NFR-006` Aggregate queries use summary tables/views and do not scan raw response rows per page view.
- `NFR-007` `/humanity` is statically rendered or safely cached from the public summary view; aggregate refresh regenerates cards asynchronously and never blocks answer writes.

### 25.2 Reliability

- `NFR-010` Submitted locked answers survive refresh, duplicate requests, client retry, and ordinary serverless cold starts.
- `NFR-011` Gameplay remains completable when OpenAI or email delivery is unavailable.
- `NFR-012` A failed email does not create a second membership or duplicate invitation when retried.
- `NFR-013` Provider webhooks and all public mutations are idempotent.
- `NFR-014` Target production availability is 99.9% excluding planned maintenance and third-party outages.
- `NFR-015` Daily encrypted database backups and tested point-in-time recovery are enabled before public launch.

### 25.3 Accessibility

- `NFR-020` Meet WCAG 2.2 AA for all core play, authentication, invitation, and result flows.
- `NFR-021` Full keyboard operation with logical focus order and visible focus states.
- `NFR-022` Choice and prediction states are never communicated by color alone.
- `NFR-023` Images have authored alt text from Section 17; decorative background treatment is hidden from assistive technology.
- `NFR-024` A screen reader announces question progress, lock state, and reveal result without re-reading the whole page.
- `NFR-025` Respect `prefers-reduced-motion`; reveal suspense uses sequencing, not required motion.
- `NFR-026` Minimum 44 × 44 CSS pixel targets, readable type at 200% zoom, and no horizontal scrolling at 320 CSS pixels.
- `NFR-027` There is no forced countdown. The visible count-up has a static accessible label, is not announced every second by assistive technology, uses no urgency color/sound, and never blocks or penalizes someone who needs more time.

### 25.4 Security

- `NFR-030` Follow OWASP guidance for authentication, authorization, injection, CSRF, XSS, SSRF, secrets, and rate limiting.
- `NFR-031` Mutations use CSRF-resistant same-site sessions and origin checks where applicable.
- `NFR-032` All user-visible text fields are length-limited, normalized, escaped, and never rendered as HTML.
- `NFR-033` Content Security Policy restricts scripts, connections, frames, and image sources to required origins.
- `NFR-034` No secret or service-role key appears in a browser bundle.
- `NFR-035` Dependency, static analysis, and secret scanning run in CI.
- `NFR-036` Rate limits cover guest creation, auth requests, invite preview/acceptance, email sends, answer submission, and AI checkpoint creation.
- `NFR-037` Production admin/service operations require protected server routes and are never exposed through client-supplied roles.
- `NFR-038` Claimable-link tokens are excluded from analytics payloads, outbound referrers, error messages, and Open Graph image URLs. Link preview crawlers may read only the safe preview metadata in Section 12.4; previews never consume, claim, or authenticate the invitation and never echo the token into metadata or asset URLs.

### 25.5 Privacy and compliance readiness

- `NFR-040` Publish plain-language Terms and Privacy pages before collecting production emails.
- `NFR-041` Provide data export and deletion request paths.
- `NFR-042` Document subprocessors and data regions before launch.
- `NFR-043` Do not market the product to under-16 users or knowingly retain their data.
- `NFR-044` Complete a jurisdiction-appropriate privacy/legal review before public marketing; this PRD is product design, not legal advice.

### 25.6 Browser support

Support the current and previous major versions at launch of Chrome, Safari, Firefox, and Edge, including iOS Safari and Android Chrome. The core flow must degrade cleanly if Web Share is absent. Email and authentication cannot depend on third-party cookies.

---

## 26. State machines and recovery behavior

### 26.1 Play run

```text
created -> warmup -> checkpoint_A -> playing_1_5
        -> checkpoint_B -> playing_6_10 -> completed

Any non-completed state -> abandoned (after inactivity policy)
abandoned -> previous valid state (on resume within retention window)
```

Checkpoint failure transitions to the next playing state with unavailable AI predictions; it never traps the player.

### 26.2 Invitation

```text
pending -> started -> completed
pending -> declined | revoked | expired
started -> declined | revoked | expired
```

Terminal states never return to active. A replacement creates a new invitation. `completed` is set only after all ten friend predictions exist and the recipient has a canonical completed self run.

For email, `pending -> started` requires the bound email. For a claimable link, the transition is one atomic conditional write that sets `accepted_user_id`, `claimed_at`, and `started`; only one competing account can succeed. Email expiry is 30 days; claimable-link expiry is 7 days.

### 26.3 Membership

```text
accepted/active -> left
accepted/active -> removed
```

Rejoining after leaving/removal requires a fresh invitation. Existing friend predictions are not silently restored to Circle results without new acceptance; their retention/deletion follows the disclosed policy.

### 26.4 User-facing recovery cases

| Case | Required behavior |
|---|---|
| Refresh during question | Reload same question and locked sub-state; no duplicate answer |
| Network loss before submit acknowledgement | Retry idempotently; if server locked it, show reveal |
| AI unavailable | Continue, mark prediction unavailable, exclude from score |
| Email provider unavailable | Preserve invitation lifecycle as `pending`, record delivery as failed/retrying in `email_events`, retry safely, and show owner status |
| Expired invite | Explain expiry and offer “Ask [name] for a new invitation” without exposing contact data |
| Wrong authenticated email | Reveal no answers; let user sign out/use invited address |
| Claimable link already claimed | Reveal no subject/predictor identity; show that the link was already used and offer public play |
| Two accounts claim simultaneously | One transaction succeeds; the loser receives the already-claimed state with no membership |
| Subject deletes account mid-invite | Revoke invite and show “This challenge is no longer available” |
| Owner removes member during active prediction | Block further subject reveals; preserve member’s own self run |
| Duplicate browser tabs | First valid lock wins; second tab reconciles to server state |
| Aggregate below threshold | Show suppression message, not zero percent |
| Production count crosses 100 during Pair play | Continue using the Pair’s frozen base-rate manifest; do not change prior labels or final scoring basis |

---

## 27. Content and operational administration

V1 needs no browser-based admin console. Provide authenticated scripts or protected server commands for:

- seeding/versioning warm-ups, dilemmas, image assets, and observation rules;
- importing, validating, hashing, and approving Phase 0 pilot data/base rates;
- moving a question set from `draft` to `pilot` to `published` after validation, and to `retired` only after the active-play/invitation gate in Section 15.3 passes;
- generating and sealing global AI forecasts;
- refreshing/rebuilding aggregate summary data;
- regenerating and publishing non-directional Humanity Board/OG-card artifacts;
- disabling new play, AI calls, or invitations independently;
- viewing provider health and non-sensitive counts;
- excluding demonstrably automated/duplicate runs through `aggregate_eligible=false` with reason and audit record;
- initiating and monitoring account deletion jobs.

Admin actions must be auditable with actor, action, target, timestamp, and reason. No admin tool should permit changing a published player answer or overwriting a sealed prediction.

---

## 28. Test strategy and release acceptance

### 28.1 Unit tests

Cover:

- warm-up assignment balance and deterministic resume;
- validation that every dilemma has one exact scenario and two complete, nonempty short/full label pairs;
- option-order normalization that moves each short/full pair intact and preserves semantic codes;
- one-change/final-lock behavior;
- visible timer start on first stable render, independent invited timers, stop-on-first-selection behavior, unchanged stopped value through the change window, persisted refresh/duplicate-tab behavior, and nullable timing failure;
- prediction schema validation and reason-code allowlist;
- prediction eligibility based on `sealed_at < first_rendered_at`;
- global launch-forecast generation excludes pilot distributions and seals all ten forecasts before production outcomes are reviewed;
- raw friend-versus-AI states, pilot/production base-rate selection, difficulty classes, surprise weights, shared-eligibility rules, weighted ties, and frozen winners;
- always-majority simulation `<0.35` gate;
- `ai_followed_majority` and against-majority factual copy rules;
- Circle majority, tie, weighted winner, and “everyone/nobody” rules;
- personal and pair-scope deterministic observation rules and supporting evidence;
- global/segment minimum thresholds;
- email and claimable-link transition rules, 30/7-day expiry, three-live cap, atomic first claim, and email-only reminder eligibility;
- guest claim collision handling;
- deletion/anonymization transformations;
- email suppression after bounce, complaint, decline, or block.

### 28.2 Integration tests

Cover with a real test database:

- direct guest play through completion and same-browser result;
- guest claim to a new account;
- guest claim when account already has the launch set;
- invitation creation, passwordless acceptance, and membership;
- single-use claimable-link creation, native share fallback model, atomic race between two claimants, revocation, and expiry;
- invited two-column play with progressive reveal;
- exact scenario and both short/full labels rendered in direct play and in each actionable invited column, with short-only copy restricted to post-choice compact surfaces;
- direct and invited decision timers with persisted starts, independent self/prediction stops, stored durations, background elapsed time, and refresh recovery;
- standard skippable Sure/Not sure input and visible AI confidence;
- already-completed player accepting a new subject invitation;
- one user owning a Circle while belonging to two others;
- threshold transition at the third and fifth completed predictor;
- reminder rules, consolidated milestone/result-ready email, and provider webhook retries;
- public Humanity Board suppression while published, retirement blocked by active play/invitations, and full numbers after valid retirement;
- model timeout/failure with uninterrupted play;
- account deletion effects on subject, predictor, pairs, circles, and aggregates.

### 28.3 Authorization tests

For every sensitive table/function, test at least:

1. owner allowed;
2. direct pair participant allowed mutual self-answer and prediction result only after Pair completion;
3. another member of same Circle denied raw named data;
4. member of a different Circle denied;
5. unrelated authenticated user denied;
6. anonymous user denied;
7. revoked/left/removed member denied;
8. service operation allowed only through protected server path.

Attempt enumeration with random UUIDs and leaked/expired tokens. Automated tests must prove no email address, raw invite target, answer, friend prediction, or AI prediction crosses an unauthorized boundary.

### 28.4 End-to-end tests

Automate the critical journeys on desktop Chrome and mobile Safari-equivalent viewports:

- complete direct play, see Personal/Humanity result, claim, and send invite;
- complete all ten exact launch dilemmas with the approved setup-only image and two-level choice cards;
- send and accept an email invitation, complete two-column play with both label levels and confidence, and see Pair result;
- create a claimable link, claim it as the first verified account, complete progressive reveals, and reject a second claimant;
- inviter and predictor see the same mutual self-answer comparison, raw count, split subtotal, weighted winner, and relational observations;
- inviter receives one result-ready email with any applicable Circle milestone combined;
- invitee immediately opens native share or copy fallback for their own Circle;
- returning completed player joins a second Circle without duplicate self votes;
- opt into and revoke named Circle sharing;
- leave/remove member;
- use keyboard only and reduced motion;
- recover from refresh and duplicate tabs.
- verify each visible decision timer begins when its controls become usable, stops on first selection, survives refresh, and persists the matching duration without affecting scoring;
- browse `/humanity` anonymously without learning option direction/percentage, start play from it, and reveal full public data only after retirement.

### 28.5 Visual and content QA

- Verify each image at desktop, tablet, and 320-pixel mobile crops.
- Compare every image against the exact scenario and confirm it depicts only the unresolved setup, not either option or a pair of outcomes.
- Verify randomizing the choice-card order never changes the image and always moves each short/full label pair intact.
- Verify every initial direct and invited choice card shows both label levels without clipping, hover, tooltip, or expansion at desktop, tablet, and 320-pixel widths.
- Review alt text with a screen reader.
- Confirm no text/logos/artifacts are embedded by generation.
- Phase 0 evidence proves at least six 40/60–60/40 dilemmas, none beyond 75/25, a passing always-majority simulation, a complete pairwise-correlation report, and documented review of high-correlation or frequently named redundant pairs.
- Human safety/editorial sign-off recorded for all ten assets and dilemmas.
- Proof email invitation, claimable share, forwarding warning, mutual-visibility consent, reminder, sign-in, consolidated result/milestone, decline, expiry, and error copy.

### 28.6 Performance and load tests

- Simulate at least the anticipated launch peak with a 3× safety factor for landing, answer writes, result reads, and invite preview.
- Separately test AI provider concurrency/rate limits at checkpoint boundaries.
- Confirm aggregate refresh cannot lock answer writes.
- Confirm 20-invite/day and three-live-claimable-link enforcement under concurrency, including a first-claim race.
- Confirm serverless timeouts do not cause duplicate AI predictions or emails.

### 28.7 Release-blocking acceptance checklist

V1 is not ready until all are true:

- [ ] A new visitor can finish without email and see a useful Personal result.
- [ ] A verified completer can send a named email invitation or generate one of at most three live, single-use, seven-day claimable links.
- [ ] The recipient can authenticate safely and sees no answers before locking predictions.
- [ ] Email acceptance is address-bound; claimable-link acceptance atomically binds the first eligible verified account without owner approval.
- [ ] The recipient completes a two-column flow using the same exact question versions, receives progressive reveals, and is offered skippable Sure/Not sure confidence.
- [ ] Every initial direct and invited choice card shows its action-first short label plus its balanced factual consequence line; compact post-choice surfaces use the short label only and retain access to the complete evidence.
- [ ] Every dilemma uses one approved setup-only header image that remains unchanged under option-order randomization and does not preview, split, map, or advocate for either choice.
- [ ] Every newly actionable dilemma choice displays a non-pressuring count-up timer; direct and invited timers stop on first selection, persist through refresh/duplicate tabs, store self/prediction duration, and never affect scoring or block completion.
- [ ] Pair participants explicitly consent to and receive identical mutual self-answer, prediction, agreement, and relational results; unrelated users cannot access them.
- [ ] Raw counts remain visible, but all Friend/Circle-versus-AI winner language comes from the frozen surprise-weighted score using pilot rates before 100 production answers.
- [ ] AI confidence and factual played-the-odds/against-the-crowd states render correctly without implying the AI “read” a person.
- [ ] Reused self answers do not create duplicate Humanity votes.
- [ ] Three completed predictors unlock only aggregated Circle data.
- [ ] Named circle-wide answers remain off until explicit per-Circle consent.
- [ ] AI predictions for every eligible round are proven sealed before render.
- [ ] Global AI launch forecasts are independently sealed without pilot-distribution input before production outcome review.
- [ ] Model failure does not block the game or falsify the score.
- [ ] Phase 0 has 100+ respondents, at least six 40/60–60/40 dilemmas, no dilemma beyond 75/25, a passing always-majority simulation, reviewed pairwise correlations/redundancy debrief, and versioned pilot base rates.
- [ ] The finalized launch set—The Lever, Someone You Love, The Scholarship Bet, The Old Secret, Your Animal or a Stranger, Only One Dream, The Masterpiece, The Privacy Switch, Keep the Lesson, and Let AI Decide—and all ten approved setup-only images pass Section 17 testing/review.
- [ ] Result text comes only from approved deterministic rules.
- [ ] Global and segment results respect minimum sample sizes.
- [ ] `/humanity` and its static share cards expose only non-directional outcomes while the set is published and full results only after retirement.
- [ ] One-reminder and invitation rate limits work under concurrency.
- [ ] Age confirmation, privacy, terms, data export, deletion, and abuse paths exist.
- [ ] RLS/authorization test matrix passes with no cross-circle leaks.
- [ ] Core E2E, accessibility, browser, load, backup, and recovery checks pass.
- [ ] Production domain, sending domain, SPF, DKIM, DMARC, monitoring, alerts, and rollback controls are verified.

---

## 29. Build sequence

This is a dependency order, not permission to omit completion criteria.

### Phase 0 — Content validation before software

- Run the exact ten dilemmas and warm-up bank as a neutral plain form with at least 100 eligible respondents.
- Validate comprehension, Newlywed curiosity, option distribution, and warm-up usefulness.
- Require at least six dilemmas between 40/60 and 60/40, none beyond 75/25, an always-majority weighted simulation below `0.35` per dilemma, and editorial review of every unintended high-correlation or frequently named redundant pair.
- Revise/re-version failures, rerun affected items, approve the set, and freeze the pilot dataset/version as cold-start scoring input.

**Exit:** The text-only content set passes every Section 17.3 gate. No application scaffold, database schema, AI integration, or final image production begins before this exit.

### Phase 1 — Content and foundation

- Create Next.js/Supabase project structure and environments.
- Implement schema, migrations, RLS tests, seed pipeline, and launch question config.
- Produce, visually pilot, and approve ten shared setup-only image assets against the already approved text set.
- Build age gate, signed guest sessions, warm-ups, direct dilemma play with two-level choice cards, visible persisted self-answer timing, autosave, and resume.

**Exit:** A guest can complete the exact launch set reliably with AI disabled.

### Phase 2 — AI and personal result

- Add two checkpoint prediction calls, strict schema, sealing, hashes, failure path, and cost telemetry.
- Implement raw and surprise-weighted scoring, pilot/production base-rate transition, deterministic result rules, and Humanity aggregate thresholds.
- Build Personal/Humanity result tabs, public Humanity Board/static OG cards, and guest claim flow.

**Exit:** Predictions are demonstrably pre-choice, failures are safe, and result claims are factual.

### Phase 3 — Identity and social loop

- Configure passwordless auth and prefetch-safe confirmation.
- Build Circle creation, email invitations, single-use claimable links, native sharing, delivery/claim acceptance, two-column play with independent visible self/prediction timers, standard confidence input, progressive reveal, and mutual Pair result.
- Add pair-scope relational observations, returning-player answer reuse, and recursive invitation.

**Exit:** One complete direct → invite → recipient → pair result → recursive invite journey passes E2E.

### Phase 4 — Circle depth and hardening

- Build roster statuses, one reminder, revoke/leave/remove, Circle aggregate thresholds, and named-sharing consent.
- Add weighted Circle scoring and the consolidated result-ready/Circle-milestone email.
- Complete channel-specific analytics, abuse controls, deletion/export, accessibility, load, backup, monitoring, and launch review.

**Exit:** Release-blocking checklist is complete.

---

## 30. Product risks and mitigations

| Risk | Consequence | V1 mitigation | Signal |
|---|---|---|---|
| Questions feel like homework | Drop-off, no sharing | Ten quick binary choices; content pilots; no required explanation | Q-level completion/time |
| Dilemmas feel grim | Emotional fatigue | Consequences vary across life, opportunity, autonomy, attachment, ambition, legacy, privacy, identity, and livelihood; non-graphic setup-only visuals | Drop-off and safety feedback |
| Consequence copy argues for one option | Biased answers and weak trust | Action-first short labels plus parallel factual full labels; editorial symmetry and text-only pilot review | Comprehension, option split, and qualitative framing feedback |
| Dilemmas are too lopsided | AI/friend can win by guessing the crowd | Phase 0 split gates, surprise weighting, always-majority simulation | Pilot distribution and weighted baseline |
| Invitation feels like acquisition spam | Low acceptance, complaints | Named one-person challenge, real dual benefit, email or user-shared single-use link, one email reminder | Channel-specific accept/completion/complaint rates |
| Claimable link is forwarded | Unintended person enters Circle | Explicit warning, first verified claim, three-link cap, 7-day expiry, revocation/removal; no owner approval | Removal/report rate by channel |
| AI feels fake or post-hoc | Trust collapses | Two pre-render checkpoints, immutable rows/hashes, explicit unavailable state | Eligible sealing rate and support reports |
| AI is too accurate or too weak | Contest loses suspense | Pilot prompt/model; report honest result; improve only between versions | Accuracy/calibration |
| Two-column flow feels heavy | Invitee abandonment | One shared scenario; compact stacked mobile design; reuse existing self answers | Invited completion vs direct |
| Visual biases choice | Corrupt data | One neutral setup-only image per dilemma, no option mapping, visual pilot analysis, versioning | Text-only versus image-assisted split shift and interpretation checks |
| Circle exposes relationships | Privacy harm | Subject-centered private model, minimal roster visibility, aggregate default, consent | Access tests, complaints |
| “Humanity” overstates sample | Misleading result | Sample sizes and participant-population disclaimer | Content QA |
| Public board anchors choices | Corrupted answers | Show only non-directional right/wrong outcomes while published; directions/numbers after retirement | Pre-play exposure tests |
| Link scanner consumes auth | Broken acceptance | Interstitial/OTP-safe flow | Auth-link failure rate |
| Viral users create multiple votes | Corrupt aggregates | Canonical answer uniqueness and reuse | Duplicate resolution counts |
| Provider cost spikes | Operational risk | Two calls/fresh player, no calls for friend compare/results, model env config, alerts | Cost/completer |

---

## 31. Retention posture and decisions deferred beyond V1

### 31.1 Honest V1 retention posture

V1 has one question set. A player can finish the personal content in one sitting, invite people, return when new Pair/Circle results arrive, and then exhaust the experience. There is no daily habit, content feed, streak, or artificial retention loop. This is an intentional validation trade rather than an omission.

The one justified return mechanism is a new social result: when a predictor completes, the subject receives one opt-out-able result-ready email; if that completion also reaches the third or fifth predictor, the same email includes the Circle milestone. Do not send empty “come back” messages when no new person or result exists.

### 31.2 Deliberately deferred features

The following ideas remain promising but are not build requirements:

- Scheduled global events and a native watch/broadcast surface.
- Hosts, creator cohorts, or community-branded Circles.
- Public, verifiable global AI-versus-humanity seasons.
- Explicit mutual groups or “Trolley Cars” where all members see one another.
- Synchronous pair play.
- User-created question packs.
- Adaptive dilemma routing.
- Personalized or AI-generated rich result cards; the static non-personal Humanity Board cards remain in V1.
- Relationship-specific question packs.
- Broader optional demographic analysis.
- A trained statistical predictor blended with or replacing the LLM.
- Research protocols, preregistration, or academic publication.

Deferred features must not distort the V1 schema or UI unless a current requirement needs the field. In particular, do not build generic group infrastructure to anticipate Trolley Cars.

---

## 32. Final V1 product decisions

These decisions resolve the major questions left open during concept exploration:

1. **Format:** asynchronous, not live.
2. **Length:** four warm-ups and ten dilemmas; approximately 6–9 minutes.
3. **Entry:** direct players play as guests before email. Email invitees verify the bound address; a single-use claimable link binds the first eligible verified account without owner approval.
4. **Identity:** passwordless email, user-chosen display name, accounts implied through saving/inviting/returning.
5. **Warm-ups:** each player receives one explicit anchor and three oblique everyday-behavior clues. These may reduce raw AI accuracy; that is an accepted trade for a more credible and surprising contest. They are not psychological indicators.
6. **AI:** personal binary forecaster with two batched checkpoints, initially configured to GPT-5.6 Luna; confidence is visible, but there are no moral opinions or post-hoc free-form interpretations.
7. **Contest integrity:** raw counts remain the headline, Coin flip/Split performance is surfaced, and every Friend/Circle-versus-AI winner is determined by surprise weighting. The 100+ person content pilot supplies cold-start base rates; production rates take over at 100 answers and result winners freeze by version.
8. **AI honesty language:** **“The AI played the odds”** when it followed the base-rate majority; **“The AI went against the crowd—and got you right”** only when that factual condition is true. Never claim the AI “read” a person.
9. **Images:** one pre-generated, shared, reviewed setup-only image per dilemma; it depicts the unresolved situation rather than either choice, and there is no runtime image generation.
10. **Social unit:** one subject-centered Personal Circle per user per set; non-transitive membership; no auto-merge.
11. **Privacy:** completed direct pairs explicitly and symmetrically see each other’s ten self answers plus the subject-prediction comparison; Circle-wide data remains aggregate by default, with named sharing only by explicit per-Circle consent.
12. **Unlocks:** Pair at one completed predictor; Circle aggregate at three; deeper consensus at five.
13. **Sharing:** email and seven-day single-use claimable links are first-class; up to three live claimable links per subject, progressive reveals retained, no owner approval, referral points, extra votes, contact import, or more than one email reminder.
14. **Public acquisition:** `/humanity` and static OG cards show only non-directional AI right/wrong outcomes while the set is published. Forecast direction and full percentages become public after retirement.
15. **Results:** factual Personal, Pair, Circle, and Humanity views plus deterministic relational Pair observations; no types, moral grades, relationship ratings, or compatibility claims.
16. **Retention:** one set means limited retention. Only genuine new Pair/Circle results trigger return email; third/fifth-predictor milestones are consolidated into that message.
17. **Audience:** 16+; fictional, non-graphic dilemmas; no public chat or cash prizes.
18. **Technology:** Next.js/TypeScript, Supabase, Vercel, OpenAI, transactional email provider.
19. **Launch content:** the V1 set, in order, is The Lever, Someone You Love, The Scholarship Bet, The Old Secret, Your Animal or a Stranger, Only One Dream, The Masterpiece, The Privacy Switch, Keep the Lesson, and Let AI Decide. Every dilemma uses one setup-only image and two choice cards with versioned short/full labels. The set and ten warm-up candidates require the Phase 0 pilot; none may be replaced by live generation.

---

## 33. Platform implementation references

These links confirm the current platform capabilities assumed by this PRD. They are implementation references, not substitutes for the product requirements above.

- [OpenAI model catalog](https://developers.openai.com/api/docs/models) and [model comparison](https://developers.openai.com/api/docs/models/compare) — current model availability and capabilities, including Structured Outputs support.
- [Supabase Auth](https://supabase.com/docs/guides/auth) and [passwordless email](https://supabase.com/docs/guides/auth/auth-email-passwordless?language=js&queryGroups=language) — passwordless identity primitives.
- [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates) — includes the warning that email security scanners may consume single-use links, which motivates the interstitial/OTP-safe flow.
- [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) — production authentication email delivery.
- [Supabase API security and RLS](https://supabase.com/docs/guides/api/securing-your-api) — authorization requirements for exposed tables and functions.
- [Vercel for Next.js](https://vercel.com/frameworks/nextjs) — application hosting and framework integration.
- [Sending email from Vercel](https://vercel.com/kb/guide/sending-emails-from-an-application-on-vercel) and [Resend integration](https://vercel.com/marketplace/resend) — transactional email implementation options.

---

## 34. Definition of done

Trolley V1 is done when the 100+ person Phase 0 pilot proves the approved ten-question set is clear, socially compelling, sufficiently varied, sufficiently split, and resistant to majority-only scoring; a 16+ visitor can then make those ten memorable choices from setup-only images and two-level choice cards, receive honest pre-choice AI predictions with visible confidence and a factual personal result, save through passwordless email, and invite a specific person by email or single-use claimable link. The invited person can complete the same game, add skippable confidence, receive progressive reveals, and unlock a mutually visible Pair result whose raw headline, difficult-question subtotal, surprise-weighted winner, agreement count, and relational observations are all reproducible from stored evidence. They can immediately share their own challenge. Additional predictors deepen a subject’s Circle without exposing unrelated members’ named answers by default. The public Humanity Board attracts new players without revealing choice direction before play. All launch content, visuals, scoring snapshots, invitation races, access boundaries, failure paths, metrics, and deletion controls pass the release-blocking checks in this document.

The product should leave both people with the same irresistible conversation starter:

> **“Wait—you chose that?”**
