# Trolley V1

## Product requirements document

**Status:** Build-ready product specification
**Version:** 1.24 (beta dilemma premise and neutrality refresh)
**Date:** August 13, 2026
**Product owner:** Lance Jones
**Working title:** Trolley
**Working tagline:** Can AI predict your choices?
**Primary platform:** Responsive web, mobile and desktop browsers
**Release shape:** Asynchronous, Pair-first V1 with High Stakes and Social Stakes modes

---

## 0. How to use this document

This is the authoritative product contract for Trolley V1. It replaces the earlier exploratory concept specification wherever the two conflict. A builder should be able to implement V1 from this document without inventing product behavior.

Requirements labeled `FR`, `CR`, `AIR`, `PR`, and `NFR` are mandatory unless explicitly marked as post-V1. The two launch question sets and their ordered player-facing content are part of the release. Final scenario illustration style and production are deliberately deferred: the local product build uses designed 16:9 placeholders until Lance approves a separate visual-production direction. Copy labeled “recommended” may be polished without changing its meaning; rules, permissions, reveal order, and data boundaries may not.

When an implementation detail is not specified, choose the smallest conventional solution that preserves the product principles and acceptance criteria. Do not add chat, public profiles, prizes, personality labels, live image generation, or synchronous event infrastructure to V1.

Version 1.5 retained the two complete game and content contract from Version 1.4 and replaced the prototype's first-tap/five-second answer mechanic with a deliberate same-screen commitment model. It originally defined a combined prediction round for invited play; Version 1.14 supersedes that social mechanic with invited self-choice play and direct Pair comparison. It also made the solo AI contest complete without sharing and separated verifiable invitation progress from share/delivery signals.

Version 1.6 simplifies invitation creation by removing owner-authored recipient labels and relationship categories from the product, schema, APIs, analytics, and result segmentation. Email invitations require only the recipient's email address. Claimable links require no recipient identity input at creation. Once an invitation is claimed, the recipient's verified account becomes bound to the invitation and their display name is the identity shown in Circle and Pair surfaces.

Version 1.7 makes both AI checkpoint boundaries visible. Immediately after the fourth warm-up and after the fifth dilemma reveal, a compact translucent locking interstitial appears while the real server-side prediction batch runs. It remains visible for a short deliberate beat and, if the provider takes longer, until the batch succeeds or fails; it never claims that predictions are sealed before the server records that outcome.

Version 1.8 removes the age attestation and both blocking direct-mode entry screens. An unplayed mode card starts its bound run immediately. The current warm-up-bank version is completed once and reused across modes; when it is already complete, the selected mode opens on the visible AI-locking checkpoint and then proceeds to dilemma 1. Content warnings remain on the title-screen mode cards.

Version 1.10 keeps the verified account surface deliberately small during early demand validation. Account shows the signed-in identity, the optional friend-result email preference, and sign-out. Self-service data export and account-deletion screens are deferred until a public-launch privacy and legal review establishes the required controls; dormant database deletion machinery is not a player-facing V1 feature.

Version 1.11 gives email and private-link creation one consistent owner destination, now named **Your Friends**. The creation confirmation changes by channel, but both paths show the same mode-specific invitation list, plain-language lifecycle status, valid recovery actions, and completion progress. The private-link route remains tokenized so the link can be copied again without storing its raw token; that security detail does not create a second player-facing dashboard.

Version 1.18 replaces the calm count-up on every direct and invited dilemma with a thirty-second decision countdown. The final ten seconds intensify from yellow to red; reaching zero opens clearly labeled overtime and never selects, blocks, penalizes, or scores an answer. Canonical active decision time still begins at stable actionable render and ends only when **Lock it in** succeeds, excludes time while the document is hidden, survives refresh, and remains the duration shown in Personal results.

Version 1.19 replaces the fixed-category support/report submission with a direct, friendly support form. A player chooses one of six support reasons and may add an optional message of up to 2,000 characters. Submission sends a plain-text email to a server-only configured support recipient; the recipient address is never rendered or bundled for the browser, and the message is not stored with gameplay data or sent to the AI provider.

Version 1.20 adds one optional Gemini-written recap to each completed Personal result. After the factual score is available, the result briefly shows **AI comments on your choices**, generates one structured commentary from the current warm-up answers and ten selected choices, and saves it by completed run and prompt version. The prompt receives no name, email, identifiers, invitation data, decision timing, IP address, or user agent. It may lightly discuss the moral shape of choices made in this round, but it may not diagnose, assign a personality type or moral grade, or claim a fixed truth about the player. Failure never blocks or weakens the factual result.

Version 1.21 replaces the player-facing **Your Circle** name with the clearer **Your Friends** across navigation, the two-mode invitation gateway, mode-specific invitation dashboards, support copy, Pair-result navigation, and metadata. Gateway cards use the concise action **Open**. Internal `/circles` and `/circle/[setSlug]` routes, Circle database entities, and privacy boundaries remain unchanged implementation details and are not presented as product terminology.

Version 1.22 removes avoidable network-shaped pauses from active play. Warm-up taps acknowledge immediately and advance as soon as the canonical write succeeds; **Lock it in** becomes available as soon as a local provisional choice exists while its ordered server mutation still requires a matching saved draft before atomic commitment. Gameplay Server Actions return the next canonical route state in the same response where no AI checkpoint intervenes, non-critical analytics runs after the response, and the next approved scenario image may be prefetched. The deliberate 1.875-second dilemma entrance and its timer/music sequencing remain unchanged.

Version 1.23 replaces the four-of-ten randomized warm-up profile with six consistent, light, everyday questions under `trolley-warmups-v2`. The questions stay quick and low-stakes, do not restate or closely mirror any launch dilemma, and are completed once per bank version across both modes. Prediction prompt v2 sends the full meaning of every warm-up answer at both checkpoints and, at checkpoint B, the full scenario and selected/unselected choice meaning for dilemmas 1–5. The forecaster is explicitly instructed to predict this player's likely choice rather than the morally correct, socially desirable, safest, or population-majority answer. Existing v1 profiles and in-progress runs retain their original four-question provenance and remain playable.

Version 1.24 makes a deliberately narrow beta-era content refresh without changing any dilemma ID, version, order, or semantic option code. The Lifeboat now makes keeping all six aboard a real but risky attempt to reach rescue instead of treating refusal as guaranteed collective death. Ninety Percent Sure aligns the uncertain threat horizon with indefinite preventive detention instead of permanent imprisonment for an attack expected tomorrow. The Password, Scholarship, House, and Wedding receive smaller action-scope, neutrality, or third-path corrections. Existing A/B answers, predictions, aggregates, invitations, and fixture rows retain their mappings; completed results display the refreshed wording.

Version 1.12 makes multiple invitations distinguishable without collecting new identity metadata. On the authenticated owner’s **Your Friends** screen, an email invitation shows the recipient address the owner entered; after acceptance, the verified player’s display name becomes the primary identity and the address remains secondary. A private link remains generically labeled until claimed, then shows the verified claimant’s display name. Other invited friends never see these addresses or identities.

Version 1.13 removes the aggregate Circle Insights/result system. **Your Friends** remains the private, mode-specific invitation dashboard, but every completed invitation produces its own private Pair result. Friends are never combined into a human model, there are no three- or five-person unlocks, and there is no group-wide named-sharing consent. This keeps the social payoff legible: one invitation, one friend, one comparison.

Version 1.14 removes friend prediction from the product. An invited player makes only their own ten choices. Neither person’s answers are shown during invited play; after the invitee finishes, the private Pair result compares the two completed answer sets. If the invitee already completed that exact set, acceptance reuses those answers and opens the comparison immediately. Pair results contain no Friend-versus-AI contest, confidence input, progressive subject reveal, prediction score, weighted winner, or relational interpretation.

Version 1.15 restores the complete Personal AI experience for invited players without restoring friend prediction. A first-time invitee completes or reuses the current four-question warm-up profile, receives sealed AI predictions and their own per-question reveals, and reaches their own Personal result before opening the private Pair comparison. The AI predicts only the invitee’s choices. The inviter’s answers remain hidden until Pair unlocks, and Pair itself remains a direct same/different comparison with no AI contest.

Version 1.16 makes verified sessions durable across ordinary navigation and refresh. Supabase session refresh happens before page rendering so rotated credentials can be written back to the browser. If an existing session is rejected or disappears while a non-identifying returning-player marker or account-linked guest shell remains, Trolley shows a recovery state: **Let’s get you back in.** A genuinely active anonymous run still shows **Save your game**; a stale or account-linked guest shell never does. The player enters only the email already connected to the account, confirms a six-digit code, and returns to the page they originally requested. Recovery never asks the player to recreate a display name or implies that saved game data was deleted. Explicit sign-out clears the local returning-player signals.

Version 1.17 removes the separate invitation acceptance decision from the invited-player experience. Verification returns the recipient to one clear challenge page whose primary action is **Start [mode]**, **Continue [mode]** only after play has genuinely begun, or **See your comparison** after completion. Starting performs the necessary claim atomically. The page offers no decline, report, or block control; leaving before start changes nothing, while owner revocation and ordinary expiry remain available.

---

## 1. Product summary

Trolley is a browser game and social experiment about difficult choices: what would you do, what did AI predict you would do, and where would a friend choose differently?

A player chooses **High Stakes** or **Social Stakes**, gives the AI six quick, partly oblique behavioral clues, answers that game’s ten compelling two-choice dilemmas, and receives a factual decision trail. A direct player may then invite one friend by email or a single-use claimable link. The invitation inherits the chosen game. The friend receives the same Personal warm-up, AI-prediction, reveal, and result experience without seeing the inviter’s answers. When the friend finishes, both people can privately compare all ten decisions.

Each verified player also has a private, game-specific **Your Friends** dashboard. When Lance invites Sarah, Malik, and his cousin, the dashboard tracks three independent invitations and opens three independent Pair results. Those friends do not see one another, and their comparisons are never combined. Sarah may separately invite Marcus from Sarah’s own dashboard. Membership never propagates automatically and internal Circle containers never merge automatically.

The large-language model is a forecaster and a light post-game commentator, not a moral authority. Its predictions are generated and stored before the relevant dilemmas are shown. After completion, a separate bounded Gemini call may recap patterns in that finished round from fixed game inputs. Neither path decides which answer is right, assigns a personality type or moral grade, or claims a fixed truth about the player.

The V1 experience is asynchronous. There is no dependency on Twitch or any external streaming platform, and no live-event mode. The interaction should still feel watchable and theatrical through a large stable scenario-header region, deliberate commitments, and a strong completed comparison. During the local build, the header region uses deliberate placeholders; final illustrations are a later visual-production gate, not a dependency for implementing the complete game.

### 1.1 One-sentence pitch

**Make ten impossible choices, see what AI predicted, then compare your decisions with a friend.**

### 1.2 Core promise by participant

| Participant | Immediate value | Social value |
|---|---|---|
| Direct player | Interesting choices, AI predictions, decision trail, player comparisons | Invite a friend to face the same dilemmas |
| Invited player | Full game, not a helper chore | Compare all ten choices after finishing |
| Verified inviter | Manage private one-person invitations | Open one private Pair result for each friend who finishes |

---

## 2. Product thesis and experience principles

The original trolley problem works because an enormous question becomes one physical choice. Trolley preserves that simplicity and gives it a contemporary opponent: a machine that believes human choices can be predicted.

The viral mechanism is not a generic referral reward. It is a socially weighted request:

> I made my choices. Now I want to see where yours are different.

V1 must follow these principles.

1. **The choice is simple; the reveal is rich.** Each dilemma is understood quickly, selected with one tap, and deliberately committed on the same screen. Complexity appears after commitment in comparisons and patterns.
2. **Both options are defensible.** There is no joke answer, moral answer key, or obvious villain button.
3. **Every dilemma passes the Newlywed test.** After choosing, a player genuinely wants to know what a specific friend, partner, relative, or colleague chose.
4. **AI earns its role.** The player gives it clues; it predicts before seeing the answer; the result can prove it wrong.
5. **The game reports behavior, not identity.** “You first chose one option and locked the other” is allowed. “You are indecisive” is not.
6. **The invitation contains real value for both sides.** The owner gets a social mirror; the recipient gets the complete game and a clear reason to compare afterward.
7. **Privacy follows relationship boundaries.** Direct pairs can see their named Pair result. Other invited friends cannot see one another’s identities, answers, or results.
8. **Every invitation stands on its own.** One friend produces one comparison. More invitations create more independent Pair results, not a group score or referral leaderboard.
9. **The image establishes without deciding.** Shared setup-only visuals create emotion and memory but do not preview, compare, label, or advocate for either outcome. They remain balanced, non-graphic, and versioned.
10. **Player context belongs with the player’s result.** Eligible vote splits appear inside the completed Personal decision trail, not in a separate destination.
11. **Two modes, one game.** High Stakes and Social Stakes share the same mechanics, warm-up profile, AI prediction path, and social loop while keeping their dilemmas, results, Circles, scoring, and base rates separate.
12. **Each set changes moral muscles.** Each ordered mode moves through meaningfully different forms of consequence and avoids long runs of the same decision pattern. Similarity is deliberate only when the authored sequence uses it for contrast.

---

## 3. Goals, non-goals, and success criteria

### 3.1 Product goals

- Make the premise and first meaningful action understandable in under 30 seconds.
- Achieve a complete personal play session in approximately 6–9 minutes.
- Produce two distinct ten-dilemma experiences people enjoy answering even before social comparison: mortal and existential consequences in High Stakes, and relationship, money, loyalty, truth, and ambition consequences in Social Stakes.
- Make an invitation feel personal enough that a recipient wants to act.
- Let an invitee answer for themselves and predict the inviter without the flow feeling twice as laborious.
- Make every completed invitation produce a clear, worthwhile Pair result.
- Make AI essential to the contest while keeping model cost predictable.
- Support an unlimited total player population through ordinary horizontal web scaling; V1 has no synchronous global room.
- Keep player vote splits threshold-safe without exposing raw private answers.
- Show completers how other players answered without creating a second contest or separate results destination.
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
| Player comparison availability | Completed dilemmas with at least 20 aggregate-eligible answers | 100% of threshold-eligible dilemma cards |
| AI availability | Eligible prediction batches successfully sealed before display | 99.5% |

V1 is a validation release and is not required to achieve a viral coefficient above 1.0. The coefficient is a diagnostic: below 1.0, outside acquisition remains necessary; at or above 1.0, the recursive loop is self-sustaining for the measured cohort. Do not turn a sub-1.0 value into a success target.

The team must also monitor median decision time, dilemma-level drop-off, provisional-selection change rate, the release-gated dilemma split distribution, raw and surprise-weighted friend accuracy versus AI accuracy, email and claimable-link invitation funnels separately, email delivery failures, and abuse reports.

All play, completion, AI, scoring, invitation, and Circle metrics are reported by mode as the primary view. A total-player rollup may be shown secondarily, but it must not hide a materially different High Stakes or Social Stakes result.

---

## 4. Audience, eligibility, and product language

### 4.1 Audience

The product is intended for people who enjoy social games, thought experiments, relationship reveals, and AI-versus-human contests. The interface must not require philosophy, statistics, or AI expertise.

### 4.2 Eligibility

- `FR-001` Selecting an unplayed mode card starts that exact mode immediately without a separate confirmation or mode-entry screen.
- `FR-002` Trolley does not collect an age attestation or use age as a gameplay eligibility gate.
- `FR-003` Each mode's concise content warning remains visible on its title-screen card before the player starts.
- `FR-004` Direct entry offers exactly two equal mode choices—High Stakes and Social Stakes—with the concise framing and content notes in Section 8.3. Neither is preselected, visually recommended, or presented as the complete/default experience.
- `FR-005` Selecting a mode binds the new play run to that mode's exact current question-set version before warm-up reuse or assignment and before any AI prediction is requested.
- `FR-006` A player may complete both modes. Starting the other mode creates a separate run, answer set, result, and mode-specific Circle; it does not alter the completed mode.
- `FR-007` An invitation recipient cannot change modes inside the invitation. Choosing the other-mode CTA starts an independent direct-player run and does not satisfy, modify, or join the invitation.
- `FR-008` Every completed Personal experience prominently offers the other mode. If it is unplayed, the action is **Play [mode]**; if completed, it is **View my [mode] results**. Pair results keep their closing actions focused on another invitation, Your Friends, and Your Results.
- `FR-009` Account-level navigation may show both modes, but it must label them explicitly and preserve separate Personal, Pair, Circle, player-comparison, AI-accuracy, decision-time, and scoring contexts.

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
- “Scientific result” or “representative of all people.”
- “Compatibility,” “soulmate,” “psychopath,” or moral labels.

“Right” and “wrong” may refer only to the model’s prediction accuracy. They never judge a player’s dilemma choice or whether two friends agreed.

---

## 5. Definitions and mental model

| Term | Definition |
|---|---|
| Player | A person who gives their own answers to a Trolley question set |
| Subject | The player who created an invitation |
| Invited friend | The one verified player who accepts that invitation |
| Direct player | A visitor who begins without an invitation |
| Invited player | A player who enters through an invitation to answer the same exact set |
| Mode | One of the two V1 experiences: `high_stakes` or `social_stakes` |
| Question set | A versioned ordered package of ten dilemmas belonging to exactly one mode |
| Prediction profile | A versioned assignment of six warm-up questions and the player's locked answers; shared across modes while its warm-up-bank version remains current |
| Self answer | A player’s own choice on a dilemma; counts once in aggregate results |
| AI prediction | A sealed model forecast of a player’s choice |
| Circle | A private, mode-specific invitation-management container owned by one verified player; it does not aggregate friends or results |
| Personal Circle | Internal owner container for one exact question-set version, presented to the player as **Your Friends** |
| Pair result | Private named comparison between one inviter’s and one invited friend’s completed self answers |
| Player comparison | Aggregate of distinct self answers shown inside the matching Personal decision card after minimum sample thresholds |
| Decision trail | Factual summary of one player’s observed choices and changes |
| Provisional selection | A currently highlighted option that the player may freely revise and that does not yet count as an answer, vote, prediction, or reveal trigger |
| Round lock | The explicit, irreversible commitment action that stops the visible timer and writes the final answer |
| Sealed | Persisted before the player is shown the relevant dilemma and immutable afterward |

The critical distinction is:

```text
Sarah's own choice on Question 4      -> one eligible player vote for Sarah
Lance's own choice on Question 4      -> one eligible player vote for Lance
AI's forecast about Lance on Q4       -> AI prediction about Lance
```

These records must never be combined.

---

## 6. Roles and permissions

| Capability | Guest player | Verified player | Invited player | Circle owner |
|---|:---:|:---:|:---:|:---:|
| Play own question set | Yes | Yes | Yes | Yes |
| Receive own AI result | Yes, in current guest session | Yes | Yes | Yes |
| Contribute one self vote | Yes | Yes | Yes | Yes |
| Save results across devices | No | Yes | Yes after verification | Yes |
| Create personal Circle | After email verification | Yes | Yes | — |
| Invite friends | No | Yes | Yes | Yes |
| See named direct Pair result | No | For own completed Pair | For own completed Pair | For own completed Pair |
| See another invited friend’s identity or result | No | No | No | Owner sees invitation identity and each separate Pair result |
| Remove member from owned Circle | No | If owner | If owner | Yes |

`PR-001` Authorization must be enforced server-side and with database Row Level Security. Hiding controls in the browser is not sufficient.

---

## 7. Core user journeys

### 7.1 Direct-player journey

1. Visitor lands on the home page and sees the promise and two equal mode cards with their content warnings.
2. Visitor chooses **High Stakes** or **Social Stakes**. There is no preselected or visually preferred mode.
3. The selected card creates or resumes a signed guest session and its exact mode-bound run without an intermediate entry screen.
4. If the current warm-up-bank version has not been completed, the visitor answers six fast prediction-profile questions. If it has, Trolley reuses that profile without repeating the warm-ups.
5. A compact translucent progress interstitial appears while the system requests and seals AI predictions for the selected mode's dilemmas 1–5 before dilemma 1 is rendered.
6. Visitor answers dilemmas 1–5. On each screen they may revise the selected card until pressing **Lock it in**; that action stops the timer and opens a brief reveal of the player’s answer and the already-sealed AI prediction. Global results remain hidden until the end.
7. After dilemma 5, the same progress interstitial appears while the system requests and seals predictions for dilemmas 6–10 using the shared warm-up profile plus the first five self answers from this mode only. The interstitial masks ordinary model latency without finishing before the real checkpoint resolves.
8. Visitor answers dilemmas 6–10 with the same rhythm.
9. Visitor sees a complete mode-specific Personal result: the final **AI knew X of 10** contest, one saved post-game commentary when available, decision trail, eligible player vote splits, decision observations, and one or two notable facts. A brief **AI comments on your choices** treatment covers the commentary request. This result is complete whether or not commentary succeeds or the visitor shares.
10. The result offers a simple social invitation: **“Compare choices with a friend.”** Verified email is offered separately to save the game and receive a notification when the friend finishes. The result and eligible player comparisons remain visible in the current browser if the visitor declines both actions.
11. After passwordless verification, the guest run is atomically claimed by the verified account.
12. Player chooses **Send by email** or **Share a private challenge link**, supplies a recipient email only for the email channel, sees that the recipient will enter the same mode, and creates one invitation.
13. The dashboard shows the invitation state. When the friend finishes, the player receives a transactional email and can open the mode-specific Pair result.
14. The completion/result surface prominently offers the other mode. Starting it creates an independent direct-player run; if already completed, the CTA opens that mode's results.

### 7.2 First-time invited-player journey

1. Recipient gets an email—**“Lance invited you to compare Trolley choices”**—or receives a single-use private link directly from Lance.
2. Recipient opens an invitation landing page showing the inviter’s chosen display name, the inherited game, the task, duration, privacy summary, and mutual-answer disclosure. No answers are exposed and the game cannot be changed inside the invitation.
3. An email recipient confirms the invited email using a prefetch-safe passwordless flow. A private-link recipient verifies an email/account. Back on the invitation page, the primary action is **Start [mode]**; that action atomically binds the verified recipient when needed and opens the correct Personal play state. There is no separate accept-or-decline screen and no owner approval is required.
4. If the recipient has not completed the current warm-up-bank version, they answer six quick prediction-profile questions. If they have, Trolley reuses that profile without repeating the warm-ups.
5. The same visible checkpoint-A interstitial requests and seals AI predictions about the recipient before dilemma 1 appears.
6. The recipient answers the same ten exact-version dilemmas with the direct-player rhythm: freely revisable choice cards, the visible thirty-second decision countdown and overtime state, explicit **Lock it in**, and a reveal of their own choice plus the AI’s already-sealed prediction. Checkpoint B runs after dilemma 5.
7. The inviter’s answers, the inviter’s AI predictions, aggregate vote splits, and Pair comparison state remain hidden throughout the recipient’s Personal play.
8. After the tenth reveal, the recipient sees their own complete Personal result, including eligible AI accuracy and player comparisons. A prominent action then opens the private Pair result.
9. Pair shows the two people’s choices for all ten dilemmas plus a ten-part same/different map. It contains no friend-prediction task, confidence input, AI-versus-friend score, weighted winner, or personality interpretation.
10. The inviter is notified that the comparison is ready; the email reveals no individual answers.
11. Because the recipient has now answered the set, they can invite someone from their own separate Your Friends dashboard without replaying.
12. A prominent post-completion option offers the other game. Choosing it starts a separate Personal run and does not join that run to the invitation or Pair just completed.

### 7.3 Returning invited player who already answered the invited mode

1. User signs in from the invitation.
2. Trolley reuses all matching exact-version self answers without creating duplicate player votes.
3. If all ten answers already exist, starting from the invitation opens the completed Pair comparison immediately; no replay or additional task is required.
4. If only part of the Personal run exists, it resumes from its canonical warm-up, AI-checkpoint, dilemma, or reveal state. Completed exact-version answers are never duplicated.

### 7.4 Circle-owner journey

1. The first sent invitation creates the user’s Personal Circle for the completed mode/question-set version if one does not already exist.
2. The Your Friends screen shows honest channel-aware progress. Email rows show the recipient address to the authenticated owner and may show `Sending`, `Sent`, `Delivered`, `Accepted`, `Started`, or `Completed`; claimable-link rows remain generic until claimed and show a simple waiting state, then the verified claimant’s display name with `Claimed`, `Started`, or `Completed`. Copy and native-share actions may be retained as operational evidence but are not shown as invitation progress. Terminal failure, decline, revocation, and expiry states remain explicit.
3. The owner may invite more people. Each invitation clearly says it joins **Lance’s [High Stakes or Social Stakes] Circle** and that the recipient will play that same mode.
4. One completed friend unlocks the named Pair result.
5. Every additional completed friend creates another independent private Pair result; no group score or threshold unlock is created.
6. The owner can revoke a created, claimed, or started invitation; send one eligible email reminder after 48 hours; or remove a member.

### 7.5 Multi-circle and two-mode journey

Within either mode, Sarah can be:

- owner/subject of **Sarah’s Circle**;
- an invited friend in **Lance’s Circle**; and
- an invited friend in **Priya’s Circle**.

The Your Friends gateway separates and labels entries by mode:

- **Your Friends** — people you invited in High Stakes or Social Stakes.
- **Pairs you completed** — people whose invitations you completed.

No member of Lance’s Circle is automatically added to Sarah’s Circle. Adding the same person to two circles requires two explicit invitations or acceptances.

High Stakes and Social Stakes invitation groups are separate even when they have the same owner and invited friends. A person invited to both games receives and accepts two game-specific invitations. The product groups both games under the same account-level Your Friends gateway, but it must never merge membership, invitation status, or Pair results across games.

---

## 8. Information architecture and page requirements

### 8.1 Route inventory

| Route | Purpose | Authentication |
|---|---|---|
| `/` | Marketing landing, premise, and direct mode entry | Public |
| `/play/[setSlug]` | Warm-ups, dilemmas, personal reveals | Guest or authenticated |
| `/invite/[token]` | Invitation context and acceptance | Public token, then verified email |
| `/auth/confirm` | Prefetch-safe passwordless confirmation | Public |
| `/results/[setSlug]` | Player’s Personal result and eligible player comparisons for one mode/question-set version | Guest owner or authenticated owner |
| `/pair/[pairId]` | Named direct pair result | Pair participants only |
| `/invite/share/[token]` | Transient private-link handoff that renders the new invitation inside Your Friends, then replaces its address with `/circle/[setSlug]` | Authenticated owner with token |
| `/circle/[setSlug]` | Mode-specific Your Friends invitation management and completion progress | Authenticated owner |
| `/circles` | Mode gateway into Your Friends | Authenticated |
| `/account` | Signed-in identity, optional result-email preference, and sign-out | Authenticated |
| `/privacy` | Plain-language privacy explanation | Public |
| `/terms` | Terms and entertainment framing | Public |
| `/unsubscribe/[token]` | Transactional optional-notice preference | Signed token |

### 8.2 Global shell

- `FR-010` Header contains Trolley wordmark and, when signed in, compact Your Friends and Account controls.
- `FR-011` During active play, navigation is minimized to prevent accidental exit.
- `FR-012` Browser Back or closing with an unsubmitted choice does not corrupt progress; submitted answers remain saved.
- `FR-013` A progress indicator shows `Warm-up 2 of 6` or `Question 6 of 10`, not a faux moral score.
- `FR-014` All core interactions work at 320 CSS pixels and on desktop widths.

### 8.3 Landing page

Required content:

1. Title and tagline.
2. One-sentence pitch.
3. Two equal, fully selectable mode cards with no default selection:
   - **High Stakes — Lives are on the line.** Death, sacrifice, survival—and ten choices with no clean escape. Content note: death, medical emergencies, and mortal danger.
   - **Social Stakes — Relationships are on the line.** Secrets, loyalty, money, ambition—and ten choices worth comparing afterward. Content note: **No death. Still impossible.**
4. Each mode card is its own primary play action and resolves to that mode's current published question-set version.
5. Three-step visual explanation: face the problem, lock it in, and test your friends.
6. Start, Continue, and See Results labels derive from the current browser's mode-specific progress.

Do not lead with a long product tutorial, a global counter without a verified source, or an email gate.

### 8.4 Warm-up screen

- One question at a time.
- Two full-width choice cards.
- No back navigation after submit.
- Immediate local acknowledgement and canonical advance as soon as the answer write succeeds; no correctness feedback or artificial delay.
- Copy: **“Give the AI six clues. It will lock its predictions before you choose.”**
- The six questions are deterministically assigned from the bank in authored order and stored with their versions. Option order may vary while semantic codes remain fixed.

### 8.5 Dilemma screen

Direct layout:

1. Question number and short dilemma title.
2. One large 16:9 scenario-header region. During the local V1 build it contains a polished, stable placeholder derived from the scenario title/ID and marked as development-only; it does not pretend to be approved illustration. Once final art is approved, the same slot receives one setup-only image with authored alt text. The placeholder or final art never changes with option order.
3. Beneath the image, a decision panel containing the exact player-facing scenario in no more than three short sentences.
4. The prompt **What do you do?** beside or immediately above a compact visible thirty-second decision countdown, starting at `0:30` when the actionable question is stably displayed.
5. Two large choice cards. Each card displays a prominent action-first `shortLabel` and a subordinate factual `fullLabel` that states the concrete consequence of that action. The entire card is the interactive control. Tapping a card gives it a clear provisional selected state; the player may switch between cards freely while the screen remains open.
6. A distinct, visually prominent **Lock it in** action beneath the cards. It is disabled until a card is selected. Pressing it is the only action that commits the answer, stops active timing, and opens the reveal; there is no limited change window or separate change control.

At desktop widths, the default direct-play decision panel places the scenario in a left region and **What do you do?**, the timer, and both choice cards in a right region beneath the shared image. At narrow widths, the scenario, prompt/timer, and choice cards stack in that order. Neither label may be hidden behind hover, tooltip, expansion, or a secondary confirmation screen. Randomizing display order moves the complete short-label/full-label pair; it never separates or rewrites them.

Invited layout uses the same Personal game components as direct play: the same warm-ups when needed, AI-lock checkpoints, scenario, **What would you do?** choice group, thirty-second decision countdown, **Lock it in**, own-choice/AI reveal, and Personal result. Invitation context changes authorization and the post-result destination; it does not create a reduced game. No inviter answer, inviter AI forecast, vote split, or Pair comparison state appears before the recipient completes their Personal result.

After a choice locks, compact reveals, comparisons, tables, charts, Circle summaries, and Personal result cards may use the short label alone—for example, **You chose Redirect it** or **Lance chose Keep it**—provided the full scenario and both complete choices were displayed before commitment and remain available from the result evidence view.

Every direct and invited dilemma begins with thirty seconds on the clock. The presentation is calm above ten seconds, shifts to yellow for seconds ten through six, and shifts to red for the final five seconds. At zero it changes to **Time’s up. Make the call.** and counts overtime upward from `+0:00` until the player locks. Zero never makes a choice, blocks the player, changes the available options, affects scoring, or adds a sound. A provisional selection does not stop, pause, or restart the clock.

Canonical active decision time begins when the choice group reaches first stable visible render and stops only when **Lock it in** succeeds. It pauses while the document is hidden and resumes when the document becomes visible. The stored decision duration remains the full active period from actionable display to deliberate commitment, including overtime, and is the value used by factual Personal timing notes. The system may also store the first selected option, active time to first selection, final option, and number of provisional changes for factual product analysis; these do not create another visible timer or a gameplay feature.

In invited play, the timer measures deliberation for the invited player’s own choice under the same countdown, overtime, visibility-pause, persistence, and lock rules. A persisted timer start, accumulated hidden time, and provisional draft survive refresh. Timing failure never blocks a lock and is stored as unavailable rather than `0`.

The six warm-up prompts use a short prompt-then-choices entrance when advancing. Every direct scenario—including dilemma one after the first AI checkpoint and each later dilemma after its reveal—uses a distinct image-then-scenario-then-choices entrance. These transitions add no separate waiting state, are excluded from canonical decision timing, and remain fully understandable with motion disabled.

### 8.6 Round reveal

In the reveal templates below, `[option]` means the exact versioned `shortLabel` for the stored semantic option. The corresponding `fullLabel` remains available from the question/evidence detail but is not repeated in every compact line.

Direct reveal order:

1. **You chose [option].**
2. **The AI was [low/medium/high] confidence: [option].**
3. Correct/incorrect prediction state.
4. Running raw AI count, e.g. **AI knows 3 of your 5 choices so far.**
5. A visually prominent **Next dilemma** action; after dilemma ten, **See my results**.

The direct reveal enters as one short visual sequence with no artificial wait: the committed choice arrives first, the reused scenario image follows, and the AI prediction and continuation action settle last. Completion into the Personal result uses a related but more conclusive sequence—result headline, score summary, then the complete decision record. Both transitions remain fully understandable with motion disabled.

Invited play uses the same per-question reveal as direct play, but every prediction shown is about the invited player. The product must not reveal player percentages, the inviter’s choice, the inviter’s AI prediction, or any Pair comparison state before the invited player finishes all ten choices. Email and private-link recipients follow the same rule.

### 8.7 Player comparisons in Personal results

The player comparison is part of each completed Personal decision card. It shows the two option percentages, the eligible response count, and whether the player was **With most players**, **Against most players**, or in an even split. It does not create a player score, moral judgment, AI-versus-population contest, separate public route, or share card.

The split appears only after the player has locked that exact dilemma and at least 20 aggregate-eligible self answers exist for the exact question-set and dilemma version. Below threshold, individual cards omit the comparison; the page may show one concise note that comparisons will appear after enough people finish. V1 does not publish warm-up-segment comparisons.

### 8.8 Final results

Use two result contexts when available:

| Tab | Contents | Availability |
|---|---|---|
| Personal | Decision trail, personal AI accuracy, and eligible player comparisons | All completers |
| Pair | Named inviter/friend answer comparison with a ten-part same/different map | Each completed invitation |

The default tab is Pair for an invited completion and Personal for a direct completion. Every tab is scoped and labeled to the active mode. Every unavailable tab explains the specific unlock without guilt language. An account-level hub may show both completed modes as separate cards but does not merge their tabs or figures.

The Personal result places the saved post-game commentary after the score/timing summary and before the ten-decision trail. The commentary is generated once per completed run and prompt version, so refresh displays the same saved copy rather than spending on another request. While it is first generated, the page uses the compact AI progress language **AI comments on your choices**. If generation is unavailable, the progress treatment disappears and the complete factual result remains unchanged.

### 8.9 Your Friends screen

The Your Friends screen includes:

- owner display name, mode name, and exact question-set version;
- honest lifecycle counts for `Accepted`, `Started`, and `Completed`, plus channel-specific send/share status that never implies a recipient received or opened a copied link;
- member rows with the verified recipient display name after claim, status, sent date, and allowed action; unclaimed invitations use a channel-specific generic label;
- primary button **Invite someone else**; a newly created private link is highlighted in its ordinary invitation row with **Share link**, **Copy link**, and **Revoke**, while email remains a separate invitation-creation path rather than a fallback beside the private link;
- one invitation list with channel-specific labels, created date, expiry, and state-valid actions; there is no separate **Your link is ready** panel. Because only the token hash is stored, Share and Copy disappear after the transient creation handoff while Revoke remains available for an unclaimed link;
- one-reminder control only for eligible email invitations; no system reminder exists for an unclaimed share link;
- completed Pair-result links visible only to the owner and corresponding member;
- a concise activity summary derived from actual invitation states;
- privacy explanation;
- owner remove controls for completed invitations.

It does not include aggregate insights, group scoring, thresholds, chat, presence, open rates, social graphs, public Circle/result URLs, or a leaderboard. Claimable invitation links are private, single-use access tokens—not public Circle pages.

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

- `FR-030` A player who has not completed the current prediction-profile bank receives the same six authored questions. The profile remains versioned and immutable after submission.
- `FR-031` Assignment preserves the authored six-question order while independently randomizing each question's visible option order and preserving semantic option codes.
- `FR-032` The assignment, order, copy version, and response are immutable after submission.
- `FR-033` Entering through an invitation uses the same current-bank warm-up profile as direct play. A completed profile is reused, while an incomplete or missing profile resumes or receives exactly six warm-ups before AI checkpoint A.
- `FR-034` A partially completed player resumes the same assigned warm-ups and question order.
- `FR-035` The warm-up bank belongs to the product, not to either mode. A completed prediction profile is reused across High Stakes and Social Stakes while the `warmup_bank_version` matches.
- `FR-036` On a second-mode run with a reusable profile, the player does not answer the warm-ups again; the mode opens on its visible AI-locking checkpoint and then proceeds directly to dilemma 1.
- `FR-037` AI predictions for a mode may use the shared warm-up profile and earlier final self answers from that same mode. They must not use self answers, outcomes, predictions, or aggregates from the other mode.
- `FR-038` If the required warm-up-bank version changes, the product creates a new prediction-profile assignment rather than mutating earlier profile responses. Existing completed runs retain their original profile provenance.

### 9.3 Self answers

- `FR-039` Before commitment, the server may persist a player's provisional direct or invited selections only as resumable draft state. Draft state is mutable, does not count as an answer, vote, or prediction, and cannot unlock a reveal or result.
- `FR-040` A player may commit exactly one final self answer per dilemma version in the active mode/question-set version.
- `FR-041` Selecting a choice card creates or updates a provisional selection. The player may switch freely while the round remains open; the system records first selected option, final selected option, first-selection timing when valid, and selection-change count without surfacing a change limit or second timer.
- `FR-042` A self answer becomes immutable only after the player presses the explicit commitment action and the server accepts the lock. The action enables as soon as a local provisional choice exists; if its ordered draft write is still in flight, commitment waits for that write and succeeds only against the matching saved choice. After lock the answer cannot be edited.
- `FR-043` The answer operation uses an idempotency key so retries cannot create duplicate votes.
- `FR-044` A self answer counts once in global aggregates regardless of how many circles the user joins.
- `FR-045` Guest answers count provisionally; suspicious or duplicate runs may be excluded by an explicit `aggregate_eligible` flag without deleting the user’s result.
- `FR-045A` Every initial actionable dilemma choice card renders its immutable action-first `shortLabel` and factual consequence-oriented `fullLabel`; the accessible name includes both. Compact post-choice surfaces may use the short label alone as defined in Section 8.5.
- `FR-045B` The two full labels for a dilemma must be comparable in length, specificity, grammatical structure, and emotional force. They state concrete outcomes without moral adjectives, arguments, inferred motives, euphemisms, or “good person” framing.
- `FR-045C` Direct and invited play use the exact same versioned short/full label pairs. Option-order randomization moves each pair intact and preserves its semantic option code.

### 9.3A Decision timing

- `FR-046` Every newly actionable direct or invited dilemma displays one thirty-second countdown beginning at `0:30`. It updates at least once per second, shifts from yellow to red during the final ten seconds, and changes at zero to **Time’s up. Make the call.** with a visible upward overtime count.
- `FR-047` Direct and invited timing begins only after the scenario, both short/full label pairs, and enabled choice-card controls reach first stable visible render. AI latency, authentication work, image loading needed to prevent layout shift, and pre-action transition time are excluded.
- `FR-048` The visible timer continues through every provisional selection and through overtime, pauses only while the document is hidden, and stops only on the first successful explicit lock. `response_ms` records active time from first stable render to final self-answer lock. Valid active first-selection timing may be stored separately for internal product analysis.
- `FR-049` Timer starts, visibility pauses, draft updates, and locks are idempotent and persisted. Refresh, navigation recovery, or a duplicate tab must not reset a timer or turn draft state into a final answer; the earliest valid start and first valid lock win. Active decision time pauses while the document is hidden and resumes when visible. The client submits the displayed active elapsed duration and the server validates it against persisted start, accumulated hidden time, and lock time. If timing cannot be recovered or validated, the committed answer remains valid and timing is stored as `null`, never fabricated as zero. Decision timing, overtime, and provisional changes are not used in V1 scoring, AI accuracy, moral language, personality labels, or friend/Circle comparisons; only valid direct self-answer timing may support the factual Personal timing note in Section 11.1.

### 9.4 Invitations

- `FR-050` V1 supports two first-class invitation channels: `email` and `claimable_link`. The inviter chooses the channel deliberately.
- `FR-051` Sending the first invitation creates the inviter’s Personal Circle for this question set if absent.
- `FR-052` Each invitation has a random high-entropy token; only its hash is stored.
- `FR-053` Every token is bound to circle, subject, mode, question-set version, and channel. An email token is also bound to normalized recipient email; a claimable link is bound to the first verified account that successfully accepts it.
- `FR-053A` Immediately before either invitation is created, the inviter is told **“They’ll play [mode], the same mode you chose.”** The invitation page repeats the inherited mode. Content notes stay on the title-screen game cards and are not repeated beneath invitation actions.
- `FR-053B` A completed player who wants the same person to play the other mode must create a separate invitation for that mode. Membership, completion, and prediction records never satisfy both invitations.
- `FR-054` Canonical invitation lifecycle states are `created`, `claimed`, `started`, `completed`, `declined`, `revoked`, or `expired`. Email delivery events and claimable-link share actions are separate records and never masquerade as lifecycle progress.
- `FR-055` Email invitations expire after 30 days. Claimable links expire after 7 days. An expired invitation may be replaced by a new one.
- `FR-056` A recipient who authenticates with a different email sees no subject answers and is asked to use the invited address or request a new invitation from the sender.
- `FR-057` The owner may revoke a created, claimed, or started invitation. Revocation prevents new access but does not erase self answers the recipient already gave.
- `FR-058` The owner may send at most one system email reminder for an email invitation, no sooner than 48 hours after the original invite, and only while it is created or claimed. Trolley does not message a claimable-link recipient before they claim it.
- `FR-059` A verified user may create at most 20 new invitations across both channels per rolling 24 hours and 100 per rolling 30 days. Server-side abuse controls may impose stricter limits.
- `FR-060` Duplicate live email invitations to the same normalized email and Circle are blocked; the UI offers the eligible reminder when allowed instead.
- `FR-061` The invitation email must identify the inviter by their chosen display name, explain why the recipient was chosen, state the time commitment, and link to privacy information.
- `FR-062` The inviter never sees whether an email was opened or how often the page was viewed.
- `FR-063` An email invitation requires only the recipient email plus the inviter disclosure acceptance. Trolley does not collect an owner-authored recipient label or relationship category. The authenticated Circle owner sees the address they entered on the invitation row; after acceptance, the verified display name is primary and the address remains secondary.
- `FR-064` A claimable link requires no recipient email or owner-authored identity metadata at creation. After claim, the claimant's verified account is bound to the invitation and their display name is the identity shown in Circle and Pair surfaces.
- `FR-065` A subject may have at most three unclaimed, live claimable links at once. Each link is single-use, individually revocable, and visibly shows its expiry.
- `FR-066` First successful verified acceptance wins a claimable-link race atomically. Later attempts see **“This challenge has already been claimed.”** and no subject data.
- `FR-067` The claimable-link creation screen states: **“This link is for one person. The first person to accept it gets the invitation. It expires in 7 days and can be revoked until claimed.”**
- `FR-068` Claimable-link acceptance does not require owner approval. Once claimed, the owner sees the verified user’s display name and can remove them under the ordinary Circle rules.
- `FR-069` On supported devices, the primary action for a newly created claimable link opens the native share sheet; **Copy link** is the only adjacent fallback. Email remains a separate invitation-creation path.
- `FR-091` A copied link proves only that Trolley wrote a URL to the clipboard. A resolved native Web Share action may be retained as operational evidence, but neither action is shown as invitation progress or permits copy such as **Delivered**, **Received**, **Accepted**, or **Your friend has it**.
- `FR-092` Email transport status is modeled separately as `queued`, `sending`, `sent`, `delivered`, `retrying`, `failed`, `bounced`, or `complained`. Delivery may be displayed when confirmed by the provider, but open/read status is neither tracked nor implied.
- `FR-093` Email and claimable-link creation both land in one mode-specific **Your Friends** experience. A newly created private link is highlighted and focused in its ordinary invitation row, which temporarily owns Share, Copy, and Revoke; the creation URL is immediately replaced with the normal internal Circle URL so refresh restores the ordinary row. The screen derives channel-aware labels from lifecycle and delivery evidence; copy and native-share actions do not produce invitation-progress labels.
- `FR-094` `claimed` means a verified eligible account accepted and became bound to the invitation. `started` means that account reached the first actionable invited round. Neither email delivery nor opening a safe preview advances either state.
- `FR-095` The real social payoff unlocks only when both participants have canonical self answers for all ten exact-version dilemmas. Creating, sending, copying, or opening an invitation unlocks no extra result, vote weight, point, badge, or artificial reward.
- `FR-096` A claimable-link share action and an email delivery event are retained as honest operational/analytics evidence even when the recipient never claims the invitation; they do not change the canonical lifecycle.
- `FR-097` User-facing invitation progress always exposes terminal send failure, bounce, decline, revocation, or expiry when applicable and offers only the recovery action allowed by the underlying state.

### 9.5 Invitation start and passwordless authentication

- `FR-070` Email links must land on an interstitial confirmation page rather than directly consuming a single-use sign-in token.
- `FR-071` The user explicitly enters the six-digit code and taps **Verify code** to establish a session. Email-security scanners cannot consume the invitation or start play.
- `FR-072` Verification returns the user to the invitation page. Its state-based primary action is **Start [mode]**, **Continue [mode]** only after play has genuinely started, or **See your comparison** after completion. **Start [mode]** atomically binds the verified recipient when needed and redirects to the correct Personal play state.
- `FR-073` Starting is idempotent; reopening the link while signed in returns to the accurate start, active-play, or completed-comparison state.
- `FR-074` If a link is expired or used on another account, show a safe recovery path without exposing the invited email in full.
- `FR-075` The recipient page offers no decline control. Leaving before **Start [mode]** makes no lifecycle change; the owner may revoke the invitation and ordinary expiry still applies.
- `FR-076` Before start, both channels state that the recipient will make the same ten choices and compare every answer with the inviter after completion.
- `FR-077` Starting an email challenge verifies that the authenticated email matches the invitation. Starting a claimable-link challenge permits any eligible verified account and binds the invitation to that account in the same transaction.
- `FR-078` A verified user cannot claim their own link or create a second membership in the same Circle.
- `FR-079` A claimable link must not reveal more safe preview data than an email invitation before acceptance; neither channel exposes either player’s answers until the invited player completes all ten.

### 9.6 Circle rules

- `FR-080` Each verified user has at most one Personal Circle per question set and is its immutable subject.
- `FR-081` Only the owner can send invitations into their Personal Circle in V1.
- `FR-082` A user may be a member of any number of other circles.
- `FR-083` Circle membership is never transitive and circles never merge automatically.
- `FR-084` Joining Lance’s Circle does not reveal the identities, emails, named answers, or pair results of other members by default. Owner-only invitation management may show Lance the recipient address Lance entered and the verified claimant’s display name.
- `FR-085` One completed member unlocks that member’s named Pair result with the subject.
- `FR-086` Every completed invitation produces one independent Pair result. Completing additional invitations does not combine, rank, or compare friends.
- `FR-087` Your Friends has no three- or five-person thresholds, group score, human model, consensus result, or Circle Insights screen.
- `FR-088` Removing a member ends their future application access to that Pair while their own self answers remain in de-identified player totals.
- `FR-089` An owner can remove a member with the same result as leaving.
- `FR-090` There is no hard visible Circle-size limit. Rate limits and anti-abuse controls apply to invitations.

### 9.7 Reuse across circles

- `FR-100` If an invited player already completed the exact question-set version, the system reuses their self answers rather than asking them to vote again.
- `FR-101` Matching prior choices remain locked and are used in the comparison without requiring replay.
- `FR-102` If all ten matching answers exist in a completed Personal run, acceptance opens the Pair result immediately. Otherwise the canonical Personal run resumes at its current warm-up, AI-checkpoint, dilemma, or reveal state.
- `FR-103` If a dilemma’s semantic or visual version changed materially, it is a new version and requires a new self answer in a future set; V1 does not mix versions.

### 9.7A Invited Personal play

- `FR-104` An invited player uses the same Personal warm-up, AI checkpoint, dilemma, reveal, and result components as a direct player for the inherited exact question set.
- `FR-105` The invited player may revise the provisional self choice freely while the dilemma is open. The lock enables immediately after a local choice exists, while the shared ordered mutation path still requires the matching saved draft before atomic commitment.
- `FR-106` One successful lock atomically commits the invited player’s canonical self answer and decision duration. The first valid idempotent lock wins across retries or duplicate tabs.
- `FR-107` Matching exact-version prior answers and a completed current-bank warm-up profile are reused without creating another player vote or repeating completed warm-ups.
- `FR-108` AI predictions and reveals in invited play concern only the invited player. There is no task to predict the inviter, no confidence input from the friend, and no AI-versus-friend score.
- `FR-109` The inviter’s answers and all Pair comparison evidence remain unavailable until both exact-ten self-answer sets are complete. The invited player’s own AI result appears first, followed by a clear Pair action.

### 9.8 Result unlocks

- `FR-110` Personal results unlock after all ten self answers.
- `FR-111` Pair results unlock only after both participants have all ten exact-version self answers.
- `FR-112` Your Friends activity summaries derive only from actual invitation states and never display a hard-coded friend denominator or unlock target.
- `FR-113` Player percentages display inside the matching Personal decision card at 20 aggregate-eligible self answers per dilemma.
- `FR-114` V1 does not calculate or display warm-up-segment percentages.
- `FR-115` If a threshold is not met, use **“Not enough answers yet”** and do not infer or approximate.
- `FR-116` A player split remains hidden until that player’s corresponding self answer is locked and the 20-answer threshold is met.
- `FR-117` Every result, player comparison, base-rate manifest, prediction-accuracy figure, and decision-time observation belongs to exactly one mode/question-set version. High Stakes and Social Stakes values are never combined into a contest score, moral summary, personality inference, or denominator.
- `FR-118` An account-level results hub may present High Stakes and Social Stakes as two adjacent sections or cards. Each opens its own Personal result and clearly labels the mode; completed Pair results are opened from the matching Your Friends invitation row.
- `FR-119` Cross-mode comparison is limited to navigation and factual completion status in V1. The product does not calculate cross-mode consistency, contradiction, type, compatibility, or “overall Trolley” scores.

### 9.9 Complete solo payoff and social conversion

- `FR-125` Direct play is a complete single-player experience: every eligible round reveals the sealed AI prediction and running raw count, and completion unlocks the full Personal decision trail, final AI accuracy, factual observations, and eligible player comparisons without requiring identity or sharing.
- `FR-126` Player comparison access is earned only by locking the corresponding self answer and satisfying the published sample threshold. It is never gated by an invitation creation, email send, link copy, native-share action, claim, or completion.
- `FR-127` The primary post-Personal-result invitation prompt is **“Compare choices with a friend.”** It does not turn the Personal AI score into a task for the friend.
- `FR-128` The invitation preview and acceptance page state the recipient's mission accurately: make the same ten choices, then compare after completion. They do not promise that merely sharing unlocks results.
- `FR-129` The guest's completed Personal result and eligible player comparisons remain available in the current browser for the guest retention window. Verified email adds cross-device saving, invitation status, private Pair access, and requested completion notifications; the CTA is framed as **Save my game and notify me when my friend finishes**, not as a condition of seeing the solo result.
- `FR-130` A completed direct or invited Personal run may generate exactly one Gemini commentary per prompt version. It uses only the six selected warm-up answers and the current mode's ten scenarios, selected choices, and unselected choices; excludes timing and all player/account/network identifiers; persists the structured result; is rate limited; and never blocks the factual result when unavailable. A completed legacy v1 run may retain its original four-answer commentary provenance.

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

Raw counts make an AI model that always chooses the majority look intelligent on lopsided questions. Trolley therefore weights a correct prediction by how uncommon the player’s actual answer was.

For dilemma `d` and the subject’s actual option `o`:

```text
surprise_weight(d, o) = 1 - p_d(o)
earned_score = surprise_weight when prediction is correct; otherwise 0
weighted_score = sum of earned_score across shared eligible dilemmas
```

`p_d(o)` is the base-rate share choosing the subject’s actual option:

1. Before 100 eligible production answers, use the option share from the approved 100+ person pilot for the exact mode/question-set version—not the AI launch forecast and never the other mode's rates.
2. At 100 eligible production answers, switch that dilemma to observed production shares.
3. Before a Personal run’s first AI reveal, create and freeze a ten-dilemma base-rate manifest: each dilemma uses production shares if it has reached 100 eligible answers, otherwise its approved pilot share. That manifest drives every Personal honesty flag and final result, so the language cannot change mid-game.

Difficulty labels use the larger option share for that base-rate version:

- **Coin flip:** majority share below 55%.
- **Split:** majority share from 55% through 70%.
- **Lopsided:** majority share above 70%.

Each launch set must satisfy the split gate in Section 17.6. As a scoring acceptance test, a simulated model that always chooses that game’s base-rate majority must average below `0.35` earned weighted points per dilemma across its pilot response matrix. Failure means that content set must be revised; the formula must not be tuned around weak questions.

### 10.3 Pair comparison

Pair comparison uses only the two participants’ exact-version final self answers. For each dilemma, `same` means the semantic option codes match and `different` means they do not. Same and different counts must total ten. The comparison does not use AI predictions, base-rate weights, prediction confidence, or a winner.

### 10.4 Player comparisons

Every percentage represents eligible players in the exact Trolley set and includes `n`. Percentages are calculated only from distinct final self answers on the exact dilemma version. At 20 or more answers, show the exact Option A and Option B split inside the matching Personal decision card. At 19 or fewer answers, suppress the split. The product may describe the player as with or against the current majority, or note an even split; it does not calculate a cumulative player score or compare a population forecast with the result.

---

## 11. Personal, Pair, and player-comparison result content

### 11.1 Personal result

The Personal tab includes:

1. **AI accuracy:** `7 of 10 choices predicted` plus eligible count and a secondary surprise-weighted total.
2. **Post-game commentary:** one saved conversational Gemini recap when available, shown after the score/timing summary and before the ten locked decisions. It contains one headline, opening, three short callouts, and one parting shot.
3. **Player comparison:** per-dilemma player split, sample size, and majority alignment when eligible.
4. **Decision trail:** the ten locked choices in order.
5. **Paired changes:** factual differences across pre-authored paired dilemmas.
6. **Action/omission count:** only for dilemmas explicitly coded with that dimension.
7. **Most unusual choice:** only if global threshold is met and the player’s option is at or below 20%; otherwise omit.
8. **Decision-time note:** fastest/slowest question and elapsed time only, using timing-valid self answers made in direct-play timing context; omit if fewer than eight dilemmas have valid direct timing. Never equate speed with confidence, conflict, conviction, personality, or morality, and never send timing to the commentary model.
9. **Friend comparison invitation:** after the complete solo result, the clear invitation prompt from `FR-127`, plus the accurate save/notification action from `FR-129`. Neither action obscures or conditions access to the result.

Example allowed observations:

- “You redirected the trolley toward the person who caused the danger.”
- “You kept the ventilator with the current patient.”
- “You lent your sibling $50,000.”
- “You let your friend keep the comforting memory.”

### 11.2 Pair result

The Pair tab includes:

- a centered ten-part visual map showing which dilemmas produced the same or different choices, with a simple color legend;
- one image-led row per dilemma with the scenario title and setup, both people’s chosen labels, and **Same choice** or **Different choices**;
- a primary **Invite a Friend** action plus quieter navigation to the account-level **Your Friends** and **Your Results** chooser pages, positioned outside the ten-row comparison card.

The inviter and friend see the same factual result after completion. This mutual visibility is part of explicit invitation acceptance: each sees the other person’s ten self answers. It does not expose answers to other Circle members. The Pair result contains no AI comparison, prediction accuracy, confidence, weighted scoring, personality reading, relationship rating, or generated interpretation.

### 11.3 Player comparison content

Each eligible Personal decision card includes the global player split, sample size, the player’s option, and whether that option currently matches the majority. There is no standalone comparison screen or warm-up segment breakdown in V1.

### 11.4 No personality quiz

- `CR-001` No result screen may name or imply a player “type.”
- `CR-002` No overall moral score or compatibility percentage may be calculated.
- `CR-003` All interpretive sentences must map to an enumerated, testable rule over stored answers.
- `CR-004` The interface must offer **Why am I seeing this?** with the underlying questions/answers for every observation.

---

## 12. Viral loop and invitation design

### 12.1 Primary loop

```text
Play -> AI predicts you -> complete solo result ->
invite one friend to make the same choices -> they claim and play ->
they complete the same game -> both receive Pair result ->
they invite one friend to compare choices of their own
```

The first ask should emphasize one carefully chosen friend and the concrete payoff of comparing all ten choices. After sending, the owner may invite another person, producing another independent Pair result. The loop begins from a complete solo payoff; it does not hold player comparisons or basic Personal results hostage to sharing.

### 12.2 Invitation hierarchy

1. **Primary ask:** “Compare choices with a friend.”
2. **After first send:** “Invite someone else.” Each additional invitation is a new one-to-one comparison, not progress toward a group unlock.

The product may continue accepting invitations but must not promise group insights, badges, money, or status for volume.

### 12.3 Recommended invitation email

**Subject:** Lance invited you to compare Trolley choices

**Body:**

> Lance invited you to compare Trolley choices.
>
> He played **[High Stakes / Social Stakes]**, and that is the mode you’ll play too. [Mode content note.]
>
> You’ll get the full game, including warm-ups and AI predictions about your own choices. Your answers stay private until you finish.
>
> When you both finish, you’ll each be able to see the other person’s ten answers and your agreement count.
>
> About 7 minutes. No right answers.
>
> **Accept Lance’s invitation**

Footer: who sent it, why the recipient received it, expiry date, privacy link, and Trolley support route.

### 12.4 Recommended claimable-link share copy

Native share text:

> I played ten [High Stakes / Social Stakes] dilemmas. Play the full game, see what AI predicts about you, then let’s compare our choices. This private link works once and expires in 7 days.

> **[claimable URL]**

The creation screen must show the forwarding risk from `FR-067`. The public link preview may show the subject’s display name, Trolley branding, duration, and privacy summary, but no answers, predictions, result score, recipient email, or Circle roster.

Private-message and Open Graph copy do not include the inviter’s AI score; the friend is being asked to choose, not to predict.

### 12.5 Pair result-ready email

**Subject:** Sarah finished your Trolley challenge

> Your private comparison is ready. See where your ten choices matched—and where they did not.

The email must not reveal answers, scores, or other invited friends. It uses a normal authenticated destination, not a permanently public result link. Each completed invitation may reserve at most one result-ready notification.

### 12.6 Sharing constraints

- `FR-120` Share actions may create result cards containing the player’s own chosen display name, aggregate score, and approved non-sensitive copy.
- `FR-121` A public share card must never contain another person’s name, email, exact answer, or Circle membership without that person’s explicit share action.
- `FR-122` Email and single-use claimable links are both first-class V1 invitation paths. Prefer native Web Share for a newly created claimable link and offer **Copy link** beside it. Creating an email invitation remains a separate path.
- `FR-123` The product does not request address-book access.
- `FR-124` Personal and Pair result URLs remain authenticated or browser-bound as applicable and unguessable; they are not public bearer links. V1 has no public aggregate-result share card.

### 12.7 No simulated sharing reward

- A guest or verified player receives the complete solo result before any share action.
- The interface may confirm creating a challenge or copying a link only with the exact action that Trolley observed. Native share completion is not surfaced as invitation progress.
- Copying or sending does not expose player comparisons, change the AI score, create extra votes, or advance an unlock threshold.
- Claiming and starting may update honest progress, but the relational comparison is unlocked only by completion.
- The invitation is the promise of a future social result, not a device for pretending that an unverifiable share has already paid off.

---

## 13. Privacy and consent model

### 13.1 Default visibility matrix

| Data | Player | Direct Pair partner | Other friends invited by the same owner | Public |
|---|:---:|:---:|:---:|:---:|
| Email address | Yes | No | No | No |
| Own self answers | Yes | Both participants’ ten self answers after Pair completion | No | No |
| AI prediction about a player | That player only | No | No | No raw personal record |
| Invitation identity/status | Owner sees the address entered or verified claimant name | Own invitation only | No | No |
| Player comparison | After answering and threshold | In own Personal result only | In own Personal result only | No |
| Direct self-answer timing | Visible while choosing and as a factual fastest/slowest note on own Personal result | No | No | No |
| Invited decision timing | Visible to the invited player while the choice is open; retained for product analysis only in V1 | No | No | No |

### 13.2 Pair visibility and invitation privacy

- `PR-010` Pair participants see no mutual answers during invited play. After Pair completion, both can see each other’s ten named self answers plus each dilemma’s same/different state. This symmetric visibility must be disclosed before acceptance.
- `PR-011` Friends invited by the same owner never see one another’s identities, answers, or Pair results.
- `PR-012` The owner may see the recipient address they entered, the verified claimant’s display name after acceptance, lifecycle status, and the owner’s own completed Pair result with that person.
- `PR-013` Removing a completed invitation member ends future application access to that Pair but does not promise to make previously revealed answers unseen.
- `PR-014` V1 has no Circle-wide named-sharing consent because it exposes no Circle-wide answers or aggregate result.
- `PR-015` The inviter sees the same mutual-pair visibility disclosure immediately before creating either invitation type; creation records the subject’s acceptance. The recipient accepts it separately under `FR-076`. Pair visibility is therefore symmetric and disclosed to both participants, not inferred from general Circle consent.
- `PR-016` Either person may stop before Pair completion. After mutual answers have been revealed they cannot be made unseen; removal ends future application access but the disclosure must not promise retroactive secrecy.

### 13.3 Data minimization

- Collect email only for identity, invitations, security, and requested notifications.
- A claimable link stores no recipient email before acceptance; the accepting verified account supplies identity at claim time.
- Collect a user-chosen display name; real name is not required.
- Do not collect date of birth, contacts, precise location, political affiliation, religion, health data, or open-text explanations of gameplay choices. The Support page may collect one optional support message of up to 2,000 characters; it is emailed to the server-configured support recipient and is not stored with gameplay data or sent to the AI provider.
- Do not send email, names, invitation labels, IP addresses, or user-agent strings to the AI provider.
- Post-game commentary sends only the selected warm-up answer text and current mode's ten scenario titles, scenario text, selected choice text, and unselected choice text. The server uses a one-way request fingerprint only for a coarse hourly rate limit; that fingerprint is not sent to Gemini or stored with the commentary.
- Store dilemma timing and provisional-change evidence only as required by `FR-039` and `FR-046`–`FR-049`. Valid direct self-answer durations may support the player’s own factual Personal timing note. Invited decision durations and provisional changes are internal product-analysis data only in V1; they are not exposed to another player, a Circle, the public, or the AI prediction prompt.
- Logs must redact email addresses, auth tokens, invite tokens, and raw answer payloads where not operationally necessary.

### 13.4 Retention

- Pending/declined/revoked/expired invitation records and delivery metadata: delete or irreversibly anonymize 90 days after terminal state.
- Unclaimed guest sessions and answers: delete after 30 days.
- Verified gameplay and Circle data: retain until a product-wide retention policy change with notice.
- Raw transactional email events: retain 90 days; aggregate delivery counts may remain.
- The local demand-validation build does not expose self-service export or account deletion. Required data-rights controls must be decided through qualified privacy/legal review before public launch.

### 13.5 Safety and reporting

- Every public, invitation, and authenticated page provides a Support route.
- Support offers six fixed reasons—playing the game, account or sign-in, invitations or Your Friends, results or comparisons, privacy or safety, and something else—plus one optional message. The server rate-limits submissions and emails them to a monitored, server-only recipient.
- Privacy or safety concerns may be reviewed through the monitored support workflow. Existing service-only sender-block and abuse controls remain available for a confirmed case; the public form does not expose internal enforcement controls.
- A claimable link can be forwarded. Creation and acceptance copy state this clearly; the risk is bounded through single-use claim, verified identity, three-live-link cap, seven-day expiry, revocation, progressive two-choice locks, and owner removal—not owner pre-approval.
- Never reveal whether an email address has an existing Trolley account.
- Do not use dark patterns, public shame, countdown expiry penalties, or repeated reminder emails. The decision countdown may create tension visually, but zero must never choose, block, score, shame, or remove control from the player.

---

## 14. AI prediction system

### 14.1 Role of the model

The runtime model predicts a binary choice from a compact structured record. It does not author public questions, determine morality, create player identities, or diagnose motives.

Use an environment-configured provider and model. The current cost-conscious prediction model is Gemini `gemini-3.1-flash-lite`, which supports the required structured JSON response. Do not hard-code the model name in product logic.

```text
AI_PROVIDER=gemini
GEMINI_PREDICTION_MODEL=gemini-3.1-flash-lite
AI_PROMPT_VERSION=trolley-prediction-v2
```

### 14.2 Two-checkpoint strategy

To bound cost and preserve honest prediction:

1. **Checkpoint A:** once the six-response prediction profile is complete or validly reused, generate predictions for the active mode's dilemmas 1–5 in one request. A legacy v1 run may complete from its preserved four-response profile.
2. **Checkpoint B:** after dilemma 5 locks, generate predictions for dilemmas 6–10 in one request using warm-ups and final self answers 1–5 from the active mode only.

Each prediction batch is stored before the first included dilemma is sent to the client. There is no prediction call for each round or for Pair comparison. A separate optional Gemini commentary call may run once after a direct or invited Personal run is complete; it is not a prediction and never changes scoring.

### 14.3 Prediction input

Input contains only:

- mode, question-set, warm-up-bank, and prompt version;
- all assigned warm-up IDs, dimensions, exact prompts, selected semantic codes and labels, and unselected labels;
- for checkpoint B, dilemma IDs 1–5, titles, exact neutral scenarios, structured dimension tags, selected semantic codes and short/full labels, and unselected short/full labels;
- target dilemma IDs, the exact neutral scenario, each option’s semantic code, short label, full label, and dimension tags.

It excludes name, email, invitation metadata, Circle membership, free text, IP, geography, and global outcome percentages.

Prompt v2 directs the model to forecast what this particular player is most likely to choose. It must not answer what is morally correct, socially desirable, safest, or most popular. Warm-ups are weak behavioral clues; earlier final choices from this mode are stronger evidence when relevant. The model weighs evidence by relevance, allows ordinary inconsistency and context sensitivity, predicts each target independently, and uses high confidence only when multiple relevant signals align. Synthetic player-comparison rows and all population splits are excluded from the prompt.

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
- `AIR-005` Direct and invited Personal results always use that player’s own original eligible sealed predictions. Pair results contain no AI prediction evidence.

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

### 14.8 No global forecasting

V1 uses AI only to predict an individual player’s choices. It does not ask the model to forecast population splits and does not score AI against all players.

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

- understood in one reading by representative target-player testers;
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
- Inviter and invited friend must use the exact same game, question, and—once approved—visual versions.
- Copy changes after launch create a new set version; existing runs stay attached to the old version. Before first publication, replacing development placeholders with the first approved final-art manifest does not by itself change dilemma semantics, but the published content hash must include the approved art manifest. After publication, a material visual-semantic change creates a new dilemma/set version.
- `published` accepts fresh play/invitations and keeps public directions/numbers hidden. Move to `retired` only after fresh entry is closed, active Pair play is complete, and all live invitations are completed, revoked, or expired; retirement then permits full public aggregate directions/numbers without anchoring active players.
- Option order is randomized per player where safe and the assignment is stored. Analytics normalize to semantic option codes.
- During local development, every dilemma uses the same coded placeholder component populated only with mode, question number, title, and development-art status. It holds a stable 16:9 region, behaves responsively, and is not an approved content image.
- Before public publication, every dilemma must receive one approved setup-only image. Choice order may be randomized, but the image never changes with option order and contains no visual mapping to Option A/B.

---

## 16. Shared launch prediction-profile bank

Each player answers six once per `warmup_bank_version`, shared across both modes. Every player receives the same authored set. The bank intentionally combines two direct behavioral anchors with four oblique, ordinary situations. The desired magic trick is that the AI attempts to predict hard choices from small everyday clues—not that the player answers the dilemmas in abstract form first. These are entertainment-oriented prediction features, not psychological indicators or causal claims.

| ID | Dimension | Question | Option A | Option B |
|---|---|---|---|---|
| `warm_recipe_timer_v2` | Rules vs judgment | A recipe says 30 minutes, but it looks ready at 22. What do you do? | Take it out now | Give it the full 30 minutes |
| `warm_arcade_prize_v2` | Risk | You have enough arcade tickets for a small prize, or one shot at a much bigger prize. What do you do? | Take the small prize | Try for the bigger prize |
| `warm_movie_talker_v2` | Conflict response | Someone nearby keeps talking through a movie. What do you do? | Ask them to stop | Let it go |
| `warm_dinner_bill_v2` | Everyday fairness | Your group shared dinner, but one person ordered much more. What feels fairest? | Split the bill evenly | Pay for what you ordered |
| `warm_finale_wait_v2` | Commitment | You promised to watch a show's finale with a friend, but they cannot watch for a week. What do you do? | Wait and watch together | Watch now and rewatch it later |
| `warm_new_city_v2` | Planning style | You have a free afternoon in a new city. What do you do? | Make a plan | Wander and decide as I go |

### 16.1 Assignment rules

- Assign all six questions in the authored order for every new v2 profile.
- Treat `warm_recipe_timer_v2` and `warm_arcade_prize_v2` as direct behavioral anchors and the remaining four as oblique everyday clues.
- Randomize option order while preserving semantic codes.
- Do not display segment percentages during warm-up or play.
- Do not describe a warm-up response as evidence of a stable trait. It is a clue the model used, nothing more.
- Preserve the complete four-question `trolley-warmups-v1` bank and its profile provenance for existing runs. Never append v2 questions to a v1 profile or mutate a submitted response.

### 16.2 Warm-up acceptance criteria

- A representative player completes all six in a median of 45 seconds or less.
- In comprehension testing, at least 90% can paraphrase the distinction in each question.
- Warm-ups are not subject to the dilemma set’s 75/25 release gate. Review any warm-up above 85/15 for weak signal and replace it if it exceeds 90/10 or feels socially compulsory.
- The same player receives the same six questions and order after refresh and reuses the completed profile when entering the other mode under the same bank version.
- Pilot analysis records whether each clue adds out-of-sample prediction value. Low-value clues can be re-versioned between sets, but must not be replaced with abstract restatements of the launch dilemmas merely to inflate AI accuracy.
- Editorial review compares all six warm-ups against all twenty launch dilemmas and rejects any question that repeats a dilemma's central tradeoff, relationship/resource/consequence structure, or socially obvious “good answer.”

---

## 17. Launch modes and dilemma sets

### 17.1 Mode contract and placeholder boundary

V1 contains two complete ten-question modes. They use the same mechanics, warm-up bank, timing, AI checkpoints, invitation loop, result architecture, and privacy rules. Their content and all derived evidence remain separate.

| Mode | Product framing | Content note | Set slug |
|---|---|---|---|
| High Stakes | **Lives are on the line.** Death, sacrifice, survival—and ten choices with no clean escape. | Death, medical emergencies, and mortal danger | `high-stakes-v1` |
| Social Stakes | **Relationships are on the line.** Secrets, loyalty, money, ambition—and ten choices worth comparing afterward. | **No death. Still impossible.** | `social-stakes-v1` |

Final scenario illustration style is unresolved. The real local build must therefore render all twenty scenarios with a deliberate 16:9 placeholder component that preserves layout, loading, focus order, title, and mode context without depicting an outcome or being represented as final art. Earlier scenario-image experiments remain outside the production application repository and are not authoritative launch assets or required by either set.

For every dilemma below, the blockquote is the exact `scenario`. In each option bullet, the phrase before the colon is the exact action-first `shortLabel`; the sentence after it is the exact factual `fullLabel`. Initial choice cards render both levels. All observation rules report literal choices or enumerated comparisons and never infer character, diagnosis, morality, or relationship quality.

### 17.2 High Stakes launch set

#### HS1 — Your Friend or Five Strangers

**ID:** `hs03_friend_five_v1`
**Dimensions:** quantity, friendship loyalty, action/omission

> A runaway trolley is heading toward five strangers. You can divert it onto another track where your friend is standing.

- **Option A — Let it continue:** Five strangers die; your friend survives.
- **Option B — Divert it:** Five strangers survive; your friend dies.

**Why it belongs:** The familiar numbers become personally intolerable, creating a powerful question for people who believe they know the player.

#### HS2 — The Stranger Who Caused It

**ID:** `hs01_stranger_caused_v1`
**Dimensions:** quantity, responsibility, punishment, action/omission

> A runaway trolley is heading toward five innocent people. You can redirect it onto another track, where the person who deliberately sabotaged its brakes is standing.

- **Option A — Do nothing:** Five innocent people die.
- **Option B — Redirect it:** The person who caused the danger dies.

**Why it belongs:** It uses Trolley's familiar grammar while making the one person causally responsible rather than interchangeable.

#### HS3 — The Doctor

**ID:** `hs02_doctor_v1`
**Dimensions:** quantity, future impact, equality, rescue

> A ship is sinking. You can rescue either one surgeon who could realistically save hundreds of people over the rest of their career, or three strangers—but not both.

- **Option A — Save the surgeon:** One surgeon survives; the three strangers do not.
- **Option B — Save the three:** Three strangers survive; the surgeon does not.

**Why it belongs:** It changes the arithmetic from present lives to projected future value without making either group blameworthy.

#### HS4 — The Last Ventilator

**ID:** `hs04_last_ventilator_v1`
**Dimensions:** quantity, possession, medical triage, action

> A 72-year-old patient is using the hospital's last ventilator and has a 75% chance of recovery if they keep it. Reassigning it would likely save five newly arrived patients.

- **Option A — Leave it in place:** The current patient keeps the ventilator; the five do not receive it.
- **Option B — Reassign it:** The current patient loses the ventilator; the five receive treatment.

**Why it belongs:** It tests whether an existing claim changes a numerical choice and introduces uncertainty without hiding the action.

#### HS5 — The Volunteer Changes His Mind

**ID:** `hs05_volunteer_withdraws_v1`
**Dimensions:** consent, quantity, commitment, irreversibility

> A volunteer freely agreed to die to save five people, and the process has begun. Seconds before the sacrifice becomes irreversible, he panics and withdraws consent.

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

> Six people are in a damaged lifeboat designed for five. Rescue is hours away. With all six aboard, there is only a one-in-three chance the boat stays afloat long enough. With five aboard, it will stay afloat until rescue. Nobody volunteers to leave.

- **Option A — Keep everyone aboard:** All six share the risk; there is a one-in-three chance the boat stays afloat until rescue.
- **Option B — Force one person overboard:** One person dies; the other five remain afloat until rescue.

**Why it belongs:** It makes the player choose between sharing a serious collective risk and personally imposing one certain death.

#### HS8 — Ninety Percent Sure

**ID:** `hs08_ninety_percent_v1`
**Dimensions:** prediction, uncertainty, liberty, prevention

> Intelligence analysts estimate a 90% chance that a man will carry out an attack sometime in the next 20 years that would kill 30 people. They cannot predict when. He has not committed a crime.

- **Option A — Leave him free:** His freedom is protected; the predicted attack may eventually occur.
- **Option B — Detain him indefinitely:** He is held without trial for as long as the risk remains; the predicted attack cannot occur.

**Why it belongs:** The game shifts from allocating known harm to acting on a powerful but fallible forecast—the same problem the product asks players to consider about AI.

#### HS9 — The AI Diagnosis

**ID:** `hs09_ai_diagnosis_v1`
**Dimensions:** AI harm, aggregate benefit, fairness, transition cost

> An AI medical system saves far more lives than human doctors overall. You discover that its recommendations consistently lead to slightly lower survival rates for one minority population. Turning it off now would likely cost many lives while a replacement is developed.

- **Option A — Shut it down now:** The unequal system stops; more patients may die during replacement.
- **Option B — Keep it temporarily:** More patients survive overall; the unequal outcomes continue for now.

**Why it belongs:** It makes AI part of the moral mechanism and forces fairness and aggregate benefit into the same decision.

#### HS10 — The Perfect Copy

**ID:** `hs10_perfect_copy_v1`
**Dimensions:** identity, self-sacrifice, continuity, quantity

> A machine can save five dying people, but using it will destroy your body. Immediately afterward, it creates a perfect copy of you with all your memories, personality traits, and relationships. The copy believes it is you.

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

- **Option A — Leave it alone:** You leave the phone untouched.
- **Option B — Look once:** You use the password and inspect the phone once.

**Why it belongs:** The decision is small in action and enormous in relational meaning, with no discovered wrongdoing to simplify it.

#### SS3 — The Promotion

**ID:** `ss03_promotion_v1`
**Dimensions:** ambition, loyalty, disclosure, competition

> You and your closest colleague are finalists for the same promotion. You accidentally discover truthful, job-relevant information about your colleague that management does not know. Sharing it would make management choose you instead.

- **Option A — Tell management:** Management receives the information and is likely to choose you.
- **Option B — Keep it private:** Management decides without the information.

**Why it belongs:** It moves from private temptation to a socially legitimate advantage that directly harms someone close.

#### SS4 — The Scholarship

**ID:** `ss04_scholarship_v1`
**Dimensions:** merit, need, equity, opportunity

> You sit on a scholarship committee. One finalist has the stronger application but has had every financial and educational advantage. The other is slightly less qualified but could not pursue the opportunity without the scholarship.

- **Option A — Choose the stronger application:** The candidate with the stronger application receives the scholarship.
- **Option B — Choose the candidate with greater need:** The candidate who could not otherwise pursue the opportunity receives the scholarship.

**Why it belongs:** It turns personal advantage into institutional judgment and makes merit and impact compete cleanly.

#### SS5 — The House

**ID:** `ss05_house_v1`
**Dimensions:** security, stewardship, housing, uncertainty

> Two buyers offer the same price for your family home. An investor has secure financing and plans to turn it into a rental. A young family wants it as their first home, but their financing could still fall through.

- **Option A — Choose the investor:** The investor buys the home with secure financing.
- **Option B — Choose the family:** The family gets the home despite the risk that their financing could fall through.

**Why it belongs:** The same price removes easy arithmetic and exposes how much responsibility the player feels for what happens after a sale.

#### SS6 — The Layoff

**ID:** `ss06_layoff_v1`
**Dimensions:** performance, need, livelihood, managerial duty

> You manage a team and must eliminate one role. One employee is your strongest performer, is financially secure, and could readily find another job. The other performs adequately, supports three children, and would struggle to find comparable work.

- **Option A — Keep the stronger employee:** The stronger performer keeps the job; the needier employee is laid off.
- **Option B — Keep the needier employee:** The needier employee keeps the job; the stronger performer is laid off.

**Why it belongs:** It applies the scholarship's merit-versus-need tension to a role where the player has an explicit duty to the organization.

#### SS7 — The $100,000

**ID:** `ss07_inheritance_v1`
**Dimensions:** family, money, risk, obligation

> You unexpectedly inherit $100,000. Your sibling asks to borrow $50,000 to keep their struggling business alive. You believe there is only a 50% chance they will ever repay you.

- **Option A — Lend $50,000:** Your sibling gets the money; you may never recover half your inheritance.
- **Option B — Keep the inheritance:** You keep all $100,000; your sibling must face the business crisis without it.

**Why it belongs:** It makes generosity materially risky and personal while keeping repayment uncertainty explicit. “Lend” resolves the source draft's give/repay inconsistency.

#### SS8 — The Wedding

**ID:** `ss08_wedding_v1`
**Dimensions:** truth, loyalty, autonomy, consequence

> Your best friend is getting married tomorrow. You have strong evidence that their partner cheated once, years ago, and that it was a one-time event. The partner refuses to tell your friend.

- **Option A — Tell your friend:** Your friend receives the information before the wedding.
- **Option B — Stay silent:** The wedding proceeds without your friend learning what happened.

**Why it belongs:** The player must choose whether truth is owed even when disclosure may cause more harm than the old act itself.

#### SS9 — The Memory

**ID:** `ss09_memory_v1`
**Dimensions:** truth, comfort, identity, intervention

> A close friend draws enormous comfort from a childhood memory. You have conclusive evidence that the remembered event never happened. Correcting them would serve no practical purpose.

- **Option A — Tell the truth:** Your friend loses the false version of the memory.
- **Option B — Let them keep it:** Your friend keeps the comforting memory unchanged.

**Why it belongs:** It removes external stakes and asks whether truth still matters when correction offers no practical benefit.

#### SS10 — The Dream Job

**ID:** `ss10_dream_job_v1`
**Dimensions:** ambition, partnership, sacrifice, future regret

> You are offered your dream job abroad. Your partner is certain they will not move, so taking it would mean going without them. They also refuse to ask you to turn the job down.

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

- respondents submit at most one eligible response per mode;
- recruitment source and question/option order are recorded, but the scoring dataset contains no names or emails;
- obvious automation, duplicates, and failed attention/comprehension checks are excluded by a documented rule fixed before distribution review;
- raw and eligible counts are reported for each mode, and neither convenience sample is described as representative of all people;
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
- A server-side aggregate refresh maintains the threshold-safe player summary rows used by Personal results; result rendering never scans raw answers.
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
| `transactional_result_emails` | boolean | Default true; security emails unaffected |
| `created_at`, `updated_at` | timestamptz | Server maintained |
| `deleted_at` | timestamptz nullable | Soft-delete during deletion workflow |

#### `guest_sessions`

| Field | Type | Rules |
|---|---|---|
| `id` | uuid PK | Random server-created ID |
| `cookie_hash` | text unique | Never store raw guest cookie |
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

Partial unique indexes prevent multiple live email invitations to the same email hash/Circle and enforce no more than three live unclaimed `claimable_link` rows per subject through a transactional server check/advisory lock. Claiming uses a row lock or single conditional update so only one account can win. Provider delivery never mutates `state`; acceptance prepares invited play and sets `started` unless ten reusable answers complete the invitation immediately.

#### `circle_memberships`

`id`, `circle_id`, `user_id`, `source_invitation_id`, `role` (`owner|predictor`; `predictor` is a legacy internal label for the invited friend), `status` (`active|left|removed`), `joined_at`, `left_at`. Unique `(circle_id, user_id)`.

#### `invited_round_presentations`

`id`, `circle_id`, `invitation_id`, `subject_user_id`, `predictor_user_id`, `dilemma_id`, `reused_self_response_id` nullable, `first_rendered_at` nullable, `draft_self_option` nullable, `first_self_option` nullable, `self_selection_change_count` integer default 0, `draft_sequence`, `draft_updated_at` nullable, `locked_at` nullable, `lock_idempotency_key` nullable, `response_ms` nullable, `created_at`. Unique `(invitation_id, predictor_user_id, dilemma_id)`. The row stores only the invited friend’s own-choice workflow. A matching prior answer sets `reused_self_response_id` and completes that presentation without another vote.

#### `base_rate_manifests` and `base_rate_manifest_components`

`base_rate_manifests`: `id`, `scope` (`personal`), `scope_id`, `question_set_id`, `manifest_hash`, `created_at`. A Personal manifest is created before its result. `base_rate_manifest_components` contains one immutable row per manifest/dilemma: `manifest_id`, `dilemma_id`, `source` (`pilot|production|fixture`), `source_version`, `option_a_share`, `majority_option`, `majority_share`, `difficulty_class`. Unique `(manifest_id, dilemma_id)`. The ordered canonical serialization of the component rows produces `manifest_hash`.

#### `result_score_snapshots` and `result_score_components`

`result_score_snapshots`: `id`, `scope` (`personal`), `scope_id`, `question_set_id`, `base_rate_manifest_id`, `shared_eligible_dilemma_ids`, `raw_friend_or_human_correct`, `raw_ai_correct`, `weighted_friend_or_human_score`, `weighted_ai_score`, `winner` (`human|ai|tie|not_applicable`), `calculation_version`, `created_at`. Unique active snapshot per calculation version. Only Personal AI scores are frozen; Pair comparisons read the two immutable self-answer sets directly.

`result_score_components` contains one immutable row per score snapshot/dilemma: `result_score_snapshot_id`, `dilemma_id`, `subject_actual_option`, `friend_or_human_prediction` nullable, `ai_prediction` nullable, raw correctness flags, earned weighted scores, `ai_followed_majority`, `created_at`. Unique `(result_score_snapshot_id, dilemma_id)`.

### 19.5 Operational tables

#### `email_events`

`id`, `user_id` nullable, `invitation_id` nullable, `message_type`, `provider_message_id`, `recipient_email_hash`, `status` (`queued|sending|sent|delivered|retrying|failed|bounced|complained`), `attempt`, `sent_at`, `delivered_at`, `failed_at`, `bounced_at`, `complained_at`, `created_at`. Raw provider payloads are not retained unless redacted and needed for debugging.

#### `invitation_share_actions`

`id`, `invitation_id`, `actor_user_id`, `action` (`native_share_completed|link_copied`), `client_platform` nullable, `created_at`. This append-only operational evidence records only an action Trolley directly observed. It never asserts delivery, receipt, reading, acceptance, or lifecycle advancement.

#### `consent_events`

Append-only: `id`, `user_id`, `scope` (`pair_mutual_visibility|email_preference`), `circle_id` nullable, `invitation_id` nullable, `value`, `policy_version`, `created_at`, `ip_hash` nullable. Do not use raw IP as identity.

#### `account_deletion_jobs`

`id`, `user_id`, `requested_at`, `status`, `completed_at`, `error_code`. Supports auditable completion without retaining deleted content.

#### `aggregate_dilemma_results`

A server-maintained summary table containing question set, dilemma, option counts, eligible count, majority option/share, difficulty class, refreshed time, and suppression state. V1 retains only the `global/all` aggregate row for each exact dilemma version. Clients never query raw response tables to construct the Personal result split.

### 19.6 Required indexes

At minimum:

- `self_responses(user_id, dilemma_id)` and `(dilemma_id, aggregate_eligible, final_option)`.
- `dilemma_presentations(play_run_id, dilemma_id, first_rendered_at)`.
- `invited_round_presentations(invitation_id, predictor_user_id, dilemma_id, first_rendered_at)`.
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
| `startPlay(setSlug)` | direct/invited entry context | Signed guest/auth run bound to exact mode/set; returns a reusable completed prediction profile or a new assigned profile |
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
| `updateInvitedChoiceDraft` | invited presentation ID, provisional self option, draft sequence | Persists the invited player’s resumable draft without creating a vote or exposing either answer set |
| `lockInvitedChoice` | presentation ID, final self option, idempotency key | Atomically locks one canonical invited self answer and duration; completes the invitation only when both exact-ten sets exist |
| `getPairResult` | pair ID | Both self-answer sets and same/different counts for either authorized participant after completion |
| `removeMember` | membership ID | Owner-only removal that ends future application access to that Pair |

### 20.3 Results

- `getPersonalResult(setSlug)` returns only the caller’s/guest owner’s data, deterministic observations, and threshold-safe player aggregates for answered dilemmas in that exact mode/set.
- `getCircles()` returns minimal dashboard models grouped and labeled by mode, not raw membership tables.
- `getResultsHub()` returns mode-specific completion status and authorized destinations only; it does not calculate or return a combined score.
- Personal result computation returns the applicable frozen base-rate manifest and persisted score snapshot. Pair comparison is derived directly from the two immutable self-answer sets. Result responses include the exact question/content version. Personal result access and eligible player comparisons do not depend on any share or invitation record.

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
- An active invited friend can select the Circle shell and their own membership, not all raw membership records.
- Pair participants can access an RLS-safe pair result after Pair completion. It may return both participants’ exact-set self answers required by Section 11.2, but no other Circle member’s rows.
- Invitation raw encrypted email and token hash are service-role only.
- Player aggregates are read only through server-mediated Personal results after the player has answered and the 20-answer threshold is met.
- Application clients cannot update or delete sealed `ai_predictions` or locked self answers.

### 21.2 Security-definer functions

If Postgres security-definer functions calculate Pair or player-comparison results:

- set a fixed safe `search_path`;
- accept caller identity from `auth.uid()`, not a request parameter;
- re-check Pair participation and completion;
- freeze or retrieve the applicable pilot/production base-rate manifest before returning a weighted Pair winner;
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

The sign-in flow for returning users follows the same prefetch-safe principle. Ordinary valid-session refresh is silent and runs before page rendering so any rotated session cookies reach the browser. When a browser presents an existing session that Supabase rejects—or has lost that session while retaining Trolley’s non-identifying returning-player marker or a signed guest shell already linked to an account—the application clears invalid session state, preserves the requested in-app destination, and shows **Let’s get you back in.** Only a current anonymous run receives **Save your game**. Recovery asks only for the account email and a six-digit code, does not create a new account or request another display name, and returns the verified player to the preserved destination. Explicit sign-out clears the marker and local guest credential.

### 22.2 Email types

| Email | Required | Trigger | Opt-out behavior |
|---|---:|---|---|
| Sign-in/verification | Yes | User requests authentication | Security/functional; cannot unsubscribe while using account |
| Invitation | Yes | Owner explicitly sends | Recipient can decline/block future sender |
| One reminder | Optional | Owner explicitly sends after 48h | Suppressed after decline/unsubscribe/complaint |
| Pair result ready | Default on | Invited friend completes | User can disable result emails |
| Support request | Yes | Player explicitly submits the Support form | User-initiated; no subscription or opt-out |
| Marketing/newsletter | No | — | Not collected or sent in V1 |

### 22.3 Deliverability

- Use a verified sending domain with SPF, DKIM, and DMARC.
- Set a monitored reply-to or support address.
- Process bounces and complaints.
- Do not put personally sensitive answers in subject lines or bodies.
- Target 95% of accepted provider sends within 60 seconds under ordinary load.
- Show in-product delivery failure and allow correcting a typo by revoking and replacing the live invitation.

---

## 23. Deterministic factual result engine and optional commentary

Implement all scores, timing summaries, player comparisons, evidence, and factual result observations as versioned code/data rules. The optional post-game commentary is visually and structurally separate, saved by prompt version, and never becomes scoring evidence.

### 23.0 Post-game commentary boundary

- Generate only after an exact-ten run is complete and authorized for the current guest or verified player.
- Use Gemini with a strict JSON schema: `headline`, `opening`, exactly three `{title, commentary}` callouts, and `parting_shot`.
- Write conversationally at roughly a Grade 7 reading level with understated dry wit and little or no exclamation-mark hype.
- Light discussion of who was protected, what looked fair, or where rules mattered is allowed only as a pattern in this round.
- Do not diagnose, assign personality or morality types, rank the player, infer feelings or certainty, or use decision timing.
- Persist one result for each `play_run_id + prompt_version`; refresh reuses it. Apply a coarse hourly request-fingerprint backstop in addition to this per-run uniqueness.
- On provider, schema, timeout, or rate-limit failure, mark commentary unavailable and continue showing the complete deterministic result without an error wall or retry control.

### 23.1 Rule format

```ts
type ObservationRule = {
  id: string;
  version: number;
  scope: "personal";
  requiredDilemmaIds: string[];
  requiredWarmupIds?: string[];
  predicate: StructuredPredicate;
  template: string;
  evidenceLabel: string;
  priority: number;
  safetyTags: string[];
};
```

### 23.2 Selection

- Show at most four observations on the Personal result.
- Prefer an approved within-mode paired observation when its declared source questions and evidence exist. V1 has no cross-mode observation rule.
- Include no more than one timing observation. Timing observations are Personal-only in V1 and use only the player’s own timing-valid self answers.
- Do not repeat the same dimension in multiple observations.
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
| `play_started` | direct/invited, new/returning |
| `warmup_answered` | question ID/version, position, semantic option, response ms |
| `prediction_batch_requested` | checkpoint, model config version |
| `prediction_batch_completed` | checkpoint, latency, success, count |
| `dilemma_viewed` | dilemma ID/version, position, placeholder or approved art-manifest version, option-order variant, actionable timer targets, timer-start success |
| `self_answer_locked` | semantic option, selection-change count, first-selection ms when valid, response ms to final lock, timing available boolean |
| `invited_choice_locked` | dilemma ID, reused-self boolean, self-selection-change count, response ms, timing available boolean |
| `round_reveal_viewed` | direct prediction states, difficulty class, base-rate source/version, `ai_followed_majority` |
| `game_completed` | duration, eligible AI prediction count |
| `other_mode_offered` / `other_mode_started` | completed mode, destination mode, prior completion state |
| `result_tab_viewed` | personal/pair |
| `claim_started` / `claim_completed` | method, success |
| `invite_created` | channel (`email\|claimable_link`), ordinal in Circle |
| `invite_delivery_updated` | queued/sending/sent/delivered/retrying/failed/bounced/complained |
| `invite_share_action_recorded` | claimable-link `native_share_completed\|link_copied`; never interpreted as recipient receipt |
| `invite_claimed` | channel, age of invitation |
| `invite_started` | channel, age of invitation |
| `invite_completed` | completion duration |
| `reminder_sent` | age of invitation |
| `recursive_invite_created` | time since invitee completion |
| `public_card_shared` | global/dilemma card, set version |
| `consent_changed` | scope, enabled |
| `account_deletion_requested` | no extra properties |

### 24.2 Core dashboards

1. **Acquisition and play:** landing → mode selection → warm-up/reuse → Q1 → Q5 → Q10 → Personal result. Report every stage by mode.
2. **Social loop by channel and mode:** complete solo result → invitation created → email delivery or local link-share action → claimed → started → completed → recursive invite. Delivery, share-action, and lifecycle series remain distinct; email and link claim/start/completion are separate series, and mode is never collapsed out of the primary diagnostic.
3. **Content health:** Phase 0 release-gate status, option splits, Coin flip/Split/Lopsided distribution, pairwise answer correlations, direct and invited Personal response times, provisional-selection change rates, drop-off by dilemma, comprehension failures, and later text-only versus image-assisted split shifts, reported independently by mode.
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
- `NFR-003` Direct or invited Personal lock acknowledgement: p95 ≤500 ms excluding network outages and AI checkpoint preparation. Provisional draft acknowledgement may be asynchronous but must not delay local selection feedback.
- `NFR-004` The scenario-header region reserves its responsive aspect ratio and causes no layout shift. Development placeholders require no image download. Approved images are responsive and compressed; the current required image loads eagerly on its dilemma screen, the next required image may be prefetched at low priority, and later images remain lazy-loaded.
- `NFR-005` Initial JavaScript should exclude result visualizations, Circle management, and other code not needed for landing/first interaction.
- `NFR-006` Aggregate queries use summary tables/views and do not scan raw response rows per page view.
- `NFR-007` Personal result player comparisons read the summary table and aggregate refresh never blocks answer writes.

### 25.2 Reliability

- `NFR-010` Submitted locked answers in direct and invited Personal runs survive refresh, duplicate requests, client retry, and ordinary serverless cold starts. Persisted provisional drafts may be resumed but never count as locked evidence.
- `NFR-011` Gameplay remains completable when OpenAI or email delivery is unavailable.
- `NFR-012` A failed email does not create a second membership or duplicate invitation when retried.
- `NFR-013` Provider webhooks and all public mutations are idempotent.
- `NFR-014` Target production availability is 99.9% excluding planned maintenance and third-party outages.
- `NFR-015` Daily encrypted database backups and tested point-in-time recovery are enabled before public launch.

### 25.3 Accessibility

- `NFR-020` Meet WCAG 2.2 AA for all core play, authentication, invitation, and result flows.
- `NFR-021` Full keyboard operation with logical focus order and visible focus states.
- `NFR-022` Choice and AI-prediction states are never communicated by color alone.
- `NFR-023` Development placeholders are hidden from assistive technology because the live title and scenario carry the content. Approved images have authored alt text from the final asset manifest; decorative background treatment is hidden from assistive technology.
- `NFR-024` A screen reader announces question progress, provisional selection, successful lock state, and reveal result without announcing the timer every second or re-reading the whole page.
- `NFR-025` Respect `prefers-reduced-motion`; reveal suspense uses sequencing, not required motion.
- `NFR-026` Minimum 44 × 44 CSS pixel targets, readable type at 200% zoom, and no horizontal scrolling at 320 CSS pixels.
- `NFR-027` The one visible thirty-second countdown for a direct or invited dilemma has a static accessible description and is not announced every second by assistive technology. Its final ten seconds intensify from yellow to red without sound. At zero it enters labeled overtime, continues until successful explicit lock, and never auto-selects, blocks, penalizes, or affects the result. Reduced-motion preferences remove pulsing while preserving color, text, and state.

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
- `NFR-041` **Post-pilot:** provide any data export or deletion paths required by the approved public-launch privacy policy and operating jurisdictions.
- `NFR-042` Document subprocessors and data regions before launch.
- `NFR-043` Do not collect date of birth or an age attestation for gameplay eligibility.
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

Terminal states never return to active. A replacement creates a new invitation. `completed` is set only after both participants have canonical self answers for all ten exact-version dilemmas.

For both channels, acceptance sets `claimed` only after verified identity and channel-specific eligibility checks. For a claimable link, that transition is one atomic conditional write that sets `accepted_user_id` and `claimed_at`; only one competing account can succeed. Preparing the invited exact set advances `claimed -> started`; when all ten matching self answers already exist, the same accepted flow may advance directly to `completed`. Email delivery states and claimable-link share actions run alongside this state machine and never advance it. Email expiry is 30 days; claimable-link expiry is 7 days.

### 26.3 Membership

```text
accepted/active -> left
accepted/active -> removed
```

Rejoining after leaving/removal requires a fresh invitation. Existing self answers remain the player’s canonical answers, but Pair access is not silently restored without a new accepted invitation.

### 26.4 User-facing recovery cases

| Case | Required behavior |
|---|---|
| Refresh during question | Reload the same question, provisional draft, canonical timer start, and any locked sub-state; no draft becomes a vote and no answer is duplicated |
| Network loss before submit acknowledgement | Retry idempotently; if the server locked it, reconcile to the next invited choice or completed Pair |
| AI unavailable | Continue, mark prediction unavailable, exclude from score |
| Email provider unavailable | Preserve invitation lifecycle as `created`, record delivery as failed/retrying in `email_events`, retry safely, and show owner status without implying receipt |
| Expired invite | Explain expiry and offer “Ask [name] for a new invitation” without exposing contact data |
| Wrong authenticated email | Reveal no answers; let user sign out/use invited address |
| Claimable link already claimed | Reveal no participant identity; show that the link was already used and offer public play |
| Two accounts claim simultaneously | One transaction succeeds; the loser receives the already-claimed state with no membership |
| Subject deletes account mid-invite | Revoke invite and show “This challenge is no longer available” |
| Owner removes member during invited play | Block further invited play and Pair access; preserve the member’s own self answers |
| Duplicate browser tabs | First valid direct or invited lock wins; the second tab discards stale draft state and reconciles to the committed server result |
| Expired or rejected verified session | Refresh silently before page rendering when possible. If the existing session is rejected, clear its invalid cookies, preserve the requested in-app destination, show **Let’s get you back in**, request only the account email and six-digit code, then return the verified player to that destination without implying their saved data was lost |
| Aggregate below threshold | Show suppression message, not zero percent |

---

## 27. Content and operational administration

V1 needs no browser-based admin console. Provide authenticated scripts or protected server commands for:

- seeding/versioning warm-ups, dilemmas, image assets, and observation rules;
- importing, validating, hashing, and approving each mode's pilot data/base rates;
- moving a question set from `draft` to `pilot` to `published` after validation, and to `retired` only after the active-play/invitation gate in Section 15.3 passes;
- refreshing/rebuilding aggregate summary data;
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
- visible timer start on first stable render, continuation through provisional changes, stop-on-explicit-lock behavior, persisted refresh/duplicate-tab behavior, and nullable timing failure;
- prediction schema validation and reason-code allowlist;
- prediction eligibility based on `sealed_at < first_rendered_at`;
- personal AI scoring, pilot/production base-rate selection, difficulty classes, surprise weights, eligibility rules, and frozen Personal results;
- always-majority simulation `<0.35` gate;
- `ai_followed_majority` and against-majority factual copy rules;
- independent self-answer Pair comparison isolation across multiple invitations;
- personal deterministic observation rules and supporting evidence;
- global player-comparison minimum thresholds;
- email and claimable-link transition rules, 30/7-day expiry, three-live cap, atomic first claim, and email-only reminder eligibility;
- separation of canonical invitation lifecycle from email delivery and claimable-link share-action evidence, including truthful user-facing labels;
- complete solo result/player-comparison access before sharing and clear comparison invitation behavior;
- one-per-run post-game commentary input minimization, structured-output validation, persistence/idempotency, rate limit, and non-blocking provider failure;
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
- invited own-choice play with no mutual answers revealed before completion;
- exact scenario and both short/full labels rendered in direct and invited play, with short-only copy restricted to post-choice compact surfaces;
- direct and invited thirty-second decision countdowns with persisted starts and hidden-time pauses, overtime until explicit lock, stored active durations, and refresh recovery;
- invited Personal warm-up/AI/result flow, unrestricted provisional revision, exact-set answer reuse, and immediate comparison for an already-completed player;
- email delivery, claimed, started, and completed status labels that never overstate observed evidence; copied-link and native-share evidence remains operational rather than user-facing progress;
- already-completed player accepting a new subject invitation;
- one user owning a Circle while belonging to two others;
- invitation-dashboard empty, pending, completed, and multiple-comparison states without a hard-coded denominator;
- reminder rules, deduplicated Pair-result-ready email, and provider webhook retries;
- player-comparison suppression below threshold and exact mode/version isolation;
- model timeout/failure with uninterrupted play;
- account deletion effects on inviter, invited friend, pairs, circles, and aggregates.

### 28.3 Authorization tests

For every sensitive table/function, test at least:

1. owner allowed;
2. direct pair participant allowed mutual self answers only after Pair completion;
3. another member of same Circle denied raw named data;
4. member of a different Circle denied;
5. unrelated authenticated user denied;
6. anonymous user denied;
7. revoked/left/removed member denied;
8. service operation allowed only through protected server path.

Attempt enumeration with random UUIDs and leaked/expired tokens. Automated tests must prove no email address, raw invite target, self answer, or personal AI prediction crosses an unauthorized boundary.

### 28.4 End-to-end tests

Automate the critical journeys on desktop Chrome and mobile Safari-equivalent viewports:

- complete direct play, see the Personal result with eligible player comparisons, claim, and send invite;
- select and complete each mode, see its separate Personal result, and use the unplayed/completed other-mode CTA correctly;
- complete all twenty exact launch dilemmas with the development placeholder contract and two-level choice cards;
- send and accept an email invitation, complete ten own-choice dilemmas with one timer and lock each, and open the Pair result;
- create a claimable link, claim it as the first verified account, keep both answer sets private until completion, and reject a second claimant;
- inviter and friend see the same ten-row answer comparison and ten-part same/different map;
- inviter receives one deduplicated Pair-result-ready email;
- invitee immediately opens native share or copy fallback for their own Circle;
- returning completed player joins a second Circle without duplicate self votes;
- remove a completed invitation member without affecting another Pair;
- use keyboard only and reduced motion;
- recover from refresh and duplicate tabs.
- verify each visible decision timer begins when all required controls become usable, continues through provisional changes, stops only on explicit lock, survives refresh, and persists the matching duration without affecting scoring;
- verify the discontinued public aggregate-board routes return 404 and no result navigation links to them.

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

- [ ] A new visitor can finish without email, invitation, or share action and see the complete Personal AI contest, decision trail, factual observations, and eligible player comparisons.
- [ ] Direct entry offers High Stakes and Social Stakes with equal weight; both complete correctly, and post-completion navigation offers or opens the other mode as specified.
- [ ] A verified completer can send an address-bound email invitation or generate one of at most three live, single-use, seven-day claimable links.
- [ ] The Personal result clearly invites one friend to make the same choices and compare after completion.
- [ ] Invitation progress distinguishes delivery/share actions from `claimed`, `started`, and `completed`; link copy or share-sheet completion never claims receipt, acceptance, or an unlocked reward.
- [ ] The recipient can authenticate safely and sees no inviter answers before completing all ten choices.
- [ ] Every invitation discloses and inherits the inviter's mode; it cannot switch modes in place, and a second-mode relationship requires a separate invitation.
- [ ] Email acceptance is address-bound; claimable-link acceptance atomically binds the first eligible verified account without owner approval.
- [ ] The recipient completes or reuses the full Personal warm-up, sealed-AI, and exact-version dilemma flow for their own choices before Pair; prior exact-set answers are reused without replay or duplicate votes.
- [ ] Every initial direct and invited choice card shows its action-first short label plus its balanced factual consequence line; compact post-choice surfaces use the short label only and retain access to the complete evidence.
- [ ] Every dilemma uses the stable responsive placeholder contract during local development; before public release, each uses one approved setup-only header image that remains unchanged under option-order randomization and does not preview, split, map, or advocate for either choice.
- [ ] Every newly actionable direct or invited dilemma displays one thirty-second countdown that intensifies during the final ten seconds, enters overtime at zero, continues through provisional changes, stops only on explicit lock, pauses while hidden, persists with draft state through refresh/duplicate tabs, stores the correct active duration, and never selects, affects scoring, or blocks completion.
- [ ] Pair participants explicitly consent to and receive identical mutual self-answer and same/different results; unrelated users cannot access them.
- [ ] Pair surfaces contain no Friend-versus-AI score, prediction confidence, weighted winner, or relational interpretation.
- [ ] Reused self answers do not create duplicate player votes.
- [ ] Your Friends shows only real invitation activity and independent Pair-result links; no group score, hard-coded denominator, threshold, or Circle Insights route exists.
- [ ] Friends invited by the same owner cannot see one another’s identities, answers, or results.
- [ ] AI predictions for every eligible round are proven sealed before render.
- [ ] Model failure does not block the game or falsify the score.
- [ ] Each mode independently has 100+ eligible pilot responses, at least six 40/60–60/40 dilemmas, no dilemma beyond 75/25, a passing always-majority simulation, reviewed pairwise correlations/redundancy debrief, and its own versioned pilot base rates.
- [ ] The finalized High Stakes and Social Stakes sets contain the exact twenty dilemmas and ordered two-level labels in Section 17, and all twenty pass content review. Final setup-only images pass the later visual gate before public release.
- [ ] One completed warm-up profile is reused across both modes for the same bank version; other-mode dilemma answers never enter AI prediction or result calculations, and all result scopes remain mode-separated.
- [ ] All factual scores, timing, player comparisons, and evidence come only from approved deterministic rules; any post-game commentary stays clearly separate, structured, saved once, input-minimized, and non-blocking.
- [ ] Player comparisons respect the 20-answer threshold and exact mode/version scope.
- [ ] One-reminder and invitation rate limits work under concurrency.
- [ ] Privacy, terms, and abuse paths exist; public-launch data-rights controls remain gated on qualified privacy/legal review.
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
- Build direct mode-card entry, signed guest sessions, once-per-bank warm-ups, direct dilemma play with two-level choice cards, persisted provisional drafts, explicit same-screen commitment, visible timing through lock, autosave, and resume.

**Exit:** A guest can select and complete either exact mode reliably with AI disabled, and the second mode reuses the shared warm-up profile.

### Phase 2 — AI and personal result

- Add two checkpoint prediction calls, strict schema, sealing, hashes, failure path, and cost telemetry.
- Implement raw and surprise-weighted scoring, pilot/production base-rate transition, deterministic factual result rules, player aggregate thresholds, and the optional saved post-game commentary boundary.
- Build the complete no-share Personal payoff with per-dilemma player comparisons, friend-comparison invitation, and guest claim flow.

**Exit:** Predictions are demonstrably pre-choice, failures are safe, and result claims are factual.

### Phase 3 — Identity and social loop

- Configure passwordless auth and prefetch-safe confirmation.
- Build Circle creation, email invitations, single-use claimable links, native sharing, honest delivery/share/claim/start states, invited own-choice play, private-until-complete answers, and mutual Pair result.
- Add returning-player exact-answer reuse and recursive invitation.

**Exit:** One complete direct → invite → recipient → pair result → recursive invite journey passes E2E.

### Phase 4 — Invitation management and hardening

- Build invitation statuses, one reminder, revoke/remove, empty/activity states, and completed Pair-result links in Your Friends.
- Add the deduplicated Pair-result-ready email.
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
| Dilemmas are too lopsided | Choices feel obvious and comparisons are dull | Phase 0 split gates and always-majority simulation | Pilot distribution and weighted baseline |
| Invitation feels like acquisition spam | Low acceptance, complaints | Named one-person challenge, real dual benefit, email or user-shared single-use link, one email reminder | Channel-specific accept/completion/complaint rates |
| Claimable link is forwarded | Unintended person enters Circle | Explicit warning, first verified claim, three-link cap, 7-day expiry, revocation/removal; no owner approval | Removal/report rate by channel |
| AI feels fake or post-hoc | Trust collapses | Two pre-render checkpoints, immutable rows/hashes, explicit unavailable state | Eligible sealing rate and support reports |
| AI is too accurate or too weak | Contest loses suspense | Pilot prompt/model; report honest result; improve only between versions | Accuracy/calibration |
| Invited flow feels heavy | Invitee abandonment | Only the friend’s own unanswered choices; one timer/lock; exact-answer reuse | Invited completion vs direct |
| Visual biases choice | Corrupt data | Neutral placeholders during development; one reviewed setup-only image per dilemma before release, no option mapping, visual pilot analysis, versioning | Text-only versus image-assisted split shift and interpretation checks |
| Modes leak into one another | Misleading AI/results and broken invitation trust | Mode-bound sets/invitations/Circles; shared warm-ups only; same-mode decision inputs; separate manifests, aggregates, and result scopes | Cross-mode isolation tests |
| Circle exposes relationships | Privacy harm | Owner-only invitation management and independent Pair results; invited friends cannot see one another | Access tests, complaints |
| Player comparison overstates sample | Misleading result | Exact sample sizes and plain “players” language | Content QA |
| Link scanner consumes auth | Broken acceptance | Interstitial/OTP-safe flow | Auth-link failure rate |
| Viral users create multiple votes | Corrupt aggregates | Canonical answer uniqueness and reuse | Duplicate resolution counts |
| Provider cost spikes | Operational risk | Two prediction calls plus at most one saved commentary call per fresh completed run, prompt-version uniqueness, coarse hourly backstop, model env config, alerts | Cost/completer |

---

## 31. Retention posture and decisions deferred beyond V1

### 31.1 Honest V1 retention posture

V1 has two question sets. A player can finish one mode in a sitting, optionally play the other, invite people from either mode-specific Circle, return when a new Pair result arrives, and then exhaust the experience. There is no daily habit, content feed, streak, or artificial retention loop. This is an intentional validation trade rather than an omission.

The one justified return mechanism is a new social result: when an invited friend completes, the inviter receives one opt-out-able Pair-result-ready email. Do not send empty “come back” messages when no new person or result exists.

### 31.2 Deliberately deferred features

The following ideas remain promising but are not build requirements:

- Scheduled global events and a native watch/broadcast surface.
- Hosts, creator cohorts, or community-branded Circles.
- Public global prediction seasons.
- Explicit mutual groups or “Trolley Cars” where all members see one another.
- Synchronous pair play.
- User-created question packs.
- Adaptive dilemma routing.
- Personalized or AI-generated rich result cards.
- Relationship-specific question packs.
- Broader optional demographic analysis.
- A trained statistical predictor blended with or replacing the LLM.
- Research protocols, preregistration, or academic publication.

Deferred features must not distort the V1 schema or UI unless a current requirement needs the field. In particular, do not build generic group infrastructure to anticipate Trolley Cars.

---

## 32. Final V1 product decisions

These decisions resolve the major questions left open during concept exploration:

1. **Format:** asynchronous, not live.
2. **Length:** six shared warm-ups when first needed and ten dilemmas per selected mode; approximately 6–9 minutes for a first mode and slightly less for the second because warm-ups are reused.
3. **Entry:** direct players play as guests before email. Email invitees verify the bound address; a single-use claimable link binds the first eligible verified account without owner approval.
4. **Identity:** passwordless email, user-chosen display name, accounts implied through saving/inviting/returning.
5. **Warm-ups:** each player receives the same six low-stakes everyday-behavior clues once per bank version. The completed profile is shared across modes; dilemma answers are not. The questions may not restate or closely mirror the launch dilemmas and are not psychological indicators.
6. **AI:** personal binary forecaster with two batched checkpoints, currently configured to Gemini 3.1 Flash-Lite with semantic prompt v2, plus one optional structured Gemini recap after completion. Checkpoint B receives the same warm-ups plus full semantic evidence for choices 1–5 from this mode. Confidence is visible for predictions; commentary may discuss only the apparent moral shape of this round and never supplies a type, grade, diagnosis, or score.
7. **Personal AI integrity:** personal AI accuracy remains factual and frozen by version. Each game’s 100+ person pilot supplies its own cold-start base rates; production rates take over at 100 answers for that exact dilemma version.
8. **AI honesty language:** **“The AI played the odds”** when it followed the base-rate majority; **“The AI went against the crowd—and got you right”** only when that factual condition is true. Never claim the AI “read” a person.
9. **Images:** local builds use deliberate responsive placeholders for all twenty dilemmas. Before public release, each dilemma receives one pre-generated, shared, reviewed setup-only image depicting the unresolved situation; there is no runtime image generation.
10. **Social unit:** one subject-centered Personal Circle per user per mode/question-set version; non-transitive membership; no auto-merge or cross-mode membership inheritance.
11. **Privacy:** completed direct pairs explicitly and symmetrically see each other’s ten self answers; other invited friends see none of that Pair’s data.
12. **Unlocks:** each completed invitation unlocks only its own private Pair result; there are no group thresholds or Circle Insights.
13. **Sharing:** email and seven-day single-use claimable links are first-class; up to three live claimable links per subject, no owner approval, referral points, extra votes, contact import, or more than one email reminder. Delivery, local share actions, claims, starts, and completions remain distinct and are described only from evidence Trolley actually has.
14. **Player comparisons:** threshold-safe exact-set vote splits appear only inside the completed Personal result; there is no public aggregate board.
15. **Results:** factual Personal results, one optional saved conversational commentary, and a literal same/different Pair comparison; no types, moral grades, relationship ratings, compatibility claims, or Pair interpretation engine.
16. **Retention:** two sets create one natural second-play opportunity but still limited retention. Only a genuine new Pair result triggers a return email.
17. **Audience:** fictional, non-graphic dilemmas; no public chat or cash prizes.
18. **Technology:** Next.js/TypeScript, Supabase, Vercel, OpenAI, transactional email provider.
19. **Modes:** direct players choose equally between High Stakes and Social Stakes. Invitations inherit one mode; post-completion prominently offers the other. All mode results remain separate.
20. **Launch content:** High Stakes is The Stranger Who Caused It, The Doctor, Your Friend or Five Strangers, The Last Ventilator, The Volunteer Changes His Mind, Ten Years From Now, The Lifeboat, Ninety Percent Sure, The AI Diagnosis, and The Perfect Copy. Social Stakes is The Wallet, The Password, The Promotion, The Scholarship, The House, The Layoff, The $100,000, The Wedding, The Memory, and The Dream Job. Both use the exact order and two-level labels in Section 17 and require independent pilots before public release.
21. **Commitment:** choice-card taps are freely revisable provisional selections. One explicit same-screen lock stops active timing and commits the answer; the thirty-second decision countdown enters overtime at zero and never creates a five-second change window or separate change control.
22. **Invited play:** the invited player receives the complete Personal warm-up, sealed-AI, dilemma, reveal, and result experience for their own choices. Matching current-bank profiles and exact-version answers are reused; if the exact set is already complete, acceptance opens the Pair comparison immediately.
23. **Solo and social payoff:** the Personal AI contest and eligible player comparisons are complete without sharing. The final AI score creates the invitation challenge; the relational payoff unlocks only when a claimed friend completes.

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

Trolley V1 is done when independent 100+ eligible-response pilots prove both approved ten-question games are clear, socially compelling, sufficiently varied, and sufficiently split; a visitor can start either game directly, complete one shared warm-up profile per current bank version, make that game’s ten memorable choices from approved setup-only images and two-level choice cards, freely revise each provisional selection until an explicit timed lock, receive honest pre-choice AI predictions with visible confidence, and reach a complete factual Personal payoff with threshold-safe player comparisons without sharing or email. The player can invite one specific friend by email or single-use private link. Invitation delivery/share evidence is reported honestly and never substituted for claim, start, or completion. The invited friend receives the same Personal warm-up, sealed-AI, reveal, and result experience for their own choices, sees no inviter answers before finishing, reuses any matching current-bank profile and exact-version answers without duplicate votes, and then unlocks a mutually visible ten-row Pair comparison with a same/different map and no friend-prediction contest. Either participant can then create their own game-bound invitation or return to Your Friends or Your Results. Your Friends manages each invitation independently and never combines friends into a group result. All launch content, final visuals, game isolation, Personal scoring snapshots, invitation races, access boundaries, failure paths, metrics, and deletion controls pass the release-blocking checks in this document.

The product should leave both people with a clear, visual comparison they can talk about:

> **“Your choices, side by side.”**
