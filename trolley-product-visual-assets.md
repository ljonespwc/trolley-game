# Trolley V1 Product Visual Assets

**Status:** Revised visual-production direction  
**Version:** 1.1  
**Date:** August 7, 2026  
**Scope:** The playable product and its functional social loop. Marketing landing-page artwork, advertising, launch campaigns, trailers, press materials, and other campaign assets are intentionally excluded.

---

## 1. Visual-production principle

Trolley should be treated as a visual production system, not a folder containing ten unrelated illustrations.

The ten scenario headers are the centrepiece, but the full experience also depends on a coherent product identity, interface components, motion, result visualizations, functional sharing assets, and system states. Visual distinction should be concentrated in the scenario artwork and a small number of signature moments. Routine interface needs should come from a consistent coded design system rather than dozens of decorative images.

## 2. Required visual asset families

| Asset family | What is required | Recommended implementation |
|---|---|---|
| Scenario artwork | Ten setup-only 16:9 master illustrations | Model-generated offline as a bespoke, versioned, manually approved family |
| Product identity | Wordmark, compact Trolley or lever mark, favicon, and loading mark | Model-generated exploration followed by one approved reusable master family |
| Interface system | Palette, typography, surfaces, borders, choice cards, timers, and progress | Coded design tokens and components |
| Signature icons | AI prediction, sealed answer, human, friend, Circle, lever, and Humanity | One polished existing family or one cohesive model-generated family; production assets should use approved high-resolution image formats rather than a generic SVG line-icon treatment |
| Utility icons | Email, link, share, lock, warning, settings, and arrows | One polished, cohesive icon family selected for finish and legibility |
| Reveal motion | Choice lock, AI prediction unsealing, answer reveal, score update, and Circle unlock | Framer Motion for choreographed sequences; CSS for small state changes and ambient effects |
| Result visualizations | Personal trail, Friend-versus-AI, Circle consensus, and Humanity comparison | Responsive coded visualization components |
| Product-sharing assets | Invitation preview, Pair-ready card, and Humanity result template | Branded coded templates with bespoke generated elements where they materially improve the experience |
| System states | AI unavailable, insufficient data, empty Circle, expired invitation, error, and completion | Primarily icon-plus-copy treatments |

Bespoke visual production is a practical strength of this project. It should be used wherever a generated asset creates a memorable product moment: scenario art, identity, signature iconography, sharing treatments, or selected system states. Reuse remains important for coherence, but artificial scarcity is not a production goal. Routine controls and information-heavy surfaces should still use the product’s shared tokens and components.

## 3. Scenario artwork package

Each dilemma requires one conceptual master image. The image establishes the unresolved setup as a single compelling moment. It remains meaningful regardless of how the two choice cards are ordered.

For each of the ten scenarios, produce:

- One 2400 × 1350 source master.
- Responsive AVIF and WebP delivery sizes.
- Approved crop coordinates for 16:9, 4:3, and 1:1 uses.
- A lightweight blurred placeholder for loading.
- Authored alt text.
- The source prompt and generation notes.
- Generation model, version, and date.
- Review status and reviewer.
- Asset hash.

This produces multiple delivery files but only ten unique pieces of scenario art.

### Setup-only requirements

Every scenario image must:

- Show one unified moment immediately before the player decides.
- Concentrate the composition on the shared setup and the unresolved tension.
- Give all consequential people, objects, and areas balanced visual attention, detail, lighting, scale, and emotional weight.
- Remain identical and semantically neutral when the two choice cards are reordered.
- Use natural visible faces, believable expressions, and scenario-appropriate human detail.
- Treat race, gender, age, disability, clothing, and expression as natural casting and world-building choices rather than moral signals.
- Let environmental writing, numbers, signs, symbols, artwork, labels, or interface details appear naturally when they make the world more credible. Specific wording is requested only when that wording serves the scenario.
- Use trolley, track, theatre, stage, or San Francisco imagery when those elements belong to the authored scenario or the selected product framing.

## 4. Signature motion moments

Five moments should receive distinctive motion treatment.

### 4.1 The question arrives

The scenario header settles into view, the decision panel becomes actionable, and the thinking timer begins. The motion should create focus without manufacturing urgency.

### 4.2 The choice locks

The selected card gains physical weight and a clear locked state while the unselected card recedes neutrally. The five-second change window remains obvious and calm.

### 4.3 The sealed prediction opens

The AI prediction is revealed as something genuinely committed before the player chose. This is one of the product’s most important trust moments.

### 4.4 Friend versus AI updates

The head-to-head result updates with a concise theatrical beat. It should feel satisfying without resembling gambling, a slot machine, or a moral score.

### 4.5 A Circle deepens

The third and fifth completed predictors visibly expand the human model and unlock the corresponding Circle result. The animation should communicate accumulated understanding rather than points or status.

Framer Motion is the preferred tool for these choreographed sequences because the reveal states need coordinated layout, timing, sequencing, and interruption behavior. CSS should handle smaller hover, press, glow, focus, and ambient effects that do not require a staged timeline.

All signature motion must respect reduced-motion preferences and must never delay the user’s ability to continue.

## 5. Result visualization system

Scenario art creates emotion; result visualization creates the payoff. Trolley needs reusable components for:

- The ten-question Personal decision trail.
- `You / Friend / AI` answer comparison.
- Friend and AI both knew.
- Friend only knew.
- AI only knew.
- Neither knew.
- Raw prediction count versus surprise-weighted result.
- **The AI played the odds** and **The AI went against the crowd** states.
- Circle consensus at three and five completed predictors.
- Humanity percentages with visible sample size.
- Fastest and slowest factual decision-time notes.
- Locked, unavailable, tied, and below-threshold states.

These should be responsive components rather than exported images. Typography, geometry, colour, and motion should connect them to the scenario world without sacrificing clarity.

## 6. Product identity and icon system

The in-product identity should begin with model-generated exploration in the approved design language. The chosen direction is then treated as a controlled asset family rather than a loose collection of generations.

The kit should include:

- Horizontal Trolley wordmark.
- Compact Trolley or lever emblem.
- Browser favicon and application icon.
- Loading or sealed-prediction mark.
- Defined light-background and dark-background uses.
- Minimum-size and clear-space rules.

Signature icons should be visually rich enough to belong to Trolley rather than resembling generic software controls. They may come from a polished existing family or be generated as a cohesive bespoke set:

- Trolley or lever.
- Sealed AI prediction.
- Human prediction.
- Pair.
- Circle.
- Humanity.

Routine controls such as email, link, share, settings, warning, back, and close should use one proven, polished family selected for coherence with the identity. The choice should be judged by finish, clarity at small sizes, and fit with the product—not by SVG availability.

## 7. Functional social-loop assets

Although campaign marketing is excluded, several shareable assets are functional parts of the product:

- Private invitation link preview.
- Pair-result-ready notification graphic.
- Public Humanity Board share template.
- Public per-dilemma Humanity result template.
- Transactional email header and footer treatment.

These templates must follow the PRD’s privacy restrictions. They must not reveal another player’s answer, identity, Circle membership, or the direction of a live published dilemma result where the PRD prohibits it.

## 8. System and failure states

The product needs considered visual treatments for:

- AI prediction unavailable.
- Not enough Humanity answers yet.
- Empty Circle.
- Invitation pending.
- Invitation claimed.
- Invitation expired or revoked.
- Network interruption and recovery.
- Account or data deletion confirmation.
- Completed game with no invitation sent.

Most should use existing surfaces, typography, and icons. Unique illustrations are unnecessary unless testing shows a high-value emotional moment feels unfinished without one.

## 9. Design-language system

Trolley uses one product language with a clear division of responsibility between the two approved references. They are not competing illustration styles.

### 9.1 Cable Car Arcade owns the world

Cable Car Arcade is the primary visual language for:

- All ten large scenario images.
- Product key art and major identity exploration.
- Saturated colour and warm cream balance.
- Kinetic composition and strong focal depth.
- Retro-gaming and late-20th-century arcade energy.
- Brass, painted metal, glass, practical lights, switches, levers, and tactile mechanisms.
- Miniature-like physical construction with cinematic polish.
- The immediate feeling that Trolley is a game people want to enter.

The scenarios determine the subject matter. Cable Car Arcade determines how that world feels: crafted, physical, colourful, dramatic, nostalgic, and alive. A scenario receives the people, location, objects, and symbolism its own setup calls for.

### 9.2 Big Choice Show owns the moment

Big Choice Show is the interaction and choreography layer for:

- The arrival of a dilemma.
- Choice locking and the five-second change window.
- The sealed AI prediction reveal.
- Friend-versus-AI score updates.
- Pair-result and Circle-unlock moments.
- Focus lighting, suspenseful sequencing, physical transitions, and celebratory resolution.
- Selected frames, panels, score treatments, and spatial staging around coded product UI.

Big Choice Show supplies theatrical timing and social spectacle. It does not create a second family of scenario illustrations or turn each setting into a literal stage.

### 9.3 Boundary rule

**Cable Car Arcade answers: “What world am I looking at?”**  
**Big Choice Show answers: “How does this decision arrive, lock, and reveal?”**

The scenario art remains the Cable Car Arcade world. The interface and motion borrow Big Choice Show’s suspense, staging, and payoff. Shared materials, colour, lighting, and physicality make the two layers feel like one product.

## 10. Scenario prompt architecture

Each scenario prompt uses the same affirmative structure. Every sentence tells the model what to create: the subject, world, composition, people, materials, light, mood, and finish. Production prompts consist entirely of affirmative instructions about the intended image.

The prompt should be specific enough to establish a recognizable product family and open enough to let the model produce strong visual ideas. References are translated into desired visual qualities rather than treated as objects to reproduce.

### 10.1 Unresolved-moment block

State the single physical moment immediately before the decision. Describe the central tension in concrete visual terms and identify what the viewer should understand at first glance.

### 10.2 Cable Car Arcade language block

Define the shared product world: tactile miniature construction, cinematic polish, saturated colour, warm cream balance, painted metal, brass and glass details, practical illumination, nostalgic arcade energy, dimensional depth, and crafted physical realism.

This block remains stable across the full scenario family. It may be tuned after the Golden Three test, then frozen for the remaining seven.

### 10.3 Scenario-world block

Describe the scenario-specific setting, people, props, relationships, technology, weather, time of day, and meaningful environmental detail. Include a literal trolley or San Francisco setting when it belongs to that scenario; give every other scenario its own credible world.

### 10.4 Composition and camera block

Define one unified 16:9 composition, camera height, lens character, foreground/midground/background relationships, focal hierarchy, crop-safe subject placement, and sufficient visual breathing room for responsive presentation.

Describe neutrality affirmatively through balanced lighting, equivalent detail, natural posture, even visual weight, and a shared unresolved moment.

### 10.5 Character and emotion block

Describe visible faces, believable anatomy, readable expressions, age and wardrobe appropriate to the setting, natural relationships, and restrained emotional tension. People should feel specific and alive rather than symbolic placeholders.

### 10.6 Environmental detail and lettering block

Allow the world to contain the writing, numbers, artwork, signage, device displays, symbols, and labels that would naturally be present. Request exact wording only when the wording performs a deliberate narrative or product function.

### 10.7 Lighting, material, and finish block

Specify the practical light sources, colour relationships, surface materials, texture, miniature craftsmanship, atmospheric depth, and final image finish. Describe the desired intensity and drama while preserving the shared decision tension.

### 10.8 Technical output and record block

Specify the 16:9 master composition, 2400 × 1350 target, crop-safe framing, production-ready detail, and the metadata to retain: prompt, model, version, date, scenario version, review round, reviewer, and asset hash.

### 10.9 Prompt-writing rules

- Use affirmative, concrete visual language.
- Include only details that contribute to the intended image.
- Lead with the unresolved moment and focal subject.
- Describe composition and neutrality as visible positive qualities.
- Keep the locked style block consistent while varying the scenario world.
- Let incidental environmental text emerge naturally.
- Request exact text only when it serves a defined purpose.
- Use references to extract materials, colour, lighting, energy, and finish.
- Preserve enough creative space for the model to offer surprising compositions.

## 11. Golden Three production test

The Golden Three establishes the single scenario-art language before the remaining seven images are produced. Every candidate uses the Cable Car Arcade world defined in Section 9, with Big Choice Show reserved for the surrounding question-screen choreography.

Start with three representative scenarios:

1. **The Lever** — tests literal machinery, quantity, danger, and the game’s Trolley heritage.
2. **The Old Secret** — tests natural people, relationships, faces, and an ordinary human environment.
3. **The Privacy Switch** — tests abstract AI subject matter without collapsing into generic cyberpunk imagery.

### 11.1 Round A — Composition exploration

Generate three materially different compositions for each scenario, for nine candidates total. Keep the locked Cable Car Arcade language consistent while exploring camera position, focal arrangement, character staging, environment, and symbolic detail.

### 11.2 Round B — Direction refinement

Choose the strongest composition for each scenario and generate two purposeful refinements of each, for six refinement candidates. Refine the elements that matter: scene comprehension, faces, neutrality, dramatic focus, miniature physicality, palette consistency, and crop resilience.

### 11.3 Round C — Product-screen proof

Place the strongest version of each scenario into the actual question-screen design with the exact title, scenario, visible timer, progress, and two-level choice cards. Apply Big Choice Show only through interface staging and motion.

Review all three at desktop and mobile widths for:

- Immediate comprehension of the unresolved setup.
- Emotional consequence and curiosity.
- Balanced visual weight.
- Natural faces and human specificity.
- Cable Car Arcade family resemblance.
- Clear separation between scenario art and choice-card semantics.
- Responsive crop quality and reading order.
- Loading performance and layout stability.
- Compatibility with question-arrival, choice-lock, and reveal choreography.

The Golden Three passes when the three scenes feel unmistakably related, each scenario retains its own world, and the full screen feels like one finished game rather than an illustration placed above a form. Approval freezes the shared scenario prompt language for the remaining seven images.

## 12. Recommended visual-production order

1. Define product tokens and core interface surfaces.
2. Lock the Cable Car Arcade world and Big Choice Show interaction boundary.
3. Write the affirmative reusable prompt architecture.
4. Produce Golden Three Round A: nine composition candidates.
5. Review and produce Golden Three Round B: six purposeful refinements.
6. Build and review the real responsive question screens using the three strongest images.
7. Prototype the question-arrival, choice-lock, and sealed-prediction motion in Framer Motion.
8. Lock the scenario language, prompt system, interface hierarchy, and motion grammar.
9. Produce the remaining seven scenario images.
10. Generate and approve the product identity and signature icon family.
11. Build the result visualization system.
12. Complete the remaining signature motion moments.
13. Produce functional sharing templates and system-state treatments.
14. Complete visual, accessibility, crop, performance, and neutrality QA.
