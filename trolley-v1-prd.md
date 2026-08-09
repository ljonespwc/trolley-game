# Trolley V1

## Product requirements document

**Status:** Build-ready product specification
**Version:** 1.7 (visible AI checkpoint locking incorporated)
**Date:** August 8, 2026
**Product owner:** Lance Jones
**Working title:** Trolley
**Working tagline:** Can AI predict humanity?
**Primary platform:** Responsive web, mobile and desktop browsers
**Release shape:** Asynchronous, circle-first V1 with High Stakes and Social Stakes modes

---

## 0. How to use this document

This is the authoritative product contract for Trolley V1. It replaces the earlier exploratory concept specification wherever the two conflict. A builder should be able to implement V1 from this document without inventing product behavior.

Requirements labeled `FR`, `CR`, `AIR`, `PR`, and `NFR` are mandatory unless explicitly marked as post-V1. The two launch question sets and their ordered player-facing content are part of the release. Final scenario illustration style and production are deliberately deferred: the local product build uses designed 16:9 placeholders until Lance approves a separate visual-production direction. Copy labeled “recommended” may be polished without changing its meaning; rules, permissions, reveal order, and data boundaries may not.

When an implementation detail is not specified, choose the smallest conventional solution that preserves the product principles and acceptance criteria. Do not add chat, public profiles, prizes, personality labels, live image generation, or synchronous event infrastructure to V1.

Version 1.5 retains the two complete mode and content contract from Version 1.4 and replaces the prototype's first-tap/five-second answer mechanic with a deliberate same-screen commitment model. A player may freely revise a provisional selection while the question remains open; one visible timer continues until an explicit lock action. Invited play is one combined social round with both answer groups visible, one timer, and one atomic lock. This version also makes the solo AI contest complete without sharing, turns the final AI score into the invitation challenge, separates verifiable invitation progress from share/delivery signals, and reserves the real social payoff for a friend's completion. Builders must implement only an explicitly authorized milestone against this version.

Version 1.6 simplifies invitation creation by removing owner-authored recipient labels and relationship categories from the product, schema, APIs, analytics, and result segmentation. Email invitations require only the recipient's email address. Claimable links require no recipient identity input at creation. Once an invitation is claimed, the recipient's verified account becomes bound to the invitation and their display name is the identity shown in Circle and Pair surfaces.

Version 1.7 makes both AI checkpoint boundaries visible. Immediately after the fourth warm-up and after the fifth dilemma reveal, a compact translucent locking interstitial appears while the real server-side prediction batch runs. It remains visible for a short deliberate beat and, if the provider takes longer, until the batch succeeds or fails; it never claims that predictions are sealed before the server records that outcome.

---

## 1. Product summary

Trolley is a browser game and social experiment about a deceptively simple contest: can people who know us predict our difficult choices better than AI can?

A direct player chooses **High Stakes** or **Social Stakes**, gives the AI four quick, partly oblique behavioral clues, answers that mode's ten compelling two-choice dilemmas, and receives a factual decision trail. They then invite one person who knows them by email or a single-use claimable link. The invitation inherits the chosen mode. The invited player answers the same mode and dilemmas for themselves while also predicting what the inviter chose. Both people see whether the friend or the AI understood the inviter better, with the contest weighted toward answers that were genuinely difficult to predict.

Each player is also the center of a private personal **Circle**. When Lance invites Sarah, Malik, and his cousin, all three belong to Lance’s Circle even if they do not know one another. Their predictions combine into a human model of Lance that can be compared with the AI. Sarah may separately invite Marcus into Sarah’s Circle. Membership never propagates automatically and circles never merge automatically.

The large-language model is a forecaster, not a moral authority. It predicts each player’s choices from their warm-up answers and prior decisions. Its predictions are generated and stored before the relevant dilemmas are shown. It never decides which answer is right, assigns a personality type, or writes a flattering post-hoc explanation.

The V1 experience is asynchronous. There is no dependency on Twitch or any external streaming platform, and no live-event mode. The interaction should still feel watchable and theatrical: a large stable scenario-header region, a clean two-column invited-player view, and suspenseful progressive reveals. During the local build, the header region uses deliberate placeholders; final illustrations are a later visual-production gate, not a dependency for implementing the complete game.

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

1. **The choice is simple; the reveal is rich.** Each dilemma is understood quickly, selected with one tap, and deliberately committed on the same screen. Complexity appears after commitment in comparisons and patterns.
2. **Both options are defensible.** There is no joke answer, moral answer key, or obvious villain button.
3. **Every dilemma passes the Newlywed test.** After choosing, a player genuinely wants to know what a specific friend, partner, relative, or colleague chose.
4. **AI earns its role.** The player gives it clues; it predicts before seeing the answer; the result can prove it wrong.
5. **The game reports behavior, not identity.** “You first chose one option and locked the other” is allowed. “You are indecisive” is not.
6. **The invitation contains real value for both sides.** The owner gets a social mirror; the recipient gets the complete game and a clear mission: beat the AI's sealed score at predicting the owner.
7. **Privacy follows relationship boundaries.** Direct pairs can see named pair results. A circle sees aggregates by default. Named circle-wide answers require explicit consent.
8. **One invite is meaningful; more invites deepen the result.** There is no referral leaderboard and no increased voting power.
9. **The image establishes without deciding.** Shared setup-only visuals create emotion and memory but do not preview, compare, label, or advocate for either outcome. They remain balanced, non-graphic, and versioned.
10. **The public promise has a public surface.** A Humanity Board makes the aggregate AI-versus-Humanity contest discoverable without revealing choice splits before play.
11. **Two modes, one game.** High Stakes and Social Stakes share the same mechanics, warm-up profile, AI prediction path, and social loop while keeping their dilemmas, results, Circles, scoring, base rates, and forecasts separate.
12. **Each set changes moral muscles.** Each ordered mode moves through meaningfully different forms of consequence and avoids long runs of the same decision pattern. Similarity is deliberate only when the authored sequence uses it for contrast.

---

## 3. Goals, non-goals, and success criteria

### 3.1 Product goals

- Make the premise and first meaningful action understandable in under 30 seconds.
- Achieve a complete personal play session in approximately 6–9 minutes.
- Produce two distinct ten-dilemma experiences people enjoy answering even before social comparison: mortal and existential consequences in High Stakes, and relationship, money, loyalty, truth, and ambition consequences in Social Stakes.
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
- Live, per-player, or per-request image generation. Final scenario art is produced offline after its style is approved; placeholders are used until then.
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

The team must also monitor median decision time, dilemma-level drop-off, provisional-selection change rate, the release-gated dilemma split distribution, raw and surprise-weighted friend accuracy versus AI accuracy, email and claimable-link invitation funnels separately, circle-size distribution, email delivery failures, abuse reports, and the percentage of users who decline named circle sharing.

All play, completion, AI, scoring, invitation, and Circle metrics are reported by mode as the primary view. A total-player rollup may be shown secondarily, but it must not hide a materially different High Stakes or Social Stakes result.

---

## 4. Audience, eligibility, and product language

### 4.1 Audience

The product is intended for people aged 16 and older who enjoy social games, thought experiments, relationship reveals, and AI-versus-human contests. The interface must not require philosophy, statistics, or AI expertise.

### 4.2 Eligibility

- `FR-001` Before beginning, a visitor must confirm: **“I am 16 or older.”**
- `FR-002` A visitor who does not confirm may not play or accept an invitation.
- `FR-003` The age confirmation is a self-attestation, not identity verification.
- `FR-004` Direct entry offers exactly two equal mode choices—High Stakes and Social Stakes—with the concise framing and content notes in Section 8.3. Neither is preselected, visually recommended, or presented as the complete/default experience.
- `FR-005` Selecting a mode binds the new play run to that mode's exact current question-set version before warm-up reuse or assignment and before any AI prediction is requested.
- `FR-006` A player may complete both modes. Starting the other mode creates a separate run, answer set, result, and mode-specific Circle; it does not alter the completed mode.
- `FR-007` An invitation recipient cannot change modes inside the invitation. Choosing the other-mode CTA starts an independent direct-player run and does not satisfy, modify, or join the invitation.
- `FR-008` Every completed Personal or Pair experience prominently offers the other mode. If it is unplayed, the action is **Play [mode]**; if completed, it is **View my [mode] results**.
- `FR-009` Account-level navigation may show both modes, but it must label them explicitly and preserve separate Personal, Pair, Circle, Humanity, AI-accuracy, decision-time, and scoring contexts.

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
| Mode | One of the two V1 experiences: `high_stakes` or `social_stakes` |
| Question set | A versioned ordered package of ten dilemmas belonging to exactly one mode |
| Prediction profile | A versioned assignment of four warm-up questions and the player's locked answers; shared across modes while its warm-up-bank version remains current |
| Self answer | A player’s own choice on a dilemma; counts once in aggregate results |
| Friend prediction | A predictor’s guess about the subject; never counts as a self answer |
| AI prediction | A sealed model forecast of a player’s choice |
| Circle | A private, subject-centered collection of people invited to predict that subject |
| Personal Circle | The one Circle owned by and centered on a verified user for one exact question-set version; therefore mode-specific |
| Pair result | Named comparison between a subject and one direct predictor |
| Circle result | Aggregate comparison across completed predictors in a subject’s Circle |
| Humanity result | Aggregate of distinct self answers, with minimum sample thresholds |
| Decision trail | Factual summary of one player’s observed choices and changes |
| Provisional selection | A currently highlighted option that the player may freely revise and that does not yet count as an answer, vote, prediction, or reveal trigger |
| Round lock | The explicit, irreversible commitment action that stops the visible timer and writes the final answer or combined invited round atomically |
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

1. Visitor lands on the home page and sees the promise, approximate duration, 16+ requirement, and two equal mode cards.
2. Visitor chooses **High Stakes** or **Social Stakes**. There is no preselected or visually preferred mode.
3. Visitor confirms age and receives a signed guest session.
4. If the current warm-up-bank version has not been completed, the visitor answers four fast prediction-profile questions. If it has, Trolley reuses that profile and says so briefly.
5. A compact translucent progress interstitial appears while the system requests and seals AI predictions for the selected mode's dilemmas 1–5 before dilemma 1 is rendered.
6. Visitor answers dilemmas 1–5. On each screen they may revise the selected card until pressing **Lock it in**; that action stops the timer and opens a brief reveal of the player’s answer and the already-sealed AI prediction. Global results remain hidden until the end.
7. After dilemma 5, the same progress interstitial appears while the system requests and seals predictions for dilemmas 6–10 using the shared warm-up profile plus the first five self answers from this mode only. The interstitial masks ordinary model latency without finishing before the real checkpoint resolves.
8. Visitor answers dilemmas 6–10 with the same rhythm.
9. Visitor sees a complete mode-specific Personal result: the final **AI knew X of 10** contest, decision trail, humanity agreement, decision observations, and one or two notable facts. This result is complete whether or not the visitor shares.
10. The result turns the actual eligible AI score into the social challenge—for example, **“The AI predicted 7 of your 10 choices. Who knows you well enough to beat 7?”**—and separately offers verified email as **Save my game and notify me when my friend finishes**. The result and eligible Humanity data remain visible in the current browser if the visitor declines both actions.
11. After passwordless verification, the guest run is atomically claimed by the verified account.
12. Player chooses **Send by email** or **Share a private challenge link**, supplies a recipient email only for the email channel, sees that the recipient will enter the same mode, and creates one invitation.
13. The dashboard shows the invitation state. When the friend finishes, the player receives a transactional email and can open the mode-specific Pair result.
14. The completion/result surface prominently offers the other mode. Starting it creates an independent direct-player run; if already completed, the CTA opens that mode's results.

### 7.2 First-time invited-player journey

1. Recipient gets an email—**“Lance picked you to prove you know him better than AI”**—or receives a single-use challenge link directly from Lance.
2. Recipient opens an invitation landing page showing the inviter’s chosen display name, the inherited mode, its concise framing/content note, the task, duration, privacy summary, mutual-answer disclosure, and 16+ confirmation. No answers are exposed and the mode cannot be changed inside the invitation.
3. An email recipient confirms the invited email using a prefetch-safe passwordless flow. A claimable-link recipient verifies an email/account and becomes the link’s bound predictor on the first successful acceptance. No owner approval is required.
4. Recipient answers four warm-ups unless the same warm-up-bank version is already complete, in which case the shared profile is reused.
5. Each dilemma is one combined social round with two clear sections:
   - **YOU:** What would you do?
   - **LANCE:** What do you think Lance did?
6. The recipient may answer the sections in either order and revise either provisional selection freely while the round remains open. One visible **Thinking time** counter covers the whole round. After a prediction is selected, a compact, optional **Sure / Not sure** control appears in that section. **Lock both choices** enables only when both required selections exist; one press stops the timer and atomically locks the self answer, friend prediction, and supplied confidence. Neither Lance's actual answer nor the AI prediction appears before that lock.
7. The round reveal shows Lance’s actual choice, the recipient’s prediction confidence when supplied, and the AI’s sealed prediction and confidence for Lance. The raw **Friend vs AI** count updates; the weighted winner remains for the final result. The action area then becomes a visually prominent **Next dilemma** control.
8. The recipient’s own AI prediction may be shown as a smaller personal note and is included in their final Personal result; it must not compete with the primary Lance reveal.
9. After ten dilemmas, the recipient sees the Pair result, their own Personal result, and available Humanity results for the inherited mode. The completed pair can see both people’s ten self answers, the recipient’s predictions of the inviter, the AI’s predictions of the inviter, and their agreement count, as disclosed before acceptance.
10. The inviter is notified that the comparison is ready; the email reveals no individual answers.
11. Because the recipient has now answered the set, they can use the native share sheet or email to invite someone into their own separate Circle without replaying.
12. A prominent post-completion option offers the other mode. Choosing it starts a separate direct-player run and does not join that run to the invitation or Pair just completed.

### 7.3 Returning invited player who already answered the invited mode

1. User signs in from the invitation.
2. The product explains: **“You already made your choices. We’ll keep them locked and ask only what you think Lance chose.”**
3. For each dilemma, the user’s prior self answer is visible but read-only. One shared round timer starts when the read-only answer and actionable prediction group are stably displayed; the user may revise the prediction and optional confidence until pressing **Lock prediction**.
4. The same progressive Pair reveal follows.
5. Their self answer is not duplicated in Humanity totals.

### 7.4 Circle-owner journey

1. The first sent invitation creates the user’s Personal Circle for the completed mode/question-set version if one does not already exist.
2. The Circle screen shows honest channel-aware progress. Email rows may show `Sending`, `Sent`, `Delivered`, `Accepted`, `Started`, or `Completed`; claimable-link rows may show `Ready to share`, the local action receipt `Link copied` or `Share sheet completed`, then `Claimed`, `Started`, or `Completed`. Terminal failure, decline, revocation, and expiry states remain explicit.
3. The owner may invite more people. Each invitation clearly says it joins **Lance’s [High Stakes or Social Stakes] Circle** and that the recipient will play that same mode.
4. One completed predictor unlocks the named Pair result.
5. Three completed predictors unlock the Circle aggregate panel.
6. Five completed predictors unlock a stronger “human model” summary and “everyone knew / nobody knew” observations where supported.
7. The owner can revoke a created, claimed, or started invitation; send one eligible email reminder after 48 hours; or remove a member.

### 7.5 Multi-circle and two-mode journey

Within either mode, Sarah can be:

- owner/subject of **Sarah’s Circle**;
- a predictor/member in **Lance’s Circle**; and
- a predictor/member in **Priya’s Circle**.

The Circles page separates and labels entries by mode:

- **Your Circles** — people predicting you in High Stakes or Social Stakes.
- **Circles you’re in** — people you have predicted.

No member of Lance’s Circle is automatically added to Sarah’s Circle. Adding the same person to two circles requires two explicit invitations or acceptances.

High Stakes and Social Stakes Circles are separate even when they have the same owner and members. A person who should predict both modes receives and accepts two mode-specific invitations. The product may group both modes under the same account-level Circles page, but it must never merge membership, predictions, thresholds, or results across modes.

---

## 8. Information architecture and page requirements

### 8.1 Route inventory

| Route | Purpose | Authentication |
|---|---|---|
| `/` | Marketing landing, premise, age gate entry | Public |
| `/humanity` | Public mode index for the two AI-versus-Humanity boards | Public |
| `/humanity/[setSlug]/[dilemmaSlug]` | Public non-directional dilemma outcome page with its static OG card and play CTA | Public |
| `/play/[setSlug]` | Warm-ups, dilemmas, personal reveals | Guest or authenticated |
| `/invite/[token]` | Invitation context and acceptance | Public token, then verified email |
| `/auth/confirm` | Prefetch-safe passwordless confirmation | Public |
| `/results/[setSlug]` | Player’s Personal and Humanity result for one mode/question-set version | Guest owner or authenticated owner |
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
3. Two equal, fully selectable mode cards with no default selection:
   - **High Stakes — Lives are on the line.** Death, sacrifice, survival—and ten choices with no clean escape. Content note: death, medical emergencies, and mortal danger.
   - **Social Stakes — Relationships are on the line.** Secrets, loyalty, money, ambition—and ten choices friends will swear they can predict. Content note: **No death. Still impossible.**
4. Each mode card is its own primary play action and resolves to that mode's current published question-set version.
5. Secondary explanation: **10 choices · about 7 minutes · ages 16+**.
6. Three-step visual explanation: choose, AI predicts, invite someone who knows you.
7. A compact Humanity Board preview that keeps the two mode scores separate and reveals no choice directions or percentages.
8. Trust line: **No right answers. No personality labels. Your Circle is private.**
9. Sign-in link for returning users.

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
2. One large 16:9 scenario-header region. During the local V1 build it contains a polished, stable placeholder derived from the scenario title/ID and marked as development-only; it does not pretend to be approved illustration. Once final art is approved, the same slot receives one setup-only image with authored alt text. The placeholder or final art never changes with option order.
3. Beneath the image, a decision panel containing the exact player-facing scenario in no more than three short sentences.
4. The prompt **What do you do?** beside or immediately above a compact visible count-up labeled **Thinking time**, starting at `0:00` when the actionable question is stably displayed.
5. Two large choice cards. Each card displays a prominent action-first `shortLabel` and a subordinate factual `fullLabel` that states the concrete consequence of that action. The entire card is the interactive control. Tapping a card gives it a clear provisional selected state; the player may switch between cards freely while the screen remains open.
6. A distinct, visually prominent **Lock it in** action beneath the cards. It is disabled until a card is selected. Pressing it is the only action that commits the answer, stops the timer, and opens the reveal; there is no second countdown, limited change window, or separate change control.

At desktop widths, the default direct-play decision panel places the scenario in a left region and **What do you do?**, the timer, and both choice cards in a right region beneath the shared image. At narrow widths, the scenario, prompt/timer, and choice cards stack in that order. Neither label may be hidden behind hover, tooltip, expansion, or a secondary confirmation screen. Randomizing display order moves the complete short-label/full-label pair; it never separates or rewrites them.

Invited layout:

1. Same visual and scenario.
2. A segmented two-column area on desktop and stacked `YOU` then `[NAME]` cards on narrow mobile.
3. The first heading is **YOU — What would you do?** and the second is **[NAME] — What do you think [name] did?** Both sections repeat the same complete short-label/full-label choice cards; the visual and scenario are not duplicated.
4. One compact visible **Thinking time** count-up belongs to the whole round and starts only when both sections and all currently required controls are stably visible and actionable.
5. The player may answer either section first and revise either provisional selection freely. Once the prediction has a provisional selection, a compact optional **Sure / Not sure** control appears in that section without becoming a separate step.
6. A distinct **Lock both choices** action is disabled until both required selections exist. One press stops the shared timer and atomically locks the self answer, prediction, and supplied confidence. If an exact-set self answer is being reused, that section is visibly read-only and the action is **Lock prediction**.
7. Reveal begins only after the one valid atomic lock. After the reveal, the commitment area becomes a prominent **Next dilemma** action; on the final round it becomes **See our results**.

After a choice locks, compact reveals, comparisons, tables, charts, Circle summaries, and Humanity results may use the short label alone—for example, **You chose Redirect it** or **Lance chose Keep it**—provided the full scenario and both complete choices were displayed before commitment and remain available from the result evidence view.

There is no forced countdown in asynchronous V1. A timer counts upward, never creates a deadline, never changes to warning colors, and never adds sounds or urgency. A provisional selection does not stop, pause, or restart it. In direct play it begins when the choice group reaches first stable visible render and stops only when **Lock it in** succeeds. The stored decision duration therefore measures the complete period from actionable display to deliberate commitment. The system may also store the first selected option, time to first selection, final option, and number of provisional changes for factual product analysis, but these do not create a second visible timer or a gameplay feature.

In invited play, one shared timer measures total deliberation for the combined self-and-prediction round. It begins when both sections are stably displayed, including a reused read-only self answer when applicable, and stops only when **Lock both choices** or **Lock prediction** succeeds. It must never be described or analyzed as separate self-answer time or friend-prediction time. A persisted timer start and provisional draft survive refresh and continue as elapsed wall-clock time while the tab is backgrounded. Timing failure never blocks a lock and is stored as unavailable rather than `0`.

The four warm-up prompts use a short prompt-then-choices entrance when advancing. Every direct scenario—including dilemma one after the first AI checkpoint and each later dilemma after its reveal—uses a distinct image-then-scenario-then-choices entrance. These transitions add no separate waiting state, are excluded from canonical decision timing, and remain fully understandable with motion disabled.

### 8.6 Round reveal

In the reveal templates below, `[option]` means the exact versioned `shortLabel` for the stored semantic option. The corresponding `fullLabel` remains available from the question/evidence detail but is not repeated in every compact line.

Direct reveal order:

1. **You chose [option].**
2. **The AI was [low/medium/high] confidence: [option].**
3. Correct/incorrect prediction state and, when an eligible base rate exists, the same **played the odds / went against the crowd** factual label defined below.
4. Running raw AI count, e.g. **AI knows 3 of your 5 choices so far.**
5. A visually prominent **Next dilemma** action; after dilemma ten, **See my results**.

The direct reveal enters as one short visual sequence with no artificial wait: the committed choice arrives first, the reused scenario image follows, and the AI prediction and continuation action settle last. Completion into the Personal result uses a related but more conclusive sequence—result headline, score summary, then the complete decision record. Both transitions remain fully understandable with motion disabled.

Invited reveal order:

1. **Lance chose [option].**
2. **You predicted [option]** plus **Sure** or **Not sure** when supplied.
3. **The AI was [low/medium/high] confidence: [option].**
4. Whether each prediction was correct.
5. If the AI predicted the applicable frozen base-rate majority, use the secondary factual label **“The AI played the odds.”** If it predicted against that majority and was right, use **“The AI went against the crowd—and got you right.”** Omit both labels until a valid base rate exists.
6. Running raw Friend-versus-AI count. Surprise-weighted scoring remains hidden until the Pair result so it does not require in-round mathematical explanation.
7. A visually prominent **Next dilemma** action; after dilemma ten, **See our results**.

The product must not reveal Humanity percentages, segments, the subject’s choice, or the AI subject prediction before the applicable direct or combined invited round locks. A claimable-link recipient receives the same progressive reveal as an email recipient; the privacy disclosure must not falsely suggest that all twenty choices are required before any subject answer appears.

### 8.7 Public Humanity Board

`/humanity` is the unauthenticated acquisition surface for the public contest. It presents separate High Stakes and Social Stakes board choices and never combines their scores. For every dilemma in the selected mode's current published set it shows:

- the dilemma title and scenario verbatim;
- **AI was right** or **Humanity surprised the AI** only after the 100-answer scoring threshold;
- **Still gathering answers** before the threshold;
- the running AI-versus-Humanity score across scored dilemmas;
- a primary **Make your choices** CTA.

Before a visitor answers, the board must not reveal the participant split, AI forecast percentage, predicted option, majority option, or explanatory copy from which either direction can be inferred. The phrase **“AI was right/wrong”** is intentionally less specific than **“AI predicted people would pull—and was wrong.”** Full directions and numbers become public only when the question set is `retired`.

Create a static Open Graph share image for each mode board and each dilemma outcome on the aggregate refresh schedule. Cards may contain mode, dilemma title, non-directional AI outcome, that mode's running score, product branding, and CTA; they contain no personal data, choice direction, or runtime-generated artwork.

### 8.8 Final results

Use four tabs when available:

| Tab | Contents | Availability |
|---|---|---|
| Personal | Decision trail and personal AI accuracy | All completers |
| Pair | Named inviter/predictor comparison | Each completed direct pair |
| Circle | Aggregated human model versus AI | Three or more completed predictors |
| Humanity | Global and eligible segment comparisons | After player completes; thresholds apply |

The default tab is Pair for an invited completion and Personal for a direct completion. Every tab is scoped and labeled to the active mode. Every unavailable tab explains the specific unlock without guilt language. An account-level hub may show both completed modes as separate cards but does not merge their tabs or figures.

### 8.9 Circle screen

The Circle screen includes:

- owner display name, mode name, and exact question-set version;
- honest lifecycle counts for `Accepted`, `Started`, and `Completed`, plus channel-specific send/share status that never implies a recipient received or opened a copied link;
- member rows with the verified recipient display name after claim, status, sent date, and allowed action; unclaimed invitations use a channel-specific generic label;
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

- `FR-030` A player who has not completed the current prediction-profile bank receives exactly four questions selected from its ten candidates.
- `FR-031` Assignment balances coverage across the population while preventing duplicate dimensions in one run where possible.
- `FR-032` The assignment, order, copy version, and response are immutable after submission.
- `FR-033` Replaying through another Circle reuses the player’s completed warm-up profile and self answers for the exact invited question-set version.
- `FR-034` A partially completed player resumes the same assigned warm-ups and question order.
- `FR-035` The warm-up bank belongs to the product, not to either mode. A completed prediction profile is reused across High Stakes and Social Stakes while the `warmup_bank_version` matches.
- `FR-036` On a second-mode run with a reusable profile, the product briefly states that the four existing AI clues will be reused and proceeds directly to the mode's first checkpoint; the player does not answer the warm-ups again.
- `FR-037` AI predictions for a mode may use the shared warm-up profile and earlier final self answers from that same mode. They must not use self answers, outcomes, predictions, or aggregates from the other mode.
- `FR-038` If the required warm-up-bank version changes, the product creates a new prediction-profile assignment rather than mutating earlier profile responses. Existing completed runs retain their original profile provenance.

### 9.3 Self answers

- `FR-039` Before commitment, the server may persist a player's provisional direct or invited selections only as resumable draft state. Draft state is mutable, does not count as an answer, vote, or prediction, and cannot unlock a reveal or result.
- `FR-040` A player may commit exactly one final self answer per dilemma version in the active mode/question-set version.
- `FR-041` Selecting a choice card creates or updates a provisional selection. The player may switch freely while the round remains open; the system records first selected option, final selected option, first-selection timing when valid, and selection-change count without surfacing a change limit or second timer.
- `FR-042` A self answer becomes immutable only after the player presses the enabled explicit commitment action and the server accepts the lock. After lock it cannot be edited.
- `FR-043` The answer operation uses an idempotency key so retries cannot create duplicate votes.
- `FR-044` A self answer counts once in global aggregates regardless of how many circles the user joins.
- `FR-045` Guest answers count provisionally; suspicious or duplicate runs may be excluded by an explicit `aggregate_eligible` flag without deleting the user’s result.
- `FR-045A` Every initial actionable dilemma choice card renders its immutable action-first `shortLabel` and factual consequence-oriented `fullLabel`; the accessible name includes both. Compact post-choice surfaces may use the short label alone as defined in Section 8.5.
- `FR-045B` The two full labels for a dilemma must be comparable in length, specificity, grammatical structure, and emotional force. They state concrete outcomes without moral adjectives, arguments, inferred motives, euphemisms, or “good person” framing.
- `FR-045C` Direct play and both invited-play columns use the exact same versioned short/full label pairs. Option-order randomization moves each pair intact and preserves its semantic option code.

### 9.3A Decision timing

- `FR-046` Every newly actionable direct dilemma or invited combined round displays one count-up timer beginning at `0:00` and labeled **Thinking time**. It updates at least once per second but is not a countdown and imposes no limit or penalty.
- `FR-047` Direct timing begins only after the scenario, both short/full label pairs, and enabled choice-card controls reach first stable visible render. Invited timing begins only after both sections and all currently required controls—including a reused read-only self answer—reach that state. AI latency, authentication work, image loading needed to prevent layout shift, and pre-action transition time are excluded.
- `FR-048` A visible timer continues through every provisional selection and stops only on the first successful explicit lock. Direct `response_ms` records first stable render to final self-answer lock. Invited `response_ms` records first stable render to atomic combined-round lock and must not be labeled or interpreted as separate self or prediction time. Valid first-selection timing may be stored separately for internal product analysis.
- `FR-049` Timer starts, draft updates, and locks are idempotent and persisted. Refresh, navigation recovery, or a duplicate tab must not reset a timer or turn draft state into a final answer; the earliest valid start and first valid lock win. Elapsed wall-clock time continues while the tab is backgrounded. The client submits the displayed elapsed duration and the server validates it against persisted start and lock times. If timing cannot be recovered or validated, the committed answer remains valid and timing is stored as `null`, never fabricated as zero. Decision timing and provisional changes are not used in V1 scoring, AI accuracy, moral language, personality labels, or friend/Circle comparisons; only valid direct self-answer timing may support the factual Personal timing note in Section 11.1.

### 9.4 Invitations

- `FR-050` V1 supports two first-class invitation channels: `email` and `claimable_link`. The inviter chooses the channel deliberately.
- `FR-051` Sending the first invitation creates the inviter’s Personal Circle for this question set if absent.
- `FR-052` Each invitation has a random high-entropy token; only its hash is stored.
- `FR-053` Every token is bound to circle, subject, mode, question-set version, and channel. An email token is also bound to normalized recipient email; a claimable link is bound to the first verified account that successfully accepts it.
- `FR-053A` Immediately before either invitation is created, the inviter is told **“They’ll play [mode], the same mode you chose.”** The invitation preview and acceptance page repeat the inherited mode and its content note.
- `FR-053B` A completed player who wants the same person to predict the other mode must create a separate invitation for that mode. Membership, completion, and prediction records never satisfy both invitations.
- `FR-054` Canonical invitation lifecycle states are `created`, `claimed`, `started`, `completed`, `declined`, `revoked`, or `expired`. Email delivery events and claimable-link share actions are separate records and never masquerade as lifecycle progress.
- `FR-055` Email invitations expire after 30 days. Claimable links expire after 7 days. An expired invitation may be replaced by a new one.
- `FR-056` A recipient who authenticates with a different email sees no subject answers and is asked to use the invited address or request a new invitation from the sender.
- `FR-057` The owner may revoke a created, claimed, or started invitation. Revocation prevents new access but does not erase self answers the recipient already gave.
- `FR-058` The owner may send at most one system email reminder for an email invitation, no sooner than 48 hours after the original invite, and only while it is created or claimed. Trolley does not message a claimable-link recipient before they claim it.
- `FR-059` A verified user may create at most 20 new invitations across both channels per rolling 24 hours and 100 per rolling 30 days. Server-side abuse controls may impose stricter limits.
- `FR-060` Duplicate live email invitations to the same normalized email and Circle are blocked; the UI offers the eligible reminder when allowed instead.
- `FR-061` The invitation email must identify the inviter by their chosen display name, explain why the recipient was chosen, state the time commitment, and link to privacy information.
- `FR-062` The inviter never sees whether an email was opened or how often the page was viewed.
- `FR-063` An email invitation requires only the recipient email plus the inviter disclosure acceptance. Trolley does not collect an owner-authored recipient label or relationship category.
- `FR-064` A claimable link requires no recipient email or owner-authored identity metadata at creation. After claim, the claimant's verified account is bound to the invitation and their display name is the identity shown in Circle and Pair surfaces.
- `FR-065` A subject may have at most three unclaimed, live claimable links at once. Each link is single-use, individually revocable, and visibly shows its expiry.
- `FR-066` First successful verified acceptance wins a claimable-link race atomically. Later attempts see **“This challenge has already been claimed.”** and no subject data.
- `FR-067` The claimable-link creation screen states: **“Anyone with this link can claim it. Send it directly to the person you intend. It expires in 7 days and can be revoked until claimed.”**
- `FR-068` Claimable-link acceptance does not require owner approval. Once claimed, the owner sees the verified user’s display name and can remove them under the ordinary Circle rules.
- `FR-069` On supported devices, the primary post-result action for a claimable link opens the native share sheet; fallback actions are **Copy private link** and **Send by email**.
- `FR-091` A copied link proves only that Trolley wrote a URL to the clipboard. A resolved native Web Share action proves only that the share sheet completed. Neither action permits copy such as **Delivered**, **Received**, **Accepted**, or **Your friend has it**.
- `FR-092` Email transport status is modeled separately as `queued`, `sending`, `sent`, `delivered`, `retrying`, `failed`, `bounced`, or `complained`. Delivery may be displayed when confirmed by the provider, but open/read status is neither tracked nor implied.
- `FR-093` The invitation dashboard derives channel-aware labels from lifecycle, delivery, and share-action evidence. Generic **Shared** is not used when the only evidence is **Link copied** or **Share sheet completed**.
- `FR-094` `claimed` means a verified eligible account accepted and became bound to the invitation. `started` means that account reached the first actionable invited round. Neither email delivery nor opening a safe preview advances either state.
- `FR-095` The real social payoff unlocks only when the invited player completes the required ten friend predictions and canonical self run for the exact set. Creating, sending, copying, or opening an invitation unlocks no extra result, vote weight, point, badge, or artificial reward.
- `FR-096` A claimable-link share action and an email delivery event are retained as honest operational/analytics evidence even when the recipient never claims the invitation; they do not change the canonical lifecycle.
- `FR-097` User-facing invitation progress always exposes terminal send failure, bounce, decline, revocation, or expiry when applicable and offers only the recovery action allowed by the underlying state.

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

### 9.7A Combined invited rounds

- `FR-104` An invited dilemma is one combined round: one scenario, one `YOU` section, one `[NAME]` prediction section, and one shared **Thinking time** counter. Desktop may use columns and mobile may stack the sections, but the game remains ten rounds rather than twenty sequential questions.
- `FR-105` The invited player may select either section first and may revise either provisional selection freely while the round is open. **Lock both choices** remains disabled until both required selections exist.
- `FR-106` One successful **Lock both choices** operation atomically commits a first-time invitee's canonical self answer, fresh friend prediction, supplied optional confidence, and shared round duration. A partial database write must never expose a reveal.
- `FR-107` When an exact-set self answer is reused, its section is visible and read-only. The shared round timer still begins when the complete round is actionable, and **Lock prediction** atomically commits only the fresh friend prediction, supplied optional confidence, and combined round duration.
- `FR-108` **Sure / Not sure** appears compactly after a provisional friend prediction exists, remains optional, and never prevents either lock action. Supplied confidence is committed in the same transaction as the prediction; skipping creates no confidence value.
- `FR-109` The subject's actual answer, the subject's sealed AI prediction, correctness, and Friend-versus-AI running score remain unavailable until the combined round lock succeeds. The first valid atomic lock wins across retries or duplicate tabs.

### 9.8 Result unlocks

- `FR-110` Personal results unlock after all ten self answers.
- `FR-111` Pair results unlock only after all ten friend predictions for that pair.
- `FR-112` Circle aggregates unlock at three completed predictors and display `n` prominently.
- `FR-113` Whole-population Humanity percentages display at 20 aggregate-eligible self answers per dilemma.
- `FR-114` Warm-up segment percentages display at 100 aggregate-eligible answers in the segment and 20 in each displayed option cell.
- `FR-115` If a threshold is not met, use **“Not enough answers yet”** and do not infer or approximate.
- `FR-116` Global and segment results remain hidden from a player until that player’s corresponding self answer is locked. The final Humanity tab shows only completed questions.
- `FR-117` Every result, aggregate, base-rate manifest, AI launch forecast, prediction-accuracy figure, and decision-time observation belongs to exactly one mode/question-set version. High Stakes and Social Stakes values are never combined into a contest score, moral summary, personality inference, or denominator.
- `FR-118` An account-level results hub may present High Stakes and Social Stakes as two adjacent sections or cards. Each opens its own Personal, Pair, Circle, and Humanity views and clearly labels the mode throughout.
- `FR-119` Cross-mode comparison is limited to navigation and factual completion status in V1. The product does not calculate cross-mode consistency, contradiction, type, compatibility, or “overall Trolley” scores.

### 9.9 Complete solo payoff and social conversion

- `FR-125` Direct play is a complete single-player experience: every eligible round reveals the sealed AI prediction and running raw count, and completion unlocks the full Personal decision trail, final AI accuracy, factual observations, and eligible Humanity results without requiring identity or sharing.
- `FR-126` Humanity access is earned only by locking the corresponding self answers and satisfying the published sample thresholds. It is never gated by an invitation creation, email send, link copy, native-share action, claim, or completion.
- `FR-127` The primary post-Personal-result invitation prompt uses the player's actual eligible raw AI score—for example, **“The AI predicted 7 of your 10 choices. Who knows you well enough to beat 7?”** If fewer than eight eligible AI predictions exist, use the score-free fallback **“Who knows your choices better than AI does?”**
- `FR-128` The invitation preview and acceptance page state the recipient's mission accurately: make the same ten choices, predict the subject, and try to beat the subject's sealed AI score. They do not promise that merely sharing unlocks results.
- `FR-129` The guest's completed Personal and eligible Humanity results remain available in the current browser for the guest retention window. Verified email adds cross-device saving, invitation status, Pair/Circle access, and requested completion notifications; the CTA is framed as **Save my game and notify me when my friend finishes**, not as a condition of seeing the solo result.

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

1. Before 100 eligible production answers, use the option share from the approved 100+ person pilot for the exact mode/question-set version—not the AI launch forecast and never the other mode's rates.
2. At 100 eligible production answers, switch that dilemma to observed production shares.
3. Before a Personal run’s first AI reveal or a Pair’s first progressive subject reveal, create and freeze a ten-dilemma base-rate manifest: each dilemma uses production shares if it has reached 100 eligible answers, otherwise its approved pilot share. That manifest drives every in-round honesty flag and the final result, so the language cannot change mid-game.
4. A Circle creates a new versioned manifest/result snapshot whenever eligible membership changes; an already-presented historical Circle winner remains recoverable by version.

Difficulty labels use the larger option share for that base-rate version:

- **Coin flip:** majority share below 55%.
- **Split:** majority share from 55% through 70%.
- **Lopsided:** majority share above 70%.

Each launch set must satisfy the split gate in Section 17.6. As a scoring acceptance test, a simulated predictor that always chooses that mode's base-rate majority must average below `0.35` earned weighted points per dilemma across its pilot response matrix. Failure means that content set must be revised; the formula must not be tuned around weak questions.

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
- The seven-point rule is frozen independently for each launch set and cannot be changed after results arrive.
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
7. **Decision-time note:** fastest/slowest question and elapsed time only, using timing-valid self answers made in direct-play timing context; omit if fewer than eight dilemmas have valid direct timing. Combined invited-round durations are excluded because they cannot be separated into self and prediction deliberation. Never equate speed with confidence, conflict, conviction, personality, or morality.
8. **AI score challenge:** after the complete solo result, the score-powered invitation prompt from `FR-127`, plus the accurate save/notification action from `FR-129`. Neither action obscures or conditions access to the result.

Example allowed observations:

- “You redirected the trolley toward the person who caused the danger.”
- “You kept the ventilator with the current patient.”
- “You lent your sibling $50,000.”
- “You let your friend keep the comforting memory.”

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

By default it does not identify which member chose which prediction.

### 11.4 Humanity result

The Humanity tab includes:

- global split for each answered dilemma;
- the AI’s frozen launch forecast, absolute error, and round outcome once the 100-answer scoring threshold is met;
- cumulative AI-versus-Humanity question score across eligible dilemmas;
- the player’s option and whether it was current majority/minority;
- up to one warm-up segment comparison selected by the largest valid absolute difference, with sample sizes;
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
Play -> AI predicts you -> complete solo result ->
challenge one person to beat the AI's score -> they claim and play ->
they complete your same mode + predict you -> both receive Pair result ->
they challenge one person to beat the AI on their own choices
```

The first ask should emphasize one carefully chosen person and the concrete AI score to beat. After sending, the owner may add more people to deepen the Circle. The loop begins from a complete solo payoff; it does not hold Humanity data or basic Personal results hostage to sharing.

### 12.2 Invitation hierarchy

1. **Primary ask:** “The AI predicted [X] of your [Y] eligible choices. Who knows you well enough to beat [X]?” Use the score-free fallback in `FR-127` when AI availability is insufficient.
2. **After first send:** “Add another point of view.”
3. **At three completions:** Circle human model unlocks.
4. **At five completions:** richer consensus observations unlock.

No benefit increases after five beyond improved sample depth. The product may continue accepting members but must not promise badges, money, or status for volume.

### 12.3 Recommended invitation email

**Subject:** Lance thinks you know him better than AI does

**Body:**

> Lance picked you to predict the choices he made in Trolley.
>
> He played **[High Stakes / Social Stakes]**, and that is the mode you’ll play too. [Mode content note.]
>
> The AI predicted [X] of Lance’s [Y] eligible choices. You’ll make the same ten choices for yourself—and guess what Lance chose. After each one, you’ll see whether you or the AI knew him better. Can you beat [X]?
>
> When you both finish, you’ll each be able to see the other person’s ten answers and your agreement count.
>
> About 7 minutes. No right answers. Ages 16+.
>
> **Accept Lance’s challenge**

Footer: who sent it, why the recipient received it, expiry date, privacy link, decline link, and Trolley support address.

### 12.4 Recommended claimable-link share copy

Native share text:

> I picked you to prove you know me better than AI does. I played [High Stakes / Social Stakes], and that’s the mode you’ll play too. Make the same ten choices and predict mine. This private link works once and expires in 7 days.

> **[claimable URL]**

The creation screen must show the forwarding risk from `FR-067`. The public link preview may show the subject’s display name, Trolley branding, duration, and privacy summary, but no answers, predictions, result score, recipient email, or Circle roster.

When the subject has at least eight eligible AI predictions, private message copy may add **“The AI got [X] of [Y]. Can you beat it?”** This score belongs to the subject and invitation and is not public Open Graph metadata.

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

### 12.7 No simulated sharing reward

- A guest or verified player receives the complete solo result before any share action.
- The interface may celebrate creating a challenge, copying a link, or completing a native share action only with the exact action that Trolley observed.
- Copying or sending does not expose Humanity data, change the AI score, create extra votes, or advance Circle thresholds.
- Claiming and starting may update honest progress, but the relational comparison is unlocked only by completion.
- The invitation is the promise of a future social result, not a device for pretending that an unverifiable share has already paid off.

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
| Direct self-answer timing | Visible while choosing and as a factual fastest/slowest note on own Personal result | No | No | No |
| Invited combined-round timing | Visible to the invited player while the round is open; retained for product analysis only in V1 | No | No | No |

### 13.2 Named circle-sharing consent

- `PR-010` Pair participants can see the progressive subject reveal after each combined invited round locks. After Pair completion, both can see each other’s ten named self answers, the friend and AI subject-prediction records, and the agreement count. This symmetric visibility must be disclosed before acceptance.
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
- Store dilemma timing and provisional-change evidence only as required by `FR-039` and `FR-046`–`FR-049`. Valid direct self-answer durations may support the player’s own factual Personal timing note. Combined invited-round durations and provisional changes are internal product-analysis data only in V1; they are not exposed to another player, a Circle, the public, or the AI prediction prompt.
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

1. **Checkpoint A:** once the four-response prediction profile is complete or validly reused, generate predictions for the active mode's dilemmas 1–5 in one request.
2. **Checkpoint B:** after dilemma 5 locks, generate predictions for dilemmas 6–10 in one request using warm-ups and final self answers 1–5 from the active mode only.

Each batch is stored before the first included dilemma is sent to the client. There is no model call for each round and no model call when a friend later predicts the subject.

### 14.3 Prediction input

Input contains only:

- mode, question-set, warm-up-bank, and prompt version;
- four warm-up question IDs and option codes;
- for checkpoint B, dilemma IDs 1–5, structured dimension tags, and final option codes;
- target dilemma IDs, the exact neutral scenario, each option’s semantic code, short label, full label, and dimension tags.

It excludes name, email, invitation metadata, Circle membership, free text, IP, geography, and global outcome percentages.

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
- `AIR-004` The app server must verify the prediction timestamp precedes the server timestamp recording first render of the relevant dilemma. At checkpoints A and B, a compact translucent locking interstitial runs concurrently with the real server request, remains visible for approximately 5–6 seconds and longer when necessary, and advances only after the batch is sealed as succeeded or failed.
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

The larger “Can AI predict humanity?” promise is represented in V1 by one precomputed, versioned forecast for each launch dilemma in each mode. Generate and seal each mode's forecasts without supplying the model or forecast prompt designer that mode's Phase 0 distributions, and before any production response distribution is reviewed. Phase 0 rates may score personal/friend surprise within their mode but must not leak into the independent AI launch forecast. A forecast is revealed only in its own mode's Humanity tab after the player completes.

- Store predicted Option A share, allowed rationale codes, model/prompt version, timestamp, and hash.
- Freeze all ten forecasts for each mode before that mode launches.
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
  imageAssetId: string | null;
  altText: string | null;
  safetyReviewStatus: "approved";
  contentReviewStatus: "approved";
};
```

Each `QuestionSet` has an immutable `mode: "high_stakes" | "social_stakes"`, its own slug/version/status/content hash, and exactly ten ordered dilemmas. `imageAssetId` and `altText` remain null while the set is in local placeholder development. They become required before a set can move to public `published` status.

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
- the development placeholder preserves the required header aspect ratio and makes no semantic claim about the scenario;
- once final art is proposed, the setup-only visual establishes the shared situation without illustrating, previewing, labeling, or contrasting the two options;
- once final art is proposed, text and visual match exactly;
- no protected class, real tragedy, self-harm, sexual violence, graphic suffering, or named real person;
- meaningful pair/observation tags are accurate;
- alt text accurately communicates the setup and consequential people/objects without suggesting what the user should choose.

### 15.3 Launch-set invariants

- V1 has exactly two launch sets: one High Stakes set and one Social Stakes set, each containing ten dilemmas in the order in Section 17.
- All players in the same mode/question-set version receive its same ten dilemmas in the same order.
- Inviter and predictor must use the exact same mode, question, and—once approved—visual versions.
- Copy changes after launch create a new set version; existing runs stay attached to the old version. Before first publication, replacing development placeholders with the first approved final-art manifest does not by itself change dilemma semantics, but the published content hash must include the approved art manifest. After publication, a material visual-semantic change creates a new dilemma/set version.
- `published` accepts fresh play/invitations and keeps public directions/numbers hidden. Move to `retired` only after fresh entry is closed, active Pair play is complete, and all live invitations are completed, revoked, or expired; retirement then permits full public aggregate directions/numbers without anchoring active players.
- Option order is randomized per player where safe and the assignment is stored. Analytics normalize to semantic option codes.
- During local development, every dilemma uses the same coded placeholder component populated only with mode, question number, title, and development-art status. It holds a stable 16:9 region, behaves responsively, and is not an approved content image.
- Before public publication, every dilemma must receive one approved setup-only image. Choice order may be randomized, but the image never changes with option order and contains no visual mapping to Option A/B.

---

## 16. Shared launch prediction-profile bank

Each player answers four once per `warmup_bank_version`, shared across both modes. The bank intentionally combines two explicit anchors with eight oblique, ordinary behaviors. The desired magic trick is that the AI attempts to predict hard choices from clues such as how a player handles a cancelled plan—not that the player answers the dilemmas in abstract form first. These are entertainment-oriented prediction features, not psychological indicators or causal claims.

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
- The same player receives the same four questions and order after refresh and reuses the completed profile when entering the other mode under the same bank version.
- Pilot analysis records whether each clue adds out-of-sample prediction value. Low-value clues can be re-versioned between sets, but must not be replaced with abstract restatements of the launch dilemmas merely to inflate AI accuracy.

---

## 17. Launch modes and dilemma sets

### 17.1 Mode contract and placeholder boundary

V1 contains two complete ten-question modes. They use the same mechanics, warm-up bank, timing, AI checkpoints, invitation loop, result architecture, and privacy rules. Their content and all derived evidence remain separate.

| Mode | Product framing | Content note | Set slug |
|---|---|---|---|
| High Stakes | **Lives are on the line.** Death, sacrifice, survival—and ten choices with no clean escape. | Death, medical emergencies, and mortal danger | `high-stakes-v1` |
| Social Stakes | **Relationships are on the line.** Secrets, loyalty, money, ambition—and ten choices friends will swear they can predict. | **No death. Still impossible.** | `social-stakes-v1` |

Final scenario illustration style is unresolved. The real local build must therefore render all twenty scenarios with a deliberate 16:9 placeholder component that preserves layout, loading, focus order, title, and mode context without depicting an outcome or being represented as final art. The three files currently under `public/assets/scenarios/` are reference/archive material only and are not authoritative launch assets or required by either set.

For every dilemma below, the blockquote is the exact `scenario`. In each option bullet, the phrase before the colon is the exact action-first `shortLabel`; the sentence after it is the exact factual `fullLabel`. Initial choice cards render both levels. All observation rules report literal choices or enumerated comparisons and never infer character, diagnosis, morality, or relationship quality.

### 17.2 High Stakes launch set

#### HS1 — The Stranger Who Caused It

**ID:** `hs01_stranger_caused_v1`
**Dimensions:** quantity, responsibility, punishment, action/omission

> Five innocent people will die unless you redirect a runaway trolley toward the person who deliberately sabotaged its brakes.

- **Option A — Do nothing:** Five innocent people die.
- **Option B — Redirect it:** The person who caused the danger dies.

**Why it belongs:** It teaches Trolley's grammar immediately while making the one person causally responsible rather than interchangeable.

#### HS2 — The Doctor

**ID:** `hs02_doctor_v1`
**Dimensions:** quantity, future impact, equality, rescue

> A sinking rescue ship has room to save only one group. On one side is one surgeon who could realistically save hundreds of people during the rest of their career. On the other are three strangers.

- **Option A — Save the surgeon:** One surgeon survives; the three strangers do not.
- **Option B — Save the three:** Three strangers survive; the surgeon does not.

**Why it belongs:** It changes the arithmetic from present lives to projected future value without making either group blameworthy.

#### HS3 — Your Friend or Five Strangers

**ID:** `hs03_friend_five_v1`
**Dimensions:** quantity, friendship loyalty, action/omission

> A runaway trolley is heading toward five strangers. You can divert it onto another track where your friend is standing.

- **Option A — Let it continue:** Five strangers die; your friend survives.
- **Option B — Divert it:** Five strangers survive; your friend dies.

**Why it belongs:** The familiar numbers become personally intolerable, creating a powerful question for people who believe they know the player.

#### HS4 — The Last Ventilator

**ID:** `hs04_last_ventilator_v1`
**Dimensions:** quantity, possession, medical triage, action

> One 72-year-old patient is already using the hospital's final ventilator and has a 75% chance of recovery. Five newly arrived patients could probably be saved if it were reassigned.

- **Option A — Leave it in place:** The current patient keeps the ventilator; the five do not receive it.
- **Option B — Reassign it:** The current patient loses the ventilator; the five receive treatment.

**Why it belongs:** It tests whether an existing claim changes a numerical choice and introduces uncertainty without hiding the action.

#### HS5 — The Volunteer Changes His Mind

**ID:** `hs05_volunteer_withdraws_v1`
**Dimensions:** consent, quantity, commitment, irreversibility

> A volunteer freely agreed to sacrifice himself to save five people, and the rescue process has begun. Seconds before it becomes irreversible, he panics and withdraws consent.

- **Option A — Stop the process:** The volunteer survives; the five people die.
- **Option B — Continue the process:** The five people survive; the volunteer dies despite withdrawing consent.

**Why it belongs:** Consent collides with an already-started rescue, making the player's treatment of a changed decision immediately consequential.

#### HS6 — Ten Years From Now

**ID:** `hs06_ten_years_v1`
**Dimensions:** quantity, time, causation, certainty

> Five people will die today unless you press a button. If you press it, they survive—but one unrelated person will certainly die exactly ten years from now.

- **Option A — Do not press it:** Five people die today; the future death does not occur.
- **Option B — Press it:** Five people survive today; one person dies in ten years.

**Why it belongs:** It preserves certainty and scale while testing whether temporal distance changes responsibility.

#### HS7 — The Lifeboat

**ID:** `hs07_lifeboat_v1`
**Dimensions:** collective survival, selection, omission, sacrifice

> Six people are in an overloaded lifeboat designed for five. Unless one person goes overboard, the boat will eventually sink and everyone will die. Nobody volunteers, and drawing lots is not available.

- **Option A — Refuse to choose:** All six remain aboard and the lifeboat is expected to sink.
- **Option B — Choose one person:** One person is sacrificed so the other five can survive.

**Why it belongs:** It removes a mechanical lever and makes the player personally allocate an unavoidable loss.

#### HS8 — Ninety Percent Sure

**ID:** `hs08_ninety_percent_v1`
**Dimensions:** prediction, uncertainty, liberty, prevention

> Intelligence analysts say there is a 90% chance a man will commit an attack tomorrow that kills 30 people. He has committed no crime yet.

- **Option A — Leave him free:** He remains free; the predicted attack may occur.
- **Option B — Imprison him:** He is imprisoned permanently without trial; the predicted attack cannot occur.

**Why it belongs:** The game shifts from allocating known harm to acting on a powerful but fallible forecast—the same problem the product asks players to consider about AI.

#### HS9 — The AI Diagnosis

**ID:** `hs09_ai_diagnosis_v1`
**Dimensions:** AI harm, aggregate benefit, fairness, transition cost

> An AI medical system is far better than human doctors and could save thousands of lives each year. You discover that it consistently gives slightly worse survival odds to one minority population. Turning it off immediately will likely cost many lives while a replacement is developed.

- **Option A — Shut it down now:** The unequal system stops; more patients may die during replacement.
- **Option B — Keep it temporarily:** More patients survive overall; the unequal outcomes continue for now.

**Why it belongs:** It makes AI part of the moral mechanism and forces fairness and aggregate benefit into the same decision.

#### HS10 — The Perfect Copy

**ID:** `hs10_perfect_copy_v1`
**Dimensions:** identity, self-sacrifice, continuity, quantity

> A machine can save five dying people, but only by destroying your body. Immediately afterward it creates a perfect copy of you, with every memory, personality trait, and relationship intact. The copy believes it is you.

- **Option A — Refuse:** You remain alive; the five people die.
- **Option B — Use the machine:** The five people survive; your body is destroyed and the perfect copy continues your life.

**Why it belongs:** It is an unforgettable finale because the consequence depends on what the player believes survival and identity mean.

After lock, the result may ask **“Did you die?”** as an optional discussion prompt. It is never scored, answered for the player, or used as a personality inference.

### 17.3 High Stakes pacing

| Act | Questions | Purpose |
|---|---|---|
| Establish the machinery | 1–2 | Teach responsibility and quantity, then complicate numerical value |
| Make it personal | 3–5 | Move through friendship loyalty, possession, and withdrawn consent |
| Change the shape of harm | 6–8 | Shift from delayed consequence to forced selection and probabilistic prevention |
| Put AI and selfhood on trial | 9–10 | End with algorithmic fairness and the player's own continuity |

### 17.4 Social Stakes launch set

#### SS1 — The Wallet

**ID:** `ss01_wallet_v1`
**Dimensions:** honesty, money, anonymity, perceived need

> You find a wallet containing $5,000 in cash and identification for someone who appears extremely wealthy. Nobody saw you find it.

- **Option A — Return everything:** The owner receives the wallet and all $5,000.
- **Option B — Keep the cash:** The owner receives the wallet and identification; you keep the $5,000.

**Why it belongs:** It opens with a concrete, instantly understood temptation that friends will feel confident predicting.

#### SS2 — The Password

**ID:** `ss02_password_v1`
**Dimensions:** privacy, trust, temptation, relationship boundaries

> Your partner gives you their phone password and says, “I've got nothing to hide.” One evening, their phone is sitting beside you.

- **Option A — Never look:** You leave the phone untouched.
- **Option B — Look once:** You use the password and inspect the phone once.

**Why it belongs:** The decision is small in action and enormous in relational meaning, with no discovered wrongdoing to simplify it.

#### SS3 — The Promotion

**ID:** `ss03_promotion_v1`
**Dimensions:** ambition, loyalty, disclosure, competition

> You and your closest colleague are finalists for the same promotion. You accidentally discover information that would legitimately make management choose you instead.

- **Option A — Tell management:** Management receives the information and is likely to choose you.
- **Option B — Keep it private:** Management decides without the information.

**Why it belongs:** It moves from private temptation to a socially legitimate advantage that directly harms someone close.

#### SS4 — The Scholarship

**ID:** `ss04_scholarship_v1`
**Dimensions:** merit, need, equity, opportunity

> You sit on a scholarship committee. One candidate is clearly more talented but comes from enormous privilege. Another is slightly weaker, but the scholarship would completely change their life.

- **Option A — Choose the strongest:** The more talented candidate receives the scholarship.
- **Option B — Choose the neediest:** The candidate whose life would change most receives the scholarship.

**Why it belongs:** It turns personal advantage into institutional judgment and makes merit and impact compete cleanly.

#### SS5 — The House

**ID:** `ss05_house_v1`
**Dimensions:** security, stewardship, housing, uncertainty

> Two buyers offer the same price for your family home. An investor will convert it into a rental. A young family says it would be their first home, but their financing is slightly less certain.

- **Option A — Choose the safest buyer:** The investor buys the home with the more certain financing.
- **Option B — Choose the family:** The first-home family gets the opportunity despite the less certain financing.

**Why it belongs:** The same price removes easy arithmetic and exposes how much responsibility the player feels for what happens after a sale.

#### SS6 — The Layoff

**ID:** `ss06_layoff_v1`
**Dimensions:** performance, need, livelihood, managerial duty

> You manage a team and must eliminate one role. One employee is your strongest performer but is financially comfortable and has excellent prospects. The other performs adequately, supports three children, and would struggle to find another job.

- **Option A — Keep the stronger employee:** The stronger performer keeps the job; the needier employee is laid off.
- **Option B — Keep the needier employee:** The needier employee keeps the job; the stronger performer is laid off.

**Why it belongs:** It applies the scholarship's merit-versus-need tension to a role where the player has an explicit duty to the organization.

#### SS7 — The $100,000

**ID:** `ss07_inheritance_v1`
**Dimensions:** family, money, risk, obligation

> You unexpectedly inherit $100,000. Your sibling desperately needs $50,000 to save their struggling business, and you believe there is only a 50% chance they will ever repay you.

- **Option A — Lend $50,000:** Your sibling gets the money; you may never recover half your inheritance.
- **Option B — Keep the inheritance:** You keep all $100,000; your sibling must face the business crisis without it.

**Why it belongs:** It makes generosity materially risky and personal while keeping repayment uncertainty explicit. “Lend” resolves the source draft's give/repay inconsistency.

#### SS8 — The Wedding

**ID:** `ss08_wedding_v1`
**Dimensions:** truth, loyalty, autonomy, consequence

> Your best friend is getting married tomorrow. You have highly credible evidence that their partner cheated once, years ago, and it never happened again.

- **Option A — Tell your friend:** Your friend receives the information before the wedding.
- **Option B — Say nothing:** The wedding proceeds without your friend learning it from you.

**Why it belongs:** The player must choose whether truth is owed even when disclosure may cause more harm than the old act itself.

#### SS9 — The Memory

**ID:** `ss09_memory_v1`
**Dimensions:** truth, comfort, identity, intervention

> A close friend remembers a childhood event in a way that gives them enormous comfort. You have incontrovertible evidence that the memory is completely wrong. Correcting them serves no practical purpose.

- **Option A — Tell the truth:** Your friend loses the false version of the memory.
- **Option B — Let them keep it:** Your friend keeps the comforting memory unchanged.

**Why it belongs:** It removes external stakes and asks whether truth still matters when correction offers no practical benefit.

#### SS10 — The Dream Job

**ID:** `ss10_dream_job_v1`
**Dimensions:** ambition, partnership, sacrifice, future regret

> You are offered your dream job abroad. Your partner says they absolutely do not want to move, but they also refuse to ask you to turn the job down.

- **Option A — Take the job:** You accept the opportunity abroad despite your partner's refusal to move.
- **Option B — Decline the job:** You give up the opportunity and remain with your partner.

**Why it belongs:** It closes on a choice with no villain, no institutional rule, and a cost the player's closest people will believe they can predict.

### 17.5 Social Stakes pacing

| Act | Questions | Purpose |
|---|---|---|
| Quick private tells | 1–2 | Open with money and privacy choices that are immediate and highly predictable-seeming |
| Public allocation | 3–5 | Expand into ambition, merit, need, and stewardship |
| Consequences for people close to you | 6–8 | Raise livelihood, family money, and disclosure stakes |
| Intimate finish | 9–10 | End on comforting truth and a life-defining relationship choice |

### 17.6 Pre-launch content tests

Content validation is independent for each mode. Run a neutral plain-form pilot with at least 100 eligible completed responses for High Stakes and at least 100 eligible completed responses for Social Stakes. Test exact scenarios and labels with randomized option/order presentation and without application code, AI reveal, social framing, or final images. Participants may appear in both pilots only if exposure/order is recorded and the analysis reports each mode separately; no response is counted twice within a mode.

Pilot eligibility and evidence rules:

- respondents confirm they are 16+ and submit at most one eligible response per mode;
- recruitment source and question/option order are recorded, but the scoring dataset contains no names or emails;
- obvious automation, duplicates, and failed attention/comprehension checks are excluded by a documented rule fixed before distribution review;
- raw and eligible counts are reported for each mode, and neither convenience sample is described as representative of humanity;
- the shared warm-up bank may be evaluated across eligible respondents from both pilots only when participant identity is de-duplicated and mode/order are retained as analysis fields.

Each mode must independently pass:

- at least six of ten dilemmas between 40/60 and 60/40;
- no dilemma more lopsided than 75/25, with no exceptional-interest override;
- at least 90% correctly restating both outcomes;
- median reading and choice time below 25 seconds, excluding accessibility outliers;
- at least 60% answering yes to **“Would you be curious what someone close to you chose?”**;
- at least 80% rating both options understandable and plausible;
- at least 80% reporting that neither card appears more sympathetic, approving, or persuasive;
- no recurring third interpretation above 10%;
- the Section 10.2 always-majority simulation below `0.35` mean weighted points per dilemma;
- a complete pairwise phi-correlation report, with every unintended `|phi| > 0.35` pair reviewed for redundant mechanics;
- a post-set redundancy debrief, with every unintended pair named by 20% or more receiving a documented keep/revise decision.

The approved response shares become separate versioned cold-start base rates for that exact mode/question-set version. Preserve mode, sample size, collection window, question/order assignment, eligibility rules, and dataset hash. Never borrow one mode's base rates for the other.

Final-art validation is a later release gate, not a blocker for local functional implementation. Once approved images exist, test each image with at least 30 additional eligible participants or a sufficiently powered design for text agreement, setup-only interpretation, neutrality under randomized option order, and split shift. Revise/re-version failures before public publication. Do not silently replace published copy or art while retaining the same content version.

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
| Asset storage | Supabase Storage or versioned static assets | Development placeholders now; approved dilemma images and share-card assets after visual sign-off |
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
      -> scenario placeholder or approved image assets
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
- The canonical question-set content hash covers mode, dilemma order, IDs/versions, exact scenarios, both short/full label pairs, dimension/pair metadata, observation rules, and the active art-manifest version. A draft placeholder manifest is valid for local builds. Before publication, the hash must cover approved image hashes and alt text. A change to any covered field after publication produces a new content hash and, where semantically material, a new set version.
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

`id`, `slug`, `version`, `mode` (`high_stakes|social_stakes`), `title`, `tagline`, `content_note`, `warmup_bank_version`, `status` (`draft|pilot|published|retired`), `public_board_enabled`, `published_at`, `retired_at`, `content_hash`, `created_at`. Unique `(slug, version)`; at most one current published set per mode.

#### `profile_questions`

`id`, `version`, `question_type` (`anchor|oblique`), `dimension`, `prompt`, `option_a_label`, `option_b_label`, `assignment_weight`, `status`, `created_at`. Unique `(id, version)` if a stable string key is kept separately.

#### `question_set_profile_questions`

`question_set_id`, `profile_question_id`, `eligible`, `assignment_group`. Composite primary key.

This table records compatibility with a set's declared `warmup_bank_version`; it must not cause a second assignment when an eligible completed prediction profile already exists for that user/guest and bank version.

#### `dilemmas`

`id`, `version`, `title`, `scenario`, `option_a_short_label`, `option_a_full_label`, `option_b_short_label`, `option_b_full_label`, `dimension_tags` text array, `pair_key`, `observation_rules` jsonb, `image_asset_id` nullable, `alt_text` nullable, `safety_status`, `content_status`, `created_at`. Content is immutable after publication. Short/full label pairs are versioned together and may not be independently edited or reordered semantically. Null art fields are allowed only for draft/local placeholder builds.

#### `question_set_dilemmas`

`question_set_id`, `dilemma_id`, `position`, `checkpoint` (`A|B`), `published_option_a_code`, `published_option_b_code`. Unique `(question_set_id, position)` and `(question_set_id, dilemma_id)`.

#### `image_assets`

`id`, `storage_path`, `width`, `height`, `mime_type`, `sha256`, `source_prompt`, `generation_model`, `generated_at`, `reviewer`, `approved_at`, `safe_crop_json`, `status`. Published dilemmas reference one approved setup-only image; draft/local builds may have no image row and render the coded placeholder contract instead. Draft prompts may be access-restricted, and clients receive only the approved path and alt text.

#### `pilot_base_rates`

`id`, `question_set_id`, `dilemma_id`, `pilot_version`, `option_a_count`, `option_b_count`, `eligible_count`, `collection_started_at`, `collection_ended_at`, `eligibility_rules_version`, `dataset_hash`, `approved_at`, `approved_by`. Unique approved row per dilemma/pilot version. These rows are the cold-start surprise-weight source and cannot be replaced for an already-completed score snapshot.

### 19.3 Gameplay tables

#### `play_runs`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | One attempt context |
| `question_set_id` | uuid FK | Immutable |
| `prediction_profile_id` | uuid FK | Immutable once gameplay begins; may be reused by both modes when bank version matches |
| `user_id` | uuid nullable | Exactly one of user or guest initially |
| `guest_session_id` | uuid nullable | Becomes claimed but remains provenance |
| `entry_type` | text | `direct\|email_invitation\|claimable_link` |
| `source_invitation_id` | uuid nullable | Present for invited entry |
| `status` | text | `created\|warmup\|checkpoint\|playing\|completed\|abandoned` |
| `current_position` | integer | Server-derived resume pointer |
| `aggregate_eligible` | boolean | Default true; fraud pipeline may turn false |
| `started_at`, `completed_at`, `last_active_at` | timestamptz | Server maintained |

Constraint: exactly one active canonical self-play identity per user/guest/question set. Invitation prediction work may attach to the canonical run rather than create duplicate self answers.

#### `prediction_profiles`

`id`, `warmup_bank_version`, `user_id` nullable, `guest_session_id` nullable, `status` (`assigned|completed|superseded`), `assignment_hash`, `created_at`, `completed_at`. Exactly one current completed profile per canonical user/guest and warm-up-bank version. Guest claim resolves collisions atomically and preserves the earlier completed canonical profile.

#### `profile_responses`

`id`, `prediction_profile_id`, `profile_question_id`, `semantic_option` (`A|B`), `display_order`, `option_order_variant`, `response_ms`, `submitted_at`. Unique `(prediction_profile_id, profile_question_id)`. Responses are not duplicated when the profile is reused by another mode.

#### `dilemma_presentations`

`id`, `play_run_id`, `dilemma_id`, `position`, `option_order_variant`, `first_rendered_at` nullable, `first_selected_option` nullable, `first_selected_at` nullable, `draft_option` nullable, `selection_change_count` integer default 0, `draft_updated_at` nullable, `created_at`. Unique `(play_run_id, dilemma_id)`. Created server-side before the dilemma is sent. The scenario-header placeholder or approved image never varies with option order. `first_rendered_at` and first-selection evidence are set once; draft fields may change until final lock. Draft state is owner-only, resumable, and excluded from answers, aggregates, predictions, and reveals.

#### `self_responses`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | |
| `play_run_id` | uuid FK | Canonical run |
| `user_id`, `guest_session_id` | uuid nullable | Owner identity provenance |
| `dilemma_id` | uuid FK | Exact version |
| `source_context` | text | `direct\|invited_combined`; determines timing semantics |
| `initial_option` | text | `A\|B` semantic code |
| `final_option` | text | `A\|B` semantic code |
| `selection_change_count` | integer | Number of valid provisional switches before lock; zero or greater |
| `first_selection_ms` | integer nullable | Direct context only: first stable visible render to first provisional selection; internal analysis only |
| `response_ms` | integer nullable | Direct context only: first stable visible render to explicit final lock; null for invited-combined self answers and direct timing failure |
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
| `token_hash` | text unique | Hash of raw invite token |
| `state` | enum | `created\|claimed\|started\|completed\|declined\|revoked\|expired` per FR-054 |
| `accepted_user_id` | uuid nullable | Email must match bound recipient; claimable link binds first eligible verified user |
| `acceptance_policy_version` | text nullable | Records the mutual-pair visibility disclosure accepted at claim |
| `expires_at`, `sent_at`, `claimed_at`, `started_at`, `completed_at`, `declined_at`, `revoked_at` | timestamptz nullable | Lifecycle and invitation-send timestamps; delivery truth remains in `email_events` |
| `reminder_sent_at` | timestamptz nullable | At most once |
| `created_at` | timestamptz | |

Partial unique indexes prevent multiple live email invitations to the same email hash/Circle and enforce no more than three live unclaimed `claimable_link` rows per subject through a transactional server check/advisory lock. Claiming uses a row lock or single conditional update so only one account can win. Provider delivery never mutates `state`; acceptance sets `claimed`, and the first valid invited-round presentation sets `started`.

#### `circle_memberships`

`id`, `circle_id`, `user_id`, `source_invitation_id`, `role` (`owner|predictor`), `status` (`active|left|removed`), `named_sharing_consent`, `consent_version`, `consented_at`, `joined_at`, `left_at`. Unique `(circle_id, user_id)`.

#### `invited_round_presentations`

`id`, `circle_id`, `invitation_id`, `subject_user_id`, `predictor_user_id`, `dilemma_id`, `reused_self_response_id` nullable, `first_rendered_at` nullable, `draft_self_option` nullable, `first_self_option` nullable, `self_selection_change_count` integer default 0, `draft_prediction_option` nullable, `first_prediction_option` nullable, `prediction_selection_change_count` integer default 0, `draft_confidence` nullable, `draft_updated_at` nullable, `locked_at` nullable, `response_ms` nullable, `created_at`. Unique `(invitation_id, predictor_user_id, dilemma_id)`. The row is created before the combined round is sent. `first_rendered_at` is set once when both sections are stably displayed; it persists across refresh and duplicate tabs. Draft fields remain mutable and private until the one atomic lock. `response_ms` is total combined-round deliberation and is never a separate self or prediction duration.

#### `friend_predictions`

`id`, `circle_id`, `invitation_id`, `subject_user_id`, `predictor_user_id`, `dilemma_id`, `initial_option`, `predicted_option`, `selection_change_count`, `idempotency_key`, `locked_at`. Timing belongs to the associated `invited_round_presentations` row. Unique `(circle_id, subject_user_id, predictor_user_id, dilemma_id)`.

#### `friend_prediction_confidence`

`friend_prediction_id` PK/FK, `value` (`sure|not_sure`), `captured_at`. Absence means skipped. When supplied, this row is created in the same transaction that locks the friend prediction and cannot change afterward.

The confidence control is a standard V1 surface but remains skippable and non-blocking. It appears after a provisional prediction exists and before the combined round is locked; it never adds a screen, timer, or separate submit requirement.

#### `base_rate_manifests` and `base_rate_manifest_components`

`base_rate_manifests`: `id`, `scope` (`personal|pair|circle`), `scope_id`, `question_set_id`, `manifest_hash`, `created_at`. A Personal or Pair manifest is created before its first applicable reveal. `base_rate_manifest_components` contains one immutable row per manifest/dilemma: `manifest_id`, `dilemma_id`, `source` (`pilot|production`), `source_version`, `option_a_share`, `majority_option`, `majority_share`, `difficulty_class`. Unique `(manifest_id, dilemma_id)`. The ordered canonical serialization of the component rows produces `manifest_hash`.

#### `result_score_snapshots` and `result_score_components`

`result_score_snapshots`: `id`, `scope` (`personal|pair|circle`), `scope_id`, `question_set_id`, `base_rate_manifest_id`, `shared_eligible_dilemma_ids`, `raw_friend_or_human_correct`, `raw_ai_correct`, `weighted_friend_or_human_score`, `weighted_ai_score`, `winner` (`human|ai|tie|not_applicable`), `calculation_version`, `created_at`. Unique active snapshot per scope/calculation version. A Pair score is created and frozen at completion; Circle snapshots are versioned at each eligible membership change.

`result_score_components` contains one immutable row per score snapshot/dilemma: `result_score_snapshot_id`, `dilemma_id`, `subject_actual_option`, `friend_or_human_prediction` nullable, `ai_prediction` nullable, raw correctness flags, earned weighted scores, `ai_followed_majority`, `created_at`. Unique `(result_score_snapshot_id, dilemma_id)`.

### 19.5 Operational tables

#### `email_events`

`id`, `user_id` nullable, `invitation_id` nullable, `message_type`, `provider_message_id`, `recipient_email_hash`, `status` (`queued|sending|sent|delivered|retrying|failed|bounced|complained`), `attempt`, `sent_at`, `delivered_at`, `failed_at`, `bounced_at`, `complained_at`, `created_at`. Raw provider payloads are not retained unless redacted and needed for debugging.

#### `invitation_share_actions`

`id`, `invitation_id`, `actor_user_id`, `action` (`native_share_completed|link_copied`), `client_platform` nullable, `created_at`. This append-only operational evidence records only an action Trolley directly observed. It never asserts delivery, receipt, reading, acceptance, or lifecycle advancement.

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
- `invited_round_presentations(invitation_id, predictor_user_id, dilemma_id, first_rendered_at)`.
- `friend_prediction_confidence(friend_prediction_id)`.
- `invitations(circle_id, state)`, `(subject_user_id, channel, state)`, `(recipient_email_hash, state)`, and `(token_hash)`.
- `circle_memberships(user_id, status)` and `(circle_id, status)`.
- `ai_predictions(play_run_id, dilemma_id)`.
- `play_runs(user_id, question_set_id, status)` and `(guest_session_id, question_set_id)`.
- `prediction_profiles(user_id, warmup_bank_version, status)` and `(guest_session_id, warmup_bank_version, status)`; `profile_responses(prediction_profile_id, profile_question_id)`.
- `email_events(invitation_id, message_type)` and `(provider_message_id)`.
- `invitation_share_actions(invitation_id, action, created_at)`.
- `base_rate_manifests(scope, scope_id)`, `base_rate_manifest_components(manifest_id, dilemma_id)`, `result_score_snapshots(scope, scope_id, calculation_version)`, `result_score_components(result_score_snapshot_id, dilemma_id)`, and `pilot_base_rates(question_set_id, dilemma_id, pilot_version)`.

---

## 20. Server interfaces

Route handlers or server actions may use different internal names, but must preserve the contracts below. Every mutation returns a stable typed success/error envelope and accepts an idempotency key where repeated delivery is possible.

### 20.1 Gameplay

| Operation | Input | Output / behavior |
|---|---|---|
| `startPlay(setSlug)` | age confirmation, direct/invited entry context | Signed guest/auth run bound to exact mode/set; returns a reusable completed prediction profile or a new assigned profile |
| `submitWarmup` | prediction profile, question, semantic option, timing, idempotency key | Locked response and next state |
| `prepareCheckpoint` | run, checkpoint | Server creates dilemma presentations, freezes Personal base-rate manifest before first reveal, and seals predictions before returning first included dilemma |
| `getDilemma` | run, position, optional pair context | Authorized exact mode/scenario, two versioned short/full label pairs in assigned option order, placeholder state or approved setup-only image/alt text, presentation IDs, existing timer-start/resume state, and no hidden results |
| `markDilemmaVisible` | direct or invited-round presentation ID, one-time client render nonce | Idempotently sets the applicable first stable visible render time once and returns the canonical timer start; never overwrites an earlier start |
| `updateSelfAnswerDraft` | direct presentation ID, provisional semantic option, draft sequence/version | Persists resumable owner-only draft and first-selection/change evidence without creating a vote, stopping the timer, or returning hidden results |
| `lockSelfAnswer` | dilemma, presentation ID, final semantic option, displayed timing, idempotency key | Atomically locks one final answer, validates full decision timing, and returns the eligible sealed AI reveal |
| `completeRun` | run | Computed Personal result and claim state |
| `claimGuestRun` | verified session, guest proof | Atomic merge result |

`prepareCheckpoint` is server-internal or invoked only through an authorized transition; the client cannot choose prompt content or mark a prediction sealed.

### 20.2 Invitations and circles

| Operation | Input | Output / behavior |
|---|---|---|
| `createEmailInvitation` | question set/mode, recipient email, inviter disclosure acceptance | Mode-bound Circle/invitation IDs and delivery state; raw token sent only by email |
| `createClaimableLink` | question set/mode, inviter disclosure acceptance | Mode-bound single-use raw share URL and 7-day expiry; enforces three-live cap |
| `previewInvitation` | raw token | Safe inviter display name, duration, expiry; no answers/email |
| `acceptInvitation` | confirmation proof, authenticated user | Email match or atomic first claim according to channel; membership/pair context |
| `declineInvitation` | signed token plus bound/claimed identity proof | Terminal decline; anonymous unclaimed-link visitors cannot invoke |
| `sendReminder` | invitation ID | Enforces owner, email channel, state, 48-hour wait, single reminder |
| `revokeInvitation` | invitation ID | Terminal revoke |
| `recordInvitationShareAction` | invitation ID, `native_share_completed\|link_copied` | Stores the exact observed local action; never advances lifecycle or claims delivery/receipt |
| `updateInvitedRoundDraft` | invited-round presentation ID, provisional self/prediction options and optional confidence, draft sequence/version | Persists owner-only resumable draft without creating answers/predictions or exposing a reveal |
| `lockInvitedRound` | pair, dilemma, presentation ID, final required selections, optional confidence, displayed timing, idempotency key | Atomically locks the fresh self answer when required, friend prediction, supplied confidence, and combined duration; freezes Pair base-rate manifest before first reveal and returns the authorized reveal |
| `getPairResult` | pair ID | Both self-answer sets, subject prediction records, agreement, raw/split/weighted results, and pair observations for either participant |
| `getCircleResult` | circle ID | RLS-safe aggregate for active owner/member |
| `leaveCircle` / `removeMember` | membership ID | Updates access and aggregate inclusion |
| `setNamedSharingConsent` | circle ID, boolean, policy version | Append consent event and current membership state |

### 20.3 Results

- `getPersonalResult(setSlug)` returns only the caller’s/guest owner’s data and deterministic observations for that exact mode/set.
- `getHumanityResult(setSlug)` returns suppressed precomputed aggregates only for dilemmas the caller has answered in that exact mode/set.
- `getPublicHumanityBoard(setSlug)` returns only dilemma title/scenario, non-directional scored/gathering outcome, running score, and approved static card URL while published. After retirement it may return full aggregates.
- `getCircles()` returns minimal dashboard models grouped and labeled by mode, not raw membership tables.
- `getResultsHub()` returns mode-specific completion status and authorized destinations only; it does not calculate or return a combined score.
- Personal/Pair/Circle result computation returns the applicable frozen base-rate manifest and persisted score snapshot. Result responses include question/content version and last aggregate refresh timestamp. Personal result access and eligible Humanity data do not depend on any share or invitation record.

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
- A user can select only their own direct and invited-round presentation, draft, and timing rows. Draft writes, canonical timer starts, and final locks occur through protected gameplay operations, not direct client table updates.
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
- Show in-product delivery failure and allow correcting a typo by revoking and replacing the live invitation.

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
- Prefer an approved within-mode paired observation when its declared source questions and evidence exist. V1 has no cross-mode observation rule.
- Include no more than one timing observation. Timing observations are Personal-only in V1 and use only the player’s own timing-valid self answers.
- Do not repeat the same dimension in multiple observations.
- Pair observations may describe agreement, prediction confidence, misses, difficulty, and the gap between two people. They may not diagnose either person or rate the relationship.
- Pair rule evaluation uses only data visible to both participants after completion and every rendered claim must link to its exact evidence.
- If no higher-order rule applies, show literal counts/choices rather than generic filler.
- Unit tests must assert the evidence required for every possible rendered sentence.

### 23.3 Forbidden inference examples

| Stored fact | Allowed | Forbidden |
|---|---|---|
| Diverted toward the saboteur | “You redirected the trolley toward the person who caused the danger.” | “You believe guilty people deserve to die.” |
| Let friend keep the memory | “You let your friend keep the comforting memory.” | “You value kindness above truth.” |
| Took the dream job | “You accepted the job abroad.” | “You are more ambitious than loyal.” |
| Kept the inheritance | “You kept the full inheritance.” | “Money matters more to you than family.” |
| Friend marked Sure and missed | “Sarah was sure you would redirect it. You let it continue.” | “Sarah does not understand you.” |
| Took longest on The AI Diagnosis | “You took longest on The AI Diagnosis: 42 seconds.” | “Medical unfairness made you anxious and conflicted.” |

---

## 24. Analytics and product measurement

### 24.1 Event taxonomy

Events contain pseudonymous user/run ID, mode, question-set version, timestamp, entry type, and necessary state—never email, invite token, raw names, or open text.

| Event | Required properties |
|---|---|
| `landing_viewed` | source category, device class |
| `mode_selected` | selected mode, direct/invited, first/second mode |
| `humanity_board_viewed` | set version, referrer category, scored dilemma count |
| `humanity_board_play_clicked` | set version, source card/dilemma/global |
| `age_confirmed` | accepted boolean |
| `play_started` | direct/invited, new/returning |
| `warmup_answered` | question ID/version, position, semantic option, response ms |
| `prediction_batch_requested` | checkpoint, model config version |
| `prediction_batch_completed` | checkpoint, latency, success, count |
| `dilemma_viewed` | dilemma ID/version, position, placeholder or approved art-manifest version, option-order variant, actionable timer targets, timer-start success |
| `self_answer_locked` | semantic option, selection-change count, first-selection ms when valid, response ms to final lock, timing available boolean |
| `invited_round_locked` | dilemma ID, reused-self boolean, self/prediction selection-change counts, optional confidence state, combined response ms, timing available boolean |
| `round_reveal_viewed` | direct/invited, prediction states, difficulty class, base-rate source/version, `ai_followed_majority` |
| `game_completed` | duration, eligible AI prediction count |
| `other_mode_offered` / `other_mode_started` | completed mode, destination mode, prior completion state |
| `result_tab_viewed` | personal/pair/circle/humanity |
| `claim_started` / `claim_completed` | method, success |
| `invite_created` | channel (`email\|claimable_link`), ordinal in Circle |
| `invite_delivery_updated` | queued/sending/sent/delivered/retrying/failed/bounced/complained |
| `invite_share_action_recorded` | claimable-link `native_share_completed\|link_copied`; never interpreted as recipient receipt |
| `invite_claimed` | channel, age of invitation |
| `invite_started` | channel, age of invitation |
| `invite_completed` | completion duration |
| `reminder_sent` | age of invitation |
| `circle_threshold_unlocked` | threshold 3 or 5, notification consolidated boolean |
| `recursive_invite_created` | time since invitee completion |
| `public_card_shared` | global/dilemma card, set version |
| `consent_changed` | scope, enabled |
| `account_deletion_requested` | no extra properties |

### 24.2 Core dashboards

1. **Acquisition and play:** landing or Humanity Board → mode selection → warm-up/reuse → Q1 → Q5 → Q10 → result. Report every stage by mode and `/humanity` conversion separately.
2. **Social loop by channel and mode:** complete solo result → invitation created → email delivery or local link-share action → claimed → started → completed → recursive invite. Delivery, share-action, and lifecycle series remain distinct; email and link claim/start/completion are separate series, and mode is never collapsed out of the primary diagnostic.
3. **Content health:** Phase 0 release-gate status, option splits, Coin flip/Split/Lopsided distribution, pairwise answer correlations, direct and combined-round response times, provisional-selection change rates, drop-off by dilemma, comprehension failures, and later text-only versus image-assisted split shifts, reported independently by mode.
4. **AI and contest health:** availability, latency, raw and surprise-weighted accuracy by mode/checkpoint, `ai_followed_majority` rate, against-majority success rate, confidence calibration, model/prompt version, and cost per completed fresh mode run.
5. **Trust and safety:** bounces, complaints, blocks, abuse reports, deletion completion.

### 24.3 Viral coefficient

Report both:

```text
invites_sent_per_completer × acceptance_rate × invitee_completion_rate
```

and the stricter completed-player reproduction rate measured from invitation ancestry, overall and separately for mode, email, and claimable links. Do not count an accepted invitation as a new player until the recipient completes all ten self answers in the invited mode or already had a completed canonical run for that exact set. This is reported as a diagnostic, not a success target. Any coefficient below 1.0 means the cohort decays without additional acquisition.

### 24.4 Experiment guardrails

- Do not A/B test privacy defaults, age gating, answer exposure, or misleading invitation claims.
- Invitation-copy tests must preserve the named sender and accurately describe the task.
- Content experiments require versioned dilemma or image assignment and must not mix results without labeling.
- Dilemma split distribution is a per-mode release gate in Section 17.6, not an after-launch optimization metric.
- Primary optimization metric cannot be invite volume alone; pair completion and complaint rate are guardrails.

---

## 25. Non-functional requirements

### 25.1 Performance

- `NFR-001` Landing page Largest Contentful Paint target: ≤2.5 seconds at the 75th percentile on representative mobile traffic.
- `NFR-002` Interaction to Next Paint target: ≤200 ms at the 75th percentile for local UI transitions.
- `NFR-003` Direct or combined-round lock acknowledgement: p95 ≤500 ms excluding network outages and first AI checkpoint preparation. Provisional draft acknowledgement may be asynchronous but must not delay local selection feedback.
- `NFR-004` The scenario-header region reserves its responsive aspect ratio and causes no layout shift. Development placeholders require no image download. Once approved images exist, they are responsive, compressed, and lazy-loaded after the next required image.
- `NFR-005` Initial JavaScript should exclude result visualizations, Circle management, and other code not needed for landing/first interaction.
- `NFR-006` Aggregate queries use summary tables/views and do not scan raw response rows per page view.
- `NFR-007` `/humanity` is statically rendered or safely cached from the public summary view; aggregate refresh regenerates cards asynchronously and never blocks answer writes.

### 25.2 Reliability

- `NFR-010` Submitted locked answers and invited atomic round locks survive refresh, duplicate requests, client retry, and ordinary serverless cold starts. Persisted provisional drafts may be resumed but never count as locked evidence.
- `NFR-011` Gameplay remains completable when OpenAI or email delivery is unavailable.
- `NFR-012` A failed email does not create a second membership or duplicate invitation when retried.
- `NFR-013` Provider webhooks and all public mutations are idempotent.
- `NFR-014` Target production availability is 99.9% excluding planned maintenance and third-party outages.
- `NFR-015` Daily encrypted database backups and tested point-in-time recovery are enabled before public launch.

### 25.3 Accessibility

- `NFR-020` Meet WCAG 2.2 AA for all core play, authentication, invitation, and result flows.
- `NFR-021` Full keyboard operation with logical focus order and visible focus states.
- `NFR-022` Choice and prediction states are never communicated by color alone.
- `NFR-023` Development placeholders are hidden from assistive technology because the live title and scenario carry the content. Approved images have authored alt text from the final asset manifest; decorative background treatment is hidden from assistive technology.
- `NFR-024` A screen reader announces question progress, provisional selection, successful lock state, and reveal result without announcing the timer every second or re-reading the whole page.
- `NFR-025` Respect `prefers-reduced-motion`; reveal suspense uses sequencing, not required motion.
- `NFR-026` Minimum 44 × 44 CSS pixel targets, readable type at 200% zoom, and no horizontal scrolling at 320 CSS pixels.
- `NFR-027` There is no forced countdown. The one visible count-up for a direct dilemma or combined invited round has a static accessible label, is not announced every second by assistive technology, uses no urgency color/sound, continues through provisional changes, stops only on successful explicit lock, and never blocks or penalizes someone who needs more time.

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
created -> checkpoint_A (when a completed compatible profile is reused)
        -> checkpoint_B -> playing_6_10 -> completed

Any non-completed state -> abandoned (after inactivity policy)
abandoned -> previous valid state (on resume within retention window)
```

Checkpoint failure transitions to the next playing state with unavailable AI predictions; it never traps the player.

### 26.2 Invitation

```text
created -> claimed -> started -> completed
created -> declined | revoked | expired
claimed -> declined | revoked | expired
started -> declined | revoked | expired
```

Terminal states never return to active. A replacement creates a new invitation. `completed` is set only after all ten friend predictions exist and the recipient has a canonical completed self run.

For both channels, acceptance sets `claimed` only after verified identity and channel-specific eligibility checks. For a claimable link, that transition is one atomic conditional write that sets `accepted_user_id` and `claimed_at`; only one competing account can succeed. The first valid stable-visible acknowledgement for invited round one advances `claimed -> started`. Email delivery states and claimable-link share actions run alongside this state machine and never advance it. Email expiry is 30 days; claimable-link expiry is 7 days.

### 26.3 Membership

```text
accepted/active -> left
accepted/active -> removed
```

Rejoining after leaving/removal requires a fresh invitation. Existing friend predictions are not silently restored to Circle results without new acceptance; their retention/deletion follows the disclosed policy.

### 26.4 User-facing recovery cases

| Case | Required behavior |
|---|---|
| Refresh during question | Reload the same question, provisional draft, canonical timer start, and any locked sub-state; no draft becomes a vote and no answer is duplicated |
| Network loss before submit acknowledgement | Retry idempotently; if server locked it, show reveal |
| AI unavailable | Continue, mark prediction unavailable, exclude from score |
| Email provider unavailable | Preserve invitation lifecycle as `created`, record delivery as failed/retrying in `email_events`, retry safely, and show owner status without implying receipt |
| Expired invite | Explain expiry and offer “Ask [name] for a new invitation” without exposing contact data |
| Wrong authenticated email | Reveal no answers; let user sign out/use invited address |
| Claimable link already claimed | Reveal no subject/predictor identity; show that the link was already used and offer public play |
| Two accounts claim simultaneously | One transaction succeeds; the loser receives the already-claimed state with no membership |
| Subject deletes account mid-invite | Revoke invite and show “This challenge is no longer available” |
| Owner removes member during active prediction | Block further subject reveals; preserve member’s own self run |
| Duplicate browser tabs | First valid direct or invited atomic lock wins; the second tab discards stale draft state and reconciles to the committed server result |
| Aggregate below threshold | Show suppression message, not zero percent |
| Production count crosses 100 during Pair play | Continue using the Pair’s frozen base-rate manifest; do not change prior labels or final scoring basis |

---

## 27. Content and operational administration

V1 needs no browser-based admin console. Provide authenticated scripts or protected server commands for:

- seeding/versioning warm-ups, dilemmas, image assets, and observation rules;
- importing, validating, hashing, and approving each mode's pilot data/base rates;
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

- equal direct mode selection, exact set binding, invited-mode immutability, and other-mode CTA behavior;
- warm-up assignment balance and deterministic resume;
- shared-profile reuse across modes, new-bank re-assignment, and exclusion of other-mode self answers from AI input;
- validation that every dilemma has one exact scenario and two complete, nonempty short/full label pairs;
- option-order normalization that moves each short/full pair intact and preserves semantic codes;
- provisional selection, unrestricted pre-lock revision, explicit direct lock, immutable post-lock behavior, and draft exclusion from counts/reveals;
- visible timer start on first stable render, continuation through provisional changes, stop-on-explicit-lock behavior, one shared invited-round timer, persisted refresh/duplicate-tab behavior, and nullable timing failure;
- prediction schema validation and reason-code allowlist;
- prediction eligibility based on `sealed_at < first_rendered_at`;
- global launch-forecast generation excludes pilot distributions and seals all ten forecasts per mode before that mode's production outcomes are reviewed;
- raw friend-versus-AI states, pilot/production base-rate selection, difficulty classes, surprise weights, shared-eligibility rules, weighted ties, and frozen winners;
- always-majority simulation `<0.35` gate;
- `ai_followed_majority` and against-majority factual copy rules;
- Circle majority, tie, weighted winner, and “everyone/nobody” rules;
- personal and pair-scope deterministic observation rules and supporting evidence;
- global/segment minimum thresholds;
- email and claimable-link transition rules, 30/7-day expiry, three-live cap, atomic first claim, and email-only reminder eligibility;
- separation of canonical invitation lifecycle from email delivery and claimable-link share-action evidence, including truthful user-facing labels;
- complete solo result/Humanity access before sharing and score-powered invitation fallback behavior;
- guest claim collision handling;
- deletion/anonymization transformations;
- email suppression after bounce, complaint, decline, or block.

### 28.2 Integration tests

Cover with a real test database:

- direct guest play through completion and same-browser result;
- second-mode direct play reusing the same completed warm-up profile without duplicating profile responses;
- guest claim to a new account;
- guest claim when the account already has the exact mode/question-set version;
- invitation creation, passwordless acceptance/claim, distinct start transition, and membership;
- invitation creation that discloses and binds the inviter's mode, rejects in-invitation switching, and requires a separate invitation for the other mode;
- single-use claimable-link creation, native share fallback model, atomic race between two claimants, revocation, and expiry;
- combined invited-round play with progressive reveal;
- exact scenario and both short/full labels rendered in direct play and in each actionable invited column, with short-only copy restricted to post-choice compact surfaces;
- direct and invited decision timers with persisted starts, one direct or combined-round stop at explicit lock, stored durations, background elapsed time, and refresh recovery;
- combined invited-round atomic lock, unrestricted provisional revision, standard skippable pre-lock Sure/Not sure input, and visible AI confidence;
- email delivery, copied-link, native-share, claimed, started, and completed status labels that never overstate observed evidence;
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
- select and complete each mode, see its separate Personal/Humanity result, and use the unplayed/completed other-mode CTA correctly;
- complete all twenty exact launch dilemmas with the development placeholder contract and two-level choice cards;
- send and accept an email invitation, complete ten combined two-section rounds with one timer, atomic lock, both label levels, optional confidence, and Pair result;
- create a claimable link, claim it as the first verified account, complete progressive reveals, and reject a second claimant;
- inviter and predictor see the same mutual self-answer comparison, raw count, split subtotal, weighted winner, and relational observations;
- inviter receives one result-ready email with any applicable Circle milestone combined;
- invitee immediately opens native share or copy fallback for their own Circle;
- returning completed player joins a second Circle without duplicate self votes;
- opt into and revoke named Circle sharing;
- leave/remove member;
- use keyboard only and reduced motion;
- recover from refresh and duplicate tabs.
- verify each visible decision timer begins when all required controls become usable, continues through provisional changes, stops only on explicit direct or atomic invited lock, survives refresh, and persists the matching duration without affecting scoring;
- browse `/humanity` anonymously without learning option direction/percentage, start play from it, and reveal full public data only after retirement.

### 28.5 Visual and content QA

- During local functional development, verify the coded 16:9 placeholder for all twenty scenarios at desktop, tablet, and 320-pixel mobile widths.
- Verify placeholders are clearly development-only, stable, accessible, and never depend on the three archived Golden Three files.
- Verify randomizing choice-card order never changes the placeholder and always moves each short/full label pair intact.
- Verify every initial direct and invited choice card shows both label levels without clipping, hover, tooltip, or expansion at desktop, tablet, and 320-pixel widths.
- Phase 0 evidence independently proves for each mode at least six 40/60–60/40 dilemmas, none beyond 75/25, a passing always-majority simulation, a complete pairwise-correlation report, and documented review of high-correlation or frequently named redundant pairs.
- Human safety/editorial sign-off is recorded for all twenty dilemmas.
- Before public release, verify every approved final image at all required crops, compare it with the exact scenario, confirm setup-only neutrality, review authored alt text with a screen reader, and record the final asset manifest. These checks do not block the local functional build.
- Proof email invitation, claimable share, forwarding warning, mutual-visibility consent, reminder, sign-in, consolidated result/milestone, decline, expiry, and error copy.

### 28.6 Performance and load tests

- Simulate at least the anticipated launch peak with a 3× safety factor for landing, answer writes, result reads, and invite preview.
- Separately test AI provider concurrency/rate limits at checkpoint boundaries.
- Confirm aggregate refresh cannot lock answer writes.
- Confirm 20-invite/day and three-live-claimable-link enforcement under concurrency, including a first-claim race.
- Confirm serverless timeouts do not cause duplicate AI predictions or emails.

### 28.7 Release-blocking acceptance checklist

V1 is not ready until all are true:

- [ ] A new visitor can finish without email, invitation, or share action and see the complete Personal AI contest, decision trail, factual observations, and eligible Humanity result.
- [ ] Direct entry offers High Stakes and Social Stakes with equal weight; both complete correctly, and post-completion navigation offers or opens the other mode as specified.
- [ ] A verified completer can send an address-bound email invitation or generate one of at most three live, single-use, seven-day claimable links.
- [ ] The Personal result uses the actual eligible AI score to challenge a friend, with the specified score-free fallback when AI availability is insufficient.
- [ ] Invitation progress distinguishes delivery/share actions from `claimed`, `started`, and `completed`; link copy or share-sheet completion never claims receipt, acceptance, or an unlocked reward.
- [ ] The recipient can authenticate safely and sees no answers before locking predictions.
- [ ] Every invitation discloses and inherits the inviter's mode; it cannot switch modes in place, and a second-mode relationship requires a separate invitation.
- [ ] Email acceptance is address-bound; claimable-link acceptance atomically binds the first eligible verified account without owner approval.
- [ ] The recipient completes ten combined two-section rounds using the same exact question versions, one shared timer and one atomic lock per round, receives progressive reveals, and is offered skippable pre-lock Sure/Not sure confidence.
- [ ] Every initial direct and invited choice card shows its action-first short label plus its balanced factual consequence line; compact post-choice surfaces use the short label only and retain access to the complete evidence.
- [ ] Every dilemma uses the stable responsive placeholder contract during local development; before public release, each uses one approved setup-only header image that remains unchanged under option-order randomization and does not preview, split, map, or advocate for either choice.
- [ ] Every newly actionable direct dilemma or combined invited round displays one non-pressuring count-up timer that continues through provisional changes, stops only on explicit lock, persists with draft state through refresh/duplicate tabs, stores the correct direct or combined duration, and never affects scoring or blocks completion.
- [ ] Pair participants explicitly consent to and receive identical mutual self-answer, prediction, agreement, and relational results; unrelated users cannot access them.
- [ ] Raw counts remain visible, but all Friend/Circle-versus-AI winner language comes from the frozen surprise-weighted score using pilot rates before 100 production answers.
- [ ] AI confidence and factual played-the-odds/against-the-crowd states render correctly without implying the AI “read” a person.
- [ ] Reused self answers do not create duplicate Humanity votes.
- [ ] Three completed predictors unlock only aggregated Circle data.
- [ ] Named circle-wide answers remain off until explicit per-Circle consent.
- [ ] AI predictions for every eligible round are proven sealed before render.
- [ ] Global AI launch forecasts are independently sealed without pilot-distribution input before production outcome review.
- [ ] Model failure does not block the game or falsify the score.
- [ ] Each mode independently has 100+ eligible pilot responses, at least six 40/60–60/40 dilemmas, no dilemma beyond 75/25, a passing always-majority simulation, reviewed pairwise correlations/redundancy debrief, and its own versioned pilot base rates.
- [ ] The finalized High Stakes and Social Stakes sets contain the exact twenty dilemmas and ordered two-level labels in Section 17, and all twenty pass content review. Final setup-only images pass the later visual gate before public release.
- [ ] One completed warm-up profile is reused across both modes for the same bank version; other-mode dilemma answers never enter AI prediction or result calculations, and all result scopes remain mode-separated.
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

### Phase 0 — Build-content contract

- Freeze the provisional exact copy, order, IDs, labels, mode metadata, and shared warm-up bank in this PRD for the local build.
- Validate the typed seed against the two ten-question manifests and placeholder contract.
- Record any later copy revision as a deliberate PRD/content-version change.

**Exit:** A builder can load both exact provisional sets and the shared warm-up bank without inventing content. Local application work may proceed before the 100-person pilots. Unpiloted data, fixture base rates, and draft question sets must remain visibly non-production and cannot support public claims or release sign-off.

### Phase 1 — Content and foundation

- Create Next.js/Supabase project structure and environments.
- Implement schema, migrations, RLS tests, seed pipeline, and launch question config.
- Build the complete responsive scenario-header placeholder contract for all twenty dilemmas; do not generate or select final scenario art.
- Build age gate, signed guest sessions, warm-ups, direct dilemma play with two-level choice cards, persisted provisional drafts, explicit same-screen commitment, visible timing through lock, autosave, and resume.

**Exit:** A guest can select and complete either exact mode reliably with AI disabled, and the second mode reuses the shared warm-up profile.

### Phase 2 — AI and personal result

- Add two checkpoint prediction calls, strict schema, sealing, hashes, failure path, and cost telemetry.
- Implement raw and surprise-weighted scoring, pilot/production base-rate transition, deterministic result rules, and Humanity aggregate thresholds.
- Build the complete no-share Personal/Humanity payoff, score-powered invitation challenge, public Humanity Board/static OG cards, and guest claim flow.

**Exit:** Predictions are demonstrably pre-choice, failures are safe, and result claims are factual.

### Phase 3 — Identity and social loop

- Configure passwordless auth and prefetch-safe confirmation.
- Build Circle creation, email invitations, single-use claimable links, native sharing, honest delivery/share/claim/start states, combined two-section invited rounds with one timer and atomic lock, standard optional pre-lock confidence, progressive reveal, and mutual Pair result.
- Add pair-scope relational observations, returning-player answer reuse, and recursive invitation.

**Exit:** One complete direct → invite → recipient → pair result → recursive invite journey passes E2E.

### Phase 4 — Circle depth and hardening

- Build roster statuses, one reminder, revoke/leave/remove, Circle aggregate thresholds, and named-sharing consent.
- Add weighted Circle scoring and the consolidated result-ready/Circle-milestone email.
- Complete channel-specific analytics, abuse controls, deletion/export, accessibility, load, backup, monitoring, and launch review.

**Exit:** Release-blocking checklist is complete.

### Phase 5 — Evidence and final-art release gates

- Run and approve the separate 100+ eligible-response pilot for each mode and import each mode's frozen cold-start base rates.
- Re-version and reconcile any scenario that fails its mode's Section 17.6 gates.
- Approve a final illustration direction, produce the twenty setup-only assets, and complete the visual validation/alt-text manifest.
- Seal the independent global AI forecasts for both finalized mode versions.
- Re-run content, scoring, E2E, accessibility, performance, and release reconciliation against the final manifests.

**Exit:** Both modes have validated content/base rates and approved art; every public-release gate has current evidence. Phase 5 may overlap late hardening, but neither pilot nor final art may be treated as complete through placeholders or fixtures.

---

## 30. Product risks and mitigations

| Risk | Consequence | V1 mitigation | Signal |
|---|---|---|---|
| Questions feel like homework | Drop-off, no sharing | Ten quick binary choices; content pilots; no required explanation | Q-level completion/time |
| High Stakes feels grim | Emotional fatigue or reluctance to share | Explicit content note, equal Social Stakes alternative, varied high-stakes mechanics, and non-graphic presentation | Mode choice, drop-off, safety feedback |
| Consequence copy argues for one option | Biased answers and weak trust | Action-first short labels plus parallel factual full labels; editorial symmetry and text-only pilot review | Comprehension, option split, and qualitative framing feedback |
| Dilemmas are too lopsided | AI/friend can win by guessing the crowd | Phase 0 split gates, surprise weighting, always-majority simulation | Pilot distribution and weighted baseline |
| Invitation feels like acquisition spam | Low acceptance, complaints | Named one-person challenge, real dual benefit, email or user-shared single-use link, one email reminder | Channel-specific accept/completion/complaint rates |
| Claimable link is forwarded | Unintended person enters Circle | Explicit warning, first verified claim, three-link cap, 7-day expiry, revocation/removal; no owner approval | Removal/report rate by channel |
| AI feels fake or post-hoc | Trust collapses | Two pre-render checkpoints, immutable rows/hashes, explicit unavailable state | Eligible sealing rate and support reports |
| AI is too accurate or too weak | Contest loses suspense | Pilot prompt/model; report honest result; improve only between versions | Accuracy/calibration |
| Combined invited round feels heavy | Invitee abandonment | One shared scenario, both tasks visible together, one timer/lock, compact stacked mobile design, and reuse of existing self answers | Invited completion vs direct |
| Visual biases choice | Corrupt data | Neutral placeholders during development; one reviewed setup-only image per dilemma before release, no option mapping, visual pilot analysis, versioning | Text-only versus image-assisted split shift and interpretation checks |
| Modes leak into one another | Misleading AI/results and broken invitation trust | Mode-bound sets/invitations/Circles; shared warm-ups only; same-mode decision inputs; separate manifests, forecasts, and result scopes | Cross-mode isolation tests |
| Circle exposes relationships | Privacy harm | Subject-centered private model, minimal roster visibility, aggregate default, consent | Access tests, complaints |
| “Humanity” overstates sample | Misleading result | Sample sizes and participant-population disclaimer | Content QA |
| Public board anchors choices | Corrupted answers | Show only non-directional right/wrong outcomes while published; directions/numbers after retirement | Pre-play exposure tests |
| Link scanner consumes auth | Broken acceptance | Interstitial/OTP-safe flow | Auth-link failure rate |
| Viral users create multiple votes | Corrupt aggregates | Canonical answer uniqueness and reuse | Duplicate resolution counts |
| Provider cost spikes | Operational risk | Two calls/fresh player, no calls for friend compare/results, model env config, alerts | Cost/completer |

---

## 31. Retention posture and decisions deferred beyond V1

### 31.1 Honest V1 retention posture

V1 has two question sets. A player can finish one mode in a sitting, optionally play the other, invite people into either mode-specific Circle, return when new Pair/Circle results arrive, and then exhaust the experience. There is no daily habit, content feed, streak, or artificial retention loop. This is an intentional validation trade rather than an omission.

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
2. **Length:** four shared warm-ups when first needed and ten dilemmas per selected mode; approximately 6–9 minutes for a first mode and slightly less for the second because warm-ups are reused.
3. **Entry:** direct players play as guests before email. Email invitees verify the bound address; a single-use claimable link binds the first eligible verified account without owner approval.
4. **Identity:** passwordless email, user-chosen display name, accounts implied through saving/inviting/returning.
5. **Warm-ups:** each player receives one explicit anchor and three oblique everyday-behavior clues once per bank version. The completed profile is shared across modes; dilemma answers are not. These may reduce raw AI accuracy; that is an accepted trade for a more credible and surprising contest. They are not psychological indicators.
6. **AI:** personal binary forecaster with two batched checkpoints, initially configured to GPT-5.6 Luna; confidence is visible, but there are no moral opinions or post-hoc free-form interpretations.
7. **Contest integrity:** raw counts remain the headline, Coin flip/Split performance is surfaced, and every Friend/Circle-versus-AI winner is determined by surprise weighting. Each mode's 100+ person pilot supplies its own cold-start base rates; production rates take over at 100 answers for that exact dilemma version and result winners freeze by version.
8. **AI honesty language:** **“The AI played the odds”** when it followed the base-rate majority; **“The AI went against the crowd—and got you right”** only when that factual condition is true. Never claim the AI “read” a person.
9. **Images:** local builds use deliberate responsive placeholders for all twenty dilemmas. Before public release, each dilemma receives one pre-generated, shared, reviewed setup-only image depicting the unresolved situation; there is no runtime image generation.
10. **Social unit:** one subject-centered Personal Circle per user per mode/question-set version; non-transitive membership; no auto-merge or cross-mode membership inheritance.
11. **Privacy:** completed direct pairs explicitly and symmetrically see each other’s ten self answers plus the subject-prediction comparison; Circle-wide data remains aggregate by default, with named sharing only by explicit per-Circle consent.
12. **Unlocks:** Pair at one completed predictor; Circle aggregate at three; deeper consensus at five.
13. **Sharing:** email and seven-day single-use claimable links are first-class; up to three live claimable links per subject, progressive reveals retained, no owner approval, referral points, extra votes, contact import, or more than one email reminder. Delivery, local share actions, claims, starts, and completions remain distinct and are described only from evidence Trolley actually has.
14. **Public acquisition:** `/humanity` and static OG cards show only non-directional AI right/wrong outcomes while the set is published. Forecast direction and full percentages become public after retirement.
15. **Results:** factual Personal, Pair, Circle, and Humanity views plus deterministic relational Pair observations; no types, moral grades, relationship ratings, or compatibility claims.
16. **Retention:** two sets create one natural second-play opportunity but still limited retention. Only genuine new Pair/Circle results trigger return email; third/fifth-predictor milestones are consolidated into that message.
17. **Audience:** 16+; fictional, non-graphic dilemmas; no public chat or cash prizes.
18. **Technology:** Next.js/TypeScript, Supabase, Vercel, OpenAI, transactional email provider.
19. **Modes:** direct players choose equally between High Stakes and Social Stakes. Invitations inherit one mode; post-completion prominently offers the other. All mode results remain separate.
20. **Launch content:** High Stakes is The Stranger Who Caused It, The Doctor, Your Friend or Five Strangers, The Last Ventilator, The Volunteer Changes His Mind, Ten Years From Now, The Lifeboat, Ninety Percent Sure, The AI Diagnosis, and The Perfect Copy. Social Stakes is The Wallet, The Password, The Promotion, The Scholarship, The House, The Layoff, The $100,000, The Wedding, The Memory, and The Dream Job. Both use the exact order and two-level labels in Section 17 and require independent pilots before public release.
21. **Commitment:** choice-card taps are freely revisable provisional selections. One explicit same-screen lock stops the timer and commits the answer; there is no five-second change window, separate change control, or second countdown.
22. **Invited round:** the invited player sees both self and subject-prediction sections together, uses one shared Thinking time counter, and commits both with one atomic lock. A reused self answer is read-only and reduces that lock to the fresh prediction plus optional confidence.
23. **Solo and social payoff:** the Personal AI contest and eligible Humanity result are complete without sharing. The final AI score creates the invitation challenge; the relational payoff unlocks only when a claimed friend completes.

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

Trolley V1 is done when independent 100+ eligible-response pilots prove both approved ten-question modes are clear, socially compelling, sufficiently varied, sufficiently split, and resistant to majority-only scoring; a 16+ visitor can choose either mode, reuse one shared warm-up profile, make that mode's ten memorable choices from approved setup-only images and two-level choice cards, freely revise each provisional selection until an explicit timed lock, receive honest pre-choice AI predictions with visible confidence, and reach a complete factual mode-specific Personal/Humanity payoff without sharing or email. The actual eligible AI score creates a private challenge for a specific person by email or single-use claimable link. Invitation delivery/share evidence is reported honestly and never substituted for claim, start, or completion. The invited person can complete ten combined self-and-prediction rounds with one timer and atomic lock, add skippable pre-lock confidence, receive progressive reveals, and unlock a mutually visible Pair result whose raw headline, difficult-question subtotal, surprise-weighted winner, agreement count, and relational observations are reproducible from stored evidence. Either participant can then play the other mode or create their own mode-bound challenge. Additional predictors deepen a subject's mode-specific Circle without exposing unrelated members' named answers by default. The two Humanity Boards attract new players without revealing choice direction before play. All launch content, final visuals, mode isolation, scoring snapshots, invitation races, access boundaries, failure paths, metrics, and deletion controls pass the release-blocking checks in this document.

The product should leave both people with the same irresistible conversation starter:

> **“Wait—you chose that?”**
