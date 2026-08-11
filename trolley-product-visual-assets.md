# Trolley V1 Product Visual Assets

**Status:** Current local-build visual boundary; final illustration direction deferred
**Version:** 1.5
**Date:** August 11, 2026
**PRD authority:** [Trolley V1 PRD, Version 1.21](trolley-v1-prd.md)
**Scope:** The playable product and its functional social loop. Marketing artwork and campaign assets are excluded.

---

## 1. Decision for the next build

The complete local Trolley V1 should be built before a final scenario-illustration style is selected.

The implementation agent must:

- Build both complete modes—High Stakes and Social Stakes—with all twenty exact scenarios.
- Use one polished coded 16:9 placeholder component in the large scenario-header region.
- Use the same placeholder system for every dilemma rather than assigning provisional illustrations selectively.
- Preserve the final asset interface so approved art can later replace placeholders without rewriting the question screen or gameplay state.
- Treat the three existing files under `public/assets/scenarios/` as reference/archive material only.
- Leave scenario illustration generation, selection, cropping, alt text, and final visual-semantic approval out of the authorized local build.

This is a deliberate production boundary, not permission to make the product visually careless. The screen hierarchy, typography, surfaces, timing, motion, states, and results should still feel finished and enjoyable.

## 2. Placeholder contract

Every dilemma screen reserves one responsive header region before the scenario and choice panel.

### Required behavior

- Native aspect ratio: 16:9.
- Stable dimensions at desktop, tablet, and 320 CSS-pixel mobile widths.
- The space is reserved before interaction becomes actionable, preventing layout shift.
- One shared component renders all twenty placeholders from content metadata.
- It may display the mode name, question number, scenario title, and a restrained **Illustration in production** marker.
- It uses coded surfaces, geometry, texture, light, and subtle motion—not a generated depiction of the scenario.
- It remains identical when option order is randomized.
- It never suggests which option is active, preferred, current, or likely.
- The live HTML title and scenario remain the content source; the placeholder itself is hidden from assistive technology.
- Reduced-motion mode preserves the state and hierarchy without animated ambience.

### Required content interface

The renderer should accept a discriminated asset state equivalent to:

```ts
type ScenarioHeaderAsset =
  | {
      kind: "placeholder";
      mode: "high_stakes" | "social_stakes";
      dilemmaId: string;
      questionNumber: number;
      title: string;
      placeholderVersion: string;
    }
  | {
      kind: "approved_image";
      assetId: string;
      src: string;
      width: number;
      height: number;
      altText: string;
      safeCrops: Record<"16:9" | "4:3" | "1:1", Crop>;
      sha256: string;
    };
```

Local seed data uses only `kind: "placeholder"`. A later approved asset manifest switches individual dilemmas to `approved_image` through versioned content, not conditional UI literals.

## 3. What should be designed now

The following are coded product systems and do not require an illustration-style decision.

| System | Local-build requirement |
|---|---|
| Layout | Responsive shell, mode selection, progress, scenario header, scenario copy, two-level choice cards, and result tabs |
| Typography | A legible provisional product type scale with clear action/consequence hierarchy |
| Color and surfaces | Accessible provisional tokens that distinguish modes without implying that one is primary |
| Choice states | Resting, hover, focus, provisional selection, freely revised selection, lock-ready, locked, unavailable, and revealed |
| Commitment actions | Disabled/enabled/submitting/confirmed states for **Lock it in**; direct reveal-to-**Next dilemma** transformation |
| Timers | One thirty-second countdown per direct or invited dilemma; yellow-to-red final-ten-second pressure, explicit overtime, hidden-tab pause, static accessible description, and reduced-motion treatment |
| Result visualizations | Personal trail, threshold-safe player comparisons, private same/different Pair comparison, and unavailable/below-threshold states |
| Utility icons | One polished existing icon family for email, link, share, lock, warning, settings, navigation, and close |
| Motion | Framer Motion for staged reveals; CSS for small state changes and ambient effects |
| System states | AI unavailable, insufficient data, empty Circle, created/claimed/started/completed invitation, channel-specific delivery/share action, terminal failure/expiry, recovery, and deletion confirmation |

Provisional tokens are implementation tools, not a final brand approval. Keep them centralized so a later visual direction can replace them predictably.

## 4. Signature motion moments

Five moments should receive deliberate choreography even while placeholder art is active.

### 4.1 The question arrives

The header region settles into view, the decision panel becomes actionable, and the thirty-second clock begins. The final ten seconds intensify from yellow to red; reduced motion removes pulsing, and zero opens overtime without taking control from the player.

### 4.2 The choice locks

Before commitment, the selected card gains tactile emphasis while remaining unmistakably provisional; moving to the other card should feel immediate and reversible. The enabled lock action becomes inviting through weight and contrast while the clock supplies the tension. On successful lock, the chosen card gains physical permanence, the unselected card recedes neutrally, and the lock action becomes the reveal's prominent **Next dilemma** control. There is no separate correction window or control.

### 4.3 The sealed prediction opens

The AI prediction is revealed as something genuinely committed before the player chose. This is a trust moment, not decorative spectacle.

### 4.4 The private comparison opens

After the friend’s tenth choice, the completed Pair result opens with a concise transition. It should feel rewarding without turning agreement into a score, rank, or judgment.

### 4.5 A finished comparison appears

When a friend finishes, their invitation row clearly changes to **Finished** and exposes that one private Pair result. Your Friends never combines friends into a group score or threshold unlock.

Framer Motion is preferred for coordinated layout, sequencing, interruption, and reveal states. CSS handles hover, press, focus, glow, and ambient effects. Every motion has an immediate reduced-motion equivalent and never delays continuation.

### 4.6 The combined social round commits

Invited play uses the same complete Personal visual sequence as direct play: warm-ups when needed, AI-lock checkpoints, one scenario, one **What would you do?** choice group, one thirty-second countdown with overtime, one **Lock it in** action, the invitee’s own AI reveal, and their Personal result. The inviter’s answers stay absent until the completed Pair comparison. Reused current-bank warm-ups and exact-version answers are not shown as extra read-only steps.

## 5. Result visualization system

Build responsive components for:

- The ten-question Personal decision trail for one game.
- Personal `You / AI` prediction evidence.
- A private `You / Friend` Pair comparison with same/different counts.
- Raw personal AI prediction count and surprise-weighted result.
- **The AI played the odds** and **The AI went against the crowd** states.
- Player response percentages with visible sample size inside Personal results.
- Fastest and slowest factual decision-time notes.
- Locked, unavailable, tied, and below-threshold states.
- Separate High Stakes and Social Stakes result cards with no combined score.

These remain coded visualizations. They are not exported images and do not depend on a final illustration style.

## 6. Product identity and icons

Final wordmark, emblem, favicon, signature icon family, and loading mark are deferred with the wider visual direction. The local build may use a clean text wordmark and a temporary coded loading/sealed-answer device.

Routine utility icons should come from one polished existing family. Do not build a custom SVG illustration family as a substitute for final identity work. The choice should prioritize clarity, finish, small-size legibility, and easy replacement.

## 7. Functional social-loop assets

The local build should implement the responsive coded templates and privacy rules for:

- Invitation preview.
- Pair-result-ready notification.
- Private invitation link and email states.
- Private Pair-result navigation.
- Transactional email header/footer treatment.

These may use provisional product tokens and typography. They must not require bespoke illustrations and must not expose another player's answer, identity, Circle membership, or prohibited live-result direction.

## 8. Deferred final visual-production work

After Lance selects or revises the illustration direction, create a separate approved production bible covering:

- Final product identity and token system.
- Final relationship between interface styling and scenario-art styling.
- Affirmative scenario prompt architecture and reference-image policy.
- Twenty setup-only scenario illustrations.
- 2400 × 1350 masters and responsive AVIF/WebP outputs.
- Safe crops for 16:9, 4:3, and 1:1.
- Authored alt text.
- Source prompts, model/version/date, reviewer, hashes, and approval state.
- Text-to-image agreement, neutrality, accessibility, crop, and performance validation.
- Final functional share assets and signature icon family.

When prompt work resumes, use affirmative, concrete instructions describing the intended subject, world, composition, people, materials, lighting, mood, and finish. The previously explored Cable Car Arcade and Big Choice Show directions, the Golden Three exercises, and their prompts are references rather than current production authority. They require explicit reapproval before reuse.

## 9. Release boundary

The complete local product may be implemented and evaluated with placeholders.

Public release remains blocked until:

- Both mode pilots validate the final text and labels.
- Lance approves a final visual-production bible.
- All twenty dilemmas have one approved setup-only image.
- The final art manifest supplies hashes, dimensions, safe crops, and alt text.
- Visual-semantic, option-bias, accessibility, responsive, and performance QA pass.

Placeholders prove the application. They do not count as final assets or visual-release evidence.
