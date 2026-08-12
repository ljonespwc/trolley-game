# Trolley Game Sound Map

**Status:** Phase Two selected and integrated

**Version:** 1.2

**Date:** August 11, 2026
**Purpose:** Define the sound language, staged production plan, exact asset prompts, technical delivery requirements, and acceptance criteria for Trolley Game.

---

## 1. Sound design goal

Sound should make Trolley feel physical, tense, theatrical, and satisfying without becoming noisy, frightening, cartoonish, or exhausting.

The game has two complementary sound worlds:

1. **The player and the trolley:** tactile mechanics, painted metal, polished brass, wood, cable tension, rail movement, switch mechanisms, and restrained trolley bells.
2. **The AI:** warm analog electronics, subtle calculation pulses, glassy tones, and slightly uncanny movement. It should not sound like a generic robot or science-fiction computer.

The emotional progression is:

| Stage | Intended feeling | Sonic identity |
|---|---|---|
| Scenario entrance | Something consequential is opening | Large mechanical doors and pressure release |
| Scenario decision | Tension, focus, passing time | Low mechanical ambience plus timer-aligned clicks |
| Selection | A tactile but reversible move | Compact lever or switch response |
| Lock | The decision has become final and progress is earned | A recognizable restrained trolley bell |
| Reveal | Sudden contrast and release | Light mid-century waiting-room music |
| Next dilemma | The next consequential choice is opening | A firm brass mechanism seats the transition into place |
| AI checkpoint | Quiet calculation and anticipation | Warm analog-electronic loop |
| Results | Earned arrival, not victory-page hype | Restrained mechanical and tonal resolution |

Sound supports the interaction. It must never communicate essential information by itself.

---

## 2. Product behavior

- Sound is enabled for a new player, but nothing plays automatically on page load. The title-screen bell plays at most once per tab session after the first deliberate interaction.
- The first audio may begin only after a deliberate user interaction such as **Start**, **Continue**, or selecting an answer.
- A visible **Sound on/off** control appears throughout gameplay and remembers its state in the browser.
- Muting stops loops immediately and suppresses new one-shots. Unmuting does not replay missed sounds.
- Only one ambience or music loop may play at a time.
- Moving between stages stops or crossfades the prior loop within 150–250 milliseconds.
- Hiding the browser tab pauses active loops. Returning resumes the correct current-stage loop without restarting the decision timer.
- Timer clicks are fired by the coded countdown, not baked into an ambience file.
- No hover sounds in V1.
- Each warm-up answer uses the approved SND-005 option-selection sound at a lower browser gain. Warm-ups use no timer, door, lock, ambience, or separate transition cue; the fourth answer hands directly into the SND-010 AI checkpoint loop.
- No sound is required on Account, Support, Privacy, Terms, or ordinary text navigation.
- Reduced-motion settings do not automatically mute sound; the explicit sound preference controls audio.

### Stage sequence

Before the dilemmas, each warm-up answer receives the quieter SND-005 acknowledgment. No other warm-up sound plays.

1. Scenario panels open with the large door sound.
2. The scenario tension bed begins after the door attack settles.
3. The timer sends one click per visible second. The final ten seconds use the urgent tick variation.
4. Selecting or changing an option plays a short tactile response.
5. Locking the answer stops the ticks and scenario bed, advances the progress trolley, and plays its bell.
6. The reveal begins the light waiting-room loop.
7. Advancing plays the former lock-mechanism sound, stops the reveal music, and opens the next scenario without repeating the bell.
8. AI checkpoint screens use their own analog-electronic loop and no scenario ticks.
9. After dilemma ten, the results page appears immediately. Optional AI commentary continues loading without blocking the page and receives a restrained arrival cue only when it becomes ready.

---

## 3. Technical delivery specification

The correct unit is **kHz**, not MHz.

### Masters

- Preferred ElevenLabs Sound Effects request format: `pcm_48000`
- Native Sound Effects source: 48 kHz, signed 16-bit PCM when that output is available on the account tier
- Working and approved master container: WAV at the native source sample rate and bit depth
- Do not up-convert a 16-bit source to 24-bit and describe it as a native 24-bit master
- If Eleven Music cannot return PCM on the active account tier, preserve its original highest-quality API file and create a WAV working copy only for editing and loop construction
- Peak ceiling after mastering: approximately -1 dBTP
- No clipping, audible noise floor, accidental silence, or truncated reverb tail
- Keep the untouched API response, edited working master, and every approved variation

### Channels

- Button, tick, switch, lock, and small bell sounds: mono or narrow stereo
- Door movement, ambience, music, AI loops, and results cues: stereo
- Avoid extreme left/right movement that becomes distracting on headphones

### Web derivatives

Create web files from the approved WAV masters after selection:

- One-shots: MP3 at 160–192 kbps
- Seamless loops: Opus or AAC at 128–160 kbps, with an MP3 fallback if required
- One-shot target: normally under 80 KB compressed
- Loop target: normally under 500 KB compressed
- Do not preload the complete sound library on the title screen; load the current and next gameplay stage only

### Loudness starting points

- Ambience and music beds: approximately -24 to -20 LUFS integrated
- Primary interaction effects: approximately -18 to -14 LUFS integrated
- Timer ticks: quieter than selection and lock effects
- Door entrance: impressive but never much louder than the lock effect
- Final browser gain and ducking should be tuned in the actual game, not judged from isolated files alone

---

## 4. ElevenLabs API generation rules

### Account and secret handling

- Create the ElevenLabs account and API key in ElevenLabs.
- Store the key locally as `ELEVENLABS_API_KEY` in the project's ignored `.env.local` file. Never put the key in a prompt, browser bundle, generated manifest, terminal output, committed file, or here.now publish.
- All generation runs server-side or from a local production script. The Trolley application never calls ElevenLabs from the browser.
- Confirm the account tier supports the requested output format before a production run. If `pcm_48000` is rejected, use the highest-quality format actually available and record that format honestly.

Official references used for this specification:

- [Create Sound Effect API](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert)
- [Compose Music API](https://elevenlabs.io/docs/api-reference/music/compose)
- [Eleven Music quickstart](https://elevenlabs.io/docs/eleven-api/guides/cookbooks/music)

### Tool routing

- Use `POST /v1/sound-generation` with `eleven_text_to_sound_v2` for mechanical effects, ticks, switches, locks, bells, non-musical ambience, AI processing textures, and environmental loops.
- Use `POST /v1/music` with `music_v2` for the mid-century reveal-page waiting-room music and any later musical title treatment.
- Generate SND-021 as a Sound Effects ambience in V1 because its approved direction explicitly excludes melody.

### Default API requests

Every request sends the API key through the `xi-api-key` header and requests three independent variations. The production script supplies the asset-specific prompt and values from the manifest below.

Sound Effects request shape:

```json
{
  "text": "<asset prompt>",
  "model_id": "eleven_text_to_sound_v2",
  "duration_seconds": 1.6,
  "prompt_influence": 0.7,
  "loop": false
}
```

Use `output_format=pcm_48000` as the preferred query parameter. If the account tier does not permit it, select the highest-quality supported format and record the returned format in the run manifest.

Eleven Music request shape:

```json
{
  "prompt": "<asset prompt>",
  "model_id": "music_v2",
  "music_length_ms": 12000,
  "force_instrumental": true
}
```

Use `output_format=pcm_48000` when it is accepted for the active tier; otherwise use the highest-quality available music output. Prompt and `composition_plan` are mutually exclusive. Start with the prompt request above. Use a composition plan only if the first three variations cannot maintain a restrained, instrumental, loopable arrangement.

### Duration handling

- Sound Effects accepts requested durations from 0.5 to 30 seconds.
- SND-002, SND-003, SND-005, and SND-006 intentionally finish below that minimum. Generate each as a 0.5-second source, then trim it nondestructively to the target duration in the asset manifest.
- Trimming must preserve the attack and natural body. Apply only a tiny click-preventing fade at the edit boundary; do not soften the intended transient.
- For every other Sound Effects asset, send the exact generation duration shown in the manifest and repeat that duration in the prompt.
- Eleven Music accepts durations in milliseconds. SND-012 requests exactly 12,000 milliseconds.

### Seamless loop requirement

Every looping asset must include this instruction in the prompt:

> Create an exact seamless loop. The beginning and ending must match in texture, rhythm, ambience, and level. No introductory hit, no ending cadence, no final accent, no fade-out, and no reverb tail that crosses the loop boundary.

For Sound Effects loops, set `loop: true` and use `eleven_text_to_sound_v2`. Prompt wording is additional creative direction, not a substitute for the native loop parameter.

The Music endpoint does not provide the Sound Effects `loop` parameter. For SND-012, generate a 12-second instrumental that begins inside the groove, then construct and audition the final seamless loop locally. Prefer a musical edit at a complete bar boundary; use a short equal-power crossfade only when necessary. Keep the untouched Eleven Music response beside the edited loop master.

### Generation procedure

1. Read the asset's endpoint, model, duration, prompt influence, and loop setting from the API manifest.
2. Generate three independent variations before choosing one. Do not silently overwrite earlier variations.
3. Save the untouched response before trimming, normalizing, looping, or converting it.
4. Record the asset ID, variation number, full prompt, model, endpoint, request values, returned format, generation timestamp, and Sound Effects `character-cost` response header.
5. Trim sub-0.5-second interface sounds to their target duration.
6. For loops, audition at least five consecutive repetitions with headphones.
7. Reject any loop with a click, volume jump, harmonic reset, obvious start, or obvious ending.
8. Save files using the naming convention below before generating web derivatives.

### API asset manifest

`Prompt influence` applies only to Sound Effects. Higher values prioritize exact prompt adherence and reduce variation; lower values allow more texture and surprise.

| ID | Endpoint | API duration | Final target | Loop | Prompt influence | Preferred output |
|---|---|---:|---:|:---:|---:|---|
| SND-001 | Sound Effects | 1.6 s | 1.6 s | No | 0.70 | `pcm_48000` |
| SND-002 | Sound Effects | 0.5 s | 0.11 s after trim | No | 0.85 | `pcm_48000` |
| SND-003 | Sound Effects | 0.5 s | 0.13 s after trim | No | 0.85 | `pcm_48000` |
| SND-004 | Sound Effects | 0.9 s | 0.9 s | No | 0.75 | `pcm_48000` |
| SND-005 | Sound Effects | 0.5 s | 0.18 s after trim | No | 0.85 | `pcm_48000` |
| SND-006 | Sound Effects | 0.5 s | 0.22 s after trim | No | 0.85 | `pcm_48000` |
| SND-007 | Sound Effects | 0.58 s | 0.58 s | No | 0.80 | `pcm_48000` |
| SND-009 | Sound Effects | 0.85 s | 0.85 s | No | 0.80 | `pcm_48000` |
| SND-010 | Sound Effects | 5 s | 5 s | Yes | 0.60 | `pcm_48000` |
| SND-011 | Sound Effects | 30 s | 30 s | Yes | 0.45 | `pcm_48000` |
| SND-012 | Music | 12,000 ms | 12 s edited loop | Local edit | N/A | `pcm_48000` or best available |
| SND-014 | Sound Effects | 0.78 s | 0.78 s | No | 0.75 | `pcm_48000` |
| SND-015 | Sound Effects | 0.62 s | 0.62 s | No | 0.75 | `pcm_48000` |
| SND-016 | Sound Effects | 1.25 s | 1.25 s | No | 0.70 | `pcm_48000` |
| SND-018 | Music | 18 s | 17 s edited loop | Local edit | N/A | `pcm_48000` |
| SND-022 | Sound Effects | 2.6 s | 2.6 s | No | 0.95 | `pcm_48000` |

### Run manifest and review output

Each generation run creates a local, non-secret manifest containing:

- asset ID and variation number
- endpoint and model
- complete positive prompt
- duration, loop, prompt influence, and requested output format
- actual returned format and file checksum
- Sound Effects `character-cost` when present
- raw source path, edited-master path, and web-derivative path
- review status: `unreviewed`, `shortlisted`, `approved`, or `rejected`
- concise reviewer note

The manifest may be committed after confirming that it contains no API key, authentication header, account identifier, or temporary signed URL.

### File naming

`trolley_[phase]_[asset-id]_[short-name]_v[number].wav`

Example:

`trolley_p1_snd-001_scenario-door-open_v01.wav`

Untouched API responses should live under an ignored production-work directory until review. Approved masters should later live under:

- `public/assets/audio/sfx/`
- `public/assets/audio/loops/`
- `public/assets/audio/music/`

---

## 5. Production phases

### Phase 1 — Core gameplay feedback

Generate and test these first. They establish whether sound materially improves the game before larger ambience and music work begins.

| ID | Asset | Duration | Behavior | Tool |
|---|---|---:|---|---|
| SND-001 | Scenario doors opening | 1.4–1.8 s | One-shot, stereo | Sound Effects |
| SND-002 | Standard timer tick | 0.09–0.14 s | One-shot, mono | Sound Effects |
| SND-003 | Urgent timer tick | 0.10–0.16 s | One-shot, mono | Sound Effects |
| SND-004 | Overtime threshold | 0.75–1.0 s | One-shot, narrow stereo | Sound Effects |
| SND-005 | Option selected | 0.14–0.22 s | One-shot, mono | Sound Effects |
| SND-006 | Selection changed | 0.16–0.26 s | One-shot, mono | Sound Effects |
| SND-007 | Choice locked | 0.45–0.70 s | One-shot, narrow stereo | Sound Effects |
| SND-009 | Next-dilemma trolley bell | 0.70–1.0 s | One-shot, narrow stereo | Sound Effects |
| SND-010 | AI checkpoint processing | 4–6 s | Seamless loop, stereo | Sound Effects |

**Phase 1 exit:** The full ten-dilemma rhythm feels more focused and consequential with sound enabled, remains understandable when muted, and does not become tiring after one complete game.

#### Approved first integration slice — August 11, 2026

The first browser test established the five selected candidates below before completing the remaining Phase One library.

| Event | Approved candidate | In-game trigger |
|---|---|---|
| Scenario doors opening | SND-001 version 2 | A newly actionable scenario entrance begins |
| Standard timer tick | SND-002 version 1 | Each visible countdown second above zero |
| Option selected | SND-005 version 3 | A provisional dilemma choice is selected or changed during this first test |
| Next-dilemma mechanism | SND-007 version 2 | A reveal advances to another dilemma after the server accepts the transition |
| Progress-trolley bell | SND-009 version 1 | The server accepts the explicit lock and the progress trolley advances |

Approved source and browser-delivery paths are recorded in `assets/audio/APPROVED.md`. The controller defaults to sound on, waits for a deliberate interaction before creating browser audio, remembers the browser preference, and leaves every interaction fully understandable when muted.

#### Approved Phase One completion — August 11, 2026

| Event | Approved candidate | In-game trigger |
|---|---|---|
| Urgent timer tick | SND-003 version 3 | Each visible countdown second from ten through one |
| Overtime threshold | SND-004 version 2 | The visible countdown crosses from one to zero |
| Selection changed | SND-006 version 1 | A player switches from one provisional choice to the other |
| AI checkpoint processing | SND-010 version 2 | A visible AI prediction checkpoint remains in its locking state |

Warm-up answers reuse SND-005 version 3 at a lower browser gain. All nine active Phase One masters are peak-normalized consistently, while the controller keeps the urgent tick and continuous AI loop notably quieter than the transient interaction cues.

### Phase 2 — Stage identity and payoff

Add these only after Phase 1 effects are approved in context.

| ID | Asset | Duration | Behavior | Tool |
|---|---|---:|---|---|
| SND-011 | Scenario tension bed | 24–30 s | Seamless loop, stereo | Sound Effects |
| SND-012 | Reveal waiting-room music | 10–14 s | Seamless loop, stereo | Eleven Music |
| SND-014 | AI commentary arrival | 0.60–1.0 s | One-shot, narrow stereo | Sound Effects |
| SND-015 | Invitation sent | 0.45–0.75 s | One-shot, mono/narrow stereo | Sound Effects |
| SND-016 | Comparison ready | 1.0–1.5 s | One-shot, stereo | Sound Effects |

**Phase 2 exit:** Scenario, reveal, AI, and results stages are recognizable by sound alone, but none of the loops compete with reading or overstay their welcome.

#### Approved Phase Two integration — August 11, 2026

| Event | Approved candidate | In-game trigger |
|---|---|---|
| High Stakes tension bed | SND-011 version 5 | A High Stakes dilemma becomes actionable and its visible decision timer begins |
| Reveal waiting-room music | SND-012 version 4 | The reveal screen becomes active |
| AI commentary arrival | SND-014 version 2 | Newly generated commentary replaces its loading treatment |
| Invitation sent | SND-015 version 2 | A successful email invitation or private-link creation returns to Your Friends |
| Comparison ready | SND-016 version 3 | A completed private comparison page arrives |

The two continuous selections were locally rebuilt as seamless tail-to-head crossfades before peak normalization. Runtime gains are intentionally conservative: scenario tension is audible beneath the timer but stays behind the copy, while the lighter reveal music sits lower still. All controller-managed loops fade in over 350 milliseconds and fade out over 180 milliseconds so stages change without hard audio edges.

### Phase 3 — Variation and polish

These are optional until real playtesting shows repetition or a missing identity.

| ID | Asset | Duration | Behavior | Tool |
|---|---|---:|---|---|
| SND-018 | Social Stakes tension bed | 24–30 s | Seamless loop, stereo | Sound Effects |
| SND-022 | Title-screen trolley bells | 2.6 s | One-shot, stereo | Sound Effects |

The approved SND-011 version 5 becomes the High Stakes bed. Alternate door and trolley-bell variations are intentionally out of scope because the existing sounds already work well.

#### Approved mode split — August 11, 2026

| Event | Approved candidate | In-game trigger |
|---|---|---|
| Social Stakes tension bed | SND-018 version 11 | A Social Stakes dilemma becomes actionable and its visible decision timer begins |
| Title-screen trolley bells | SND-022 version 9 | The first deliberate title-screen interaction unlocks browser audio |

The Social Stakes selection is a sparse acoustic film underscore rather than a generated room-noise bed. It contains no trolley, machinery, beat, pulse, ticking, synth drone, electrical buzz, hiss, or high strings. Its 18-second music source is locally rebuilt as a 17-second loop with a one-second equal-power tail-to-head crossfade. Its lower controller gain keeps the separate countdown tick clear.

**Phase 3 exit:** High Stakes and Social Stakes have distinct but related decision atmospheres, and the optional title cue introduces the trolley without becoming a persistent background layer.

---

## 6. Detailed generation prompts

### SND-001 — Scenario doors opening

- **Trigger:** The scenario panels slide open and reveal a new dilemma.
- **Purpose:** Make each dilemma feel like a consequential chamber opening.
- **Duration:** 1.4–1.8 seconds.
- **Prompt:**

> A massive futuristic chamber door opening inside an elegant retro mechanical trolley world. Two heavy painted-metal panels unlock and slide apart with polished brass mechanisms, deep hydraulic pressure, cable tension, a controlled low-frequency rumble, and one clean final mechanical stop. Cinematic scale and dimensional stereo depth, but refined rather than militaristic. Nostalgic late-1990s to early-2000s premium game sound design. Exact duration 1.6 seconds. Immediate readable attack, strong movement through the middle, clean short tail.

- **Avoid:** Spaceship alarms, gun mechanisms, horror drones, explosive impacts, Transformers-style motion, voices, giant bass drops, long reverb, or more than one final slam.
- **Accept when:** It feels large on laptop speakers, the panels' movement is easy to read, and the ending does not mask the scenario text.

### SND-002 — Standard timer tick

- **Trigger:** Once per second while 30–11 seconds remain.
- **Purpose:** Add focus without becoming a literal household clock.
- **Duration:** 0.09–0.14 seconds.
- **Prompt:**

> One short precision timer click from a polished brass and glass control console. A restrained mechanical relay with a tiny dry wooden undertone, crisp attack, almost no resonance, neutral tension, premium game-interface sound. The audible event must finish within 0.11 seconds, followed by clean silence for the remainder of the 0.5-second generated source. Mono. One event only.

- **Avoid:** Clock chime, watch ticking ambience, metronome tone, high-pitched digital beep, click track, reverb, double click, or bass impact.
- **Accept when:** Thirty repetitions remain tolerable and it stays quieter than answer-selection sounds.

### SND-003 — Urgent timer tick

- **Trigger:** Once per second during the final ten seconds.
- **Purpose:** Increase pressure without sounding like an alarm.
- **Duration:** 0.10–0.16 seconds.
- **Prompt:**

> A sharper urgent variation of a polished brass mechanical timer relay. Tight metallic click, slightly brighter transient, faint spring tension, short controlled body, premium cinematic game interface. The audible event must finish within 0.13 seconds, followed by clean silence for the remainder of the 0.5-second generated source. Mono. One event only. More urgent than a normal timer click but not an alarm.

- **Avoid:** Sirens, warning beeps, heartbeat, countdown voice, ticking bomb, horror, distortion, reverb, or multiple clicks.
- **Accept when:** The change at ten seconds is noticeable but does not feel punishing.

### SND-004 — Overtime threshold

- **Trigger:** The countdown reaches zero and the player may continue deciding.
- **Purpose:** Clearly mark overtime without choosing for the player.
- **Duration:** 0.75–1.0 seconds.
- **Prompt:**

> A restrained mechanical timer reaches zero in a retro-futurist trolley control room. One low brass relay drops, a glass indicator warms from yellow to red, and a soft electrical tone settles underneath. Firm and tense but not a failure sound. Exact duration 0.9 seconds. Narrow stereo, clean ending.

- **Avoid:** Buzzer, game-over sting, alarm, explosion, wrong-answer sound, descending comedy tone, voice, or horror.
- **Accept when:** It says “time is up” without saying “you lost.”

### SND-005 — Option selected

- **Trigger:** The player selects an unselected answer card.
- **Purpose:** Make the reversible choice feel tactile.
- **Duration:** 0.14–0.22 seconds.
- **Prompt:**

> A compact polished-brass selector switch moving into position on a premium retro trolley console. Crisp tactile contact, tiny wooden chassis resonance, warm mechanical finish, confident but reversible. The audible movement must finish within 0.18 seconds, followed by clean silence for the remainder of the 0.5-second generated source. Mono. One movement only.

- **Avoid:** Cash register, keyboard, mouse click, arcade coin, bubble pop, cartoon click, musical note, or heavy lever slam.
- **Accept when:** It feels satisfying after repeated use and leaves room for the later lock sound to feel more final.

### SND-006 — Selection changed

- **Trigger:** The player switches from one selected answer to the other before locking.
- **Purpose:** Confirm revision without implying an error.
- **Duration:** 0.16–0.26 seconds.
- **Prompt:**

> A polished mechanical selector glides out of one notch and seats into the neighboring notch. Two-part tactile movement, brushed metal and brass, slight spring return, compact premium game-interface sound. The audible movement must finish within 0.22 seconds, followed by clean silence for the remainder of the 0.5-second generated source. Mono. Neutral and reversible.

- **Avoid:** Wrong-answer cue, cancellation tone, error beep, comedy, coin sound, long scrape, or heavy impact.
- **Accept when:** It is clearly related to the selection sound but communicates movement between positions.

### SND-007 — Next-dilemma mechanism (formerly Choice locked)

- **Trigger:** The player presses **Next dilemma** and the server accepts the transition.
- **Purpose:** Give the transition a firm mechanical handoff after the progress bell has already marked commitment.
- **Duration:** 0.45–0.70 seconds.
- **Prompt:**

> A substantial brass trolley switch mechanism locks decisively into place. Short lever travel, layered metal catches, one solid final latch, faint cable tension releasing, premium cinematic mechanical sound. Exact duration 0.58 seconds. Narrow stereo. Weighty and final without being violent.

- **Avoid:** Gun cocking, vault door, explosion, game-show buzzer, triumphant chord, horror, or oversized bass hit.
- **Accept when:** It gives **Next dilemma** a firm transition and remains clearly distinct from the progress bell.

### SND-009 — Progress-trolley bell (formerly Next-dilemma trolley bell)

- **Trigger:** The server accepts **Lock it in** and the progress trolley advances into the reveal.
- **Purpose:** Become the recognizable sound of forward movement through the game.
- **Duration:** 0.70–1.0 seconds.
- **Prompt:**

> One elegant vintage San Francisco-style trolley bell strike, recorded close inside a polished brass housing. Warm clear attack, compact metallic bloom, restrained nostalgic character, premium cinematic game sound. Exact duration 0.85 seconds. Narrow stereo. One strike only, no vehicle ambience.

- **Avoid:** Bicycle bell, school bell, ship bell, church bell, sleigh bell, repeated ringing, comedy ding, crowd noise, or long outdoor echo.
- **Accept when:** It is recognizable after one play, pleasant after ten plays, and does not sound cute.

### SND-010 — AI checkpoint processing

- **Trigger:** AI predictions are being prepared and sealed.
- **Purpose:** Give the AI a warm, capable, slightly uncanny identity.
- **Duration:** 4–6 seconds.
- **Prompt:**

> A warm analog-electronic calculation process inside a retro-futurist trolley control system. Soft glass pulses, low electrical relays, subtle tape-era synth movement, tiny brass mechanism details, patient forward motion, intelligent and slightly uncanny but friendly. Exact duration 5 seconds. Stereo. Create an exact seamless loop. The beginning and ending must match in texture, rhythm, ambience, and level. No introductory hit, no ending cadence, no final accent, no fade-out, and no reverb tail that crosses the loop boundary.

- **Avoid:** Generic computer beeps, modem sounds, typing, robot voice, cyberpunk alarm, dramatic riser, melody, countdown, or obvious loop reset.
- **Accept when:** Five repeated loops remain smooth and interesting without making the wait feel longer.

### SND-011 — Scenario tension bed

- **Trigger:** A dilemma is fully visible and the timer is active.
- **Purpose:** Maintain low tension beneath reading and deciding.
- **Duration:** 18-second source; 17-second edited loop.
- **Prompt:**

> Low restrained mechanical ambience inside a moving retro trolley control chamber. Distant cable tension, muted rail vibration, soft air pressure, deep wooden carriage resonance, occasional subtle brass movement, and a barely tonal navy-dark atmosphere. Suspenseful but calm enough to read over. No timer ticking inside the recording. Exact duration 30 seconds. Stereo. Create an exact seamless loop. The beginning and ending must match in texture, rhythm, ambience, and level. No introductory hit, no ending cadence, no final accent, no fade-out, and no reverb tail that crosses the loop boundary.

- **Avoid:** Music, melody, heartbeat, horror drone, train horn, loud rail clatter, crowd, city traffic, clock ticking, sudden events, or cinematic boom.
- **Accept when:** It can sit quietly for a full 30-second decision without calling attention to itself.

### SND-012 — Reveal waiting-room music

- **Trigger:** The reveal page is visible.
- **Purpose:** Contrast the impossible decision with absurdly calm, tasteful normality.
- **Duration:** 10–14 seconds.
- **Prompt:**

> Light mid-century waiting-room lounge instrumental, circa early 1960s in spirit but entirely original. Soft brushed drums, muted upright bass, gentle vibraphone, tiny clean electric piano chords, and restrained easy-listening warmth. Pleasant, dry, tasteful, and slightly surreal after a tense moral dilemma. No vocals and no memorable lead melody. Exact duration 12 seconds. Stereo. Create an exact seamless loop. Begin already inside the groove. The beginning and ending must match in harmony, rhythm, texture, and level. No intro, no ending cadence, no final chord, no flourish, no fade-out, and no reverb tail that crosses the loop boundary.

- **Avoid:** Famous tune resemblance, jazz solo, comedy music, elevator parody, bossa nova cliché, vocals, whistling, dramatic strings, game-show music, or triumphant ending.
- **Accept when:** It is genuinely pleasant, immediately contrasts with the scenario, and can stop at any moment without sounding cut off.

### SND-014 — AI commentary arrival

- **Trigger:** Saved AI commentary replaces its loading treatment on the results page.
- **Purpose:** Gently acknowledge that the commentary has arrived.
- **Duration:** 0.60–1.0 seconds.
- **Prompt:**

> A small warm analog-AI observation arrives: one soft glass tone, a subtle brass relay, and a quiet paper-card settling gesture. Thoughtful, understated, lightly curious, premium retro-futurist interface sound. Exact duration 0.78 seconds. Narrow stereo.

- **Avoid:** Notification ping, magical sparkle, email alert, robot beep, success jingle, speech, or bright mobile-app chime.
- **Accept when:** It is noticeable if sound is on but does not interrupt reading the result.

### SND-015 — Invitation sent

- **Trigger:** An email invitation or private invitation is successfully created.
- **Purpose:** Confirm completion of the action without implying delivery or acceptance.
- **Duration:** 0.45–0.75 seconds.
- **Prompt:**

> A private invitation card is mechanically stamped and placed into a brass outgoing tray. Short paper movement, one soft metal stamp, restrained warm confirmation, premium tactile game-interface sound. Exact duration 0.62 seconds. Mono or narrow stereo.

- **Avoid:** Email swoosh, airplane whoosh, cash register, success fanfare, delivered-message ding, voice, or celebratory sparkle.
- **Accept when:** It confirms creation without suggesting the recipient has opened or accepted anything.

### SND-016 — Comparison ready

- **Trigger:** A finished private Pair comparison becomes available or is opened for the first time.
- **Purpose:** Mark a social payoff without rating the relationship.
- **Duration:** 1.0–1.5 seconds.
- **Prompt:**

> Two independent brass-and-glass mechanisms settle side by side, first one and then the other, followed by a warm neutral shared tone. A private comparison is ready. Curious and satisfying, not romantic, competitive, or judgmental. Exact duration 1.25 seconds. Stereo with restrained left-right placement.

- **Avoid:** Compatibility score, romance cue, versus-game sting, winner sound, applause, heartbeat, dramatic rivalry, or sentimental music.
- **Accept when:** It communicates “both are here” without implying that agreement is better than disagreement.

### SND-018 — Social Stakes tension bed

- **Trigger:** Social Stakes dilemmas after the doors open and the timer starts.
- **Duration:** 24–30 seconds.
- **Prompt:**

> An entirely original low acoustic film underscore for a private conversation where something feels slightly wrong. Sparse felt-piano bass resonances and a very soft bowed contrabass, with slow irregular movement and open quiet space. Deep-pitched, smooth, thoughtful, and socially tense without horror or threat. No synth pad, continuous drone, electrical tone, buzz, hiss, white noise, screech, high notes, percussion, pulse, beat, ticking, melody, rise, hit, or final chord. Exactly 18 seconds, stereo, stable texture and level suitable for a seamless local loop edit.

- **Avoid:** Synth pads, continuous drones, electrical buzz, hiss, white noise, screech, high strings, percussion, pulse, beat, ticking, melody, horror, or sudden sound events.
- **Direction refinement:** Social Stakes uses a sparse acoustic cinematic underscore with felt-piano bass resonance, bowed contrabass, open space, and slow irregular movement. It contains no trolley or room-noise effects and never creates a second beat beneath the timer.
- **Loop edit:** Crossfade the final source second into the first with equal-power curves, then place that seam after the untouched middle to create a 17-second continuous loop.
- **Accept when:** It feels socially uncomfortable rather than physically threatening, and never creates a second beat beneath the timer.

### SND-022 — Title-screen trolley bells

- **Trigger:** Once, at the first deliberate title-screen interaction that unlocks browser audio.
- **Duration:** 2.6 seconds.
- **Prompt:**

> Exactly three compact strikes of a heavy polished-brass trolley bell: a measured pair, brief pause, then one final ring. Authentic streetcar clapper, full lower brass tone, dry silent recording. Bell only. Exact duration 2.6 seconds. Narrow stereo.

- **Avoid:** Vehicle or trolley movement, carriage, wheels, rail, track, screech, motor, wind, room tone, ambience, white noise, hiss, crowd, traffic, music, horn, voice, or any fourth sound.
- **Accept when:** There are exactly three authentic trolley-bell rings against clean silence and nothing else is audible.
- **Session behavior:** After the first successful title interaction requests the cue, remember it in browser session storage so returning to the title screen in the same tab does not ring again.
- **Tone refinement:** Use a large, weighty brass streetcar bell with a firm mechanical clapper and lower metallic body. Reject thin sleigh-bell, jingle-bell, bicycle-bell, desk-bell, or sparkling tones.

---

## 7. Review checklist

Evaluate every candidate inside the actual game, not only in ElevenLabs.

### Creative fit

- Does it sound like the same physical world as the trolley artwork?
- Does it feel premium rather than like a stock mobile-game effect?
- Does it avoid horror, comedy, game-show hype, and generic science-fiction clichés?
- Does the AI sound distinct from the trolley mechanics without feeling like another product?
- Is the reveal music light and surprising without becoming a joke?

### Interaction fit

- Does the sound begin at the exact visible action?
- Does it finish before the next important visual or spoken-reading moment?
- Can the player hear the difference between select, switch, and lock?
- Does overtime feel tense without punishing the player?
- Do timer clicks remain tolerable for 30 seconds?
- Can the player complete all ten dilemmas without auditory fatigue?

### Loop fit

- For a Sound Effects loop, was `eleven_text_to_sound_v2` used with `loop: true`?
- For the waiting-room music, was the final loop constructed and tested locally while preserving the untouched Music API response?
- Does the prompt explicitly request an exact seamless loop?
- Is there no intro, ending cadence, final hit, fade-out, or unmatched reverb tail?
- Does five-loop playback contain no click, level jump, timing reset, or obvious harmonic restart?
- Can the loop stop at an arbitrary gameplay transition without sounding broken?

### Accessibility and control

- Is every state also clear visually?
- Does mute stop current loops immediately?
- Is the sound preference remembered after refresh?
- Does audio remain silent before the first deliberate interaction?
- Does changing tabs pause sound cleanly?

### Performance

- Is the untouched API response archived in its actual returned format?
- If `pcm_48000` was returned, is the approved working master archived as 48 kHz, signed 16-bit PCM in a WAV container?
- Has any conversion been labeled honestly rather than described as additional source quality?
- Is the web derivative within its size target?
- Are only current and next-stage assets loaded?
- Is there no startup delay caused by the audio library?

---

## 8. Recommended first generation session

Generate these five assets first:

1. SND-001 Scenario doors opening
2. SND-002 Standard timer tick
3. SND-005 Option selected
4. SND-007 Choice locked
5. SND-009 Next-dilemma trolley bell

Produce three variations of each, choose the strongest candidates, and test them through at least three consecutive dilemmas before generating the remaining Phase 1 library. This small batch will establish the mechanical scale, brass character, loudness, and repetition tolerance for every later prompt.

This first session is 15 Sound Effects API calls. SND-002 and SND-005 each generate a 0.5-second source and are trimmed to their final interface length after generation. Stop after these 15 calls until the candidates have been reviewed in the game.

Do not generate the waiting-room music or long ambience beds until this first mechanical language is approved in the game.

### Phase 1 completion generation session

After the first five effects are approved in gameplay, generate the remaining Phase 1 set:

1. SND-003 Urgent timer tick
2. SND-004 Overtime threshold
3. SND-006 Selection changed
4. SND-010 AI checkpoint processing

Produce three variations of each for another 12 successful Sound Effects generations. SND-003 and SND-006 each use a 0.5-second API source and are trimmed to their final interface length. SND-010 uses the native `loop: true` request and must be auditioned across at least five consecutive repetitions before approval.

Approved completion selections: SND-003 version 3, SND-004 version 2, SND-006 version 1, and SND-010 version 2.

### Phase 2 generation session

Generate the five active Phase 2 assets after the Phase 1 gameplay mix is approved:

1. SND-011 Scenario tension bed
2. SND-012 Reveal waiting-room music
3. SND-014 AI commentary arrival
4. SND-015 Invitation sent
5. SND-016 Comparison ready

Produce three variations of each: 12 Sound Effects calls and three Eleven Music calls. SND-011 uses the native Sound Effects `loop: true` request. SND-012 is generated as a 12-second instrumental through Eleven Music, then auditioned and edited locally at a complete musical bar boundary before approval. Do not generate a separate reveal-arrival or results-arrival one-shot.

If the first loop directions are too restrained or musically busy, the `phase2-alt` batch produces versions 4–6 only for SND-011 and SND-012. The alternative scenario beds deliberately step from slightly ominous to the darkest non-horror treatment. Each alternative reveal-music prompt permits only two instruments and targets a sparse, airy, charmingly cheesy 1950s/60s commercial “time passing while someone waits” cue.
