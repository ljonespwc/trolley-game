# Approved Trolley audio

This directory contains the edited masters selected for the approved in-game sound passes.

| ID | Event | Selected source | Master | Browser asset |
|---|---|---|---|---|
| SND-001 | Scenario doors opening | Version 2 | `masters/trolley-snd-001-scenario-door-open.wav` | `public/assets/audio/sfx/trolley-snd-001-scenario-door-open.mp3` |
| SND-002 | Standard timer tick | Version 1 | `masters/trolley-snd-002-standard-timer-tick.wav` | `public/assets/audio/sfx/trolley-snd-002-standard-timer-tick.mp3` |
| SND-003 | Urgent timer tick | Version 3 | `masters/trolley-snd-003-urgent-timer-tick.wav` | `public/assets/audio/sfx/trolley-snd-003-urgent-timer-tick.mp3` |
| SND-004 | Overtime threshold | Version 2 | `masters/trolley-snd-004-overtime-threshold.wav` | `public/assets/audio/sfx/trolley-snd-004-overtime-threshold.mp3` |
| SND-005 | Option selected | Version 3 | `masters/trolley-snd-005-option-selected.wav` | `public/assets/audio/sfx/trolley-snd-005-option-selected.mp3` |
| SND-006 | Selection changed | Version 1 | `masters/trolley-snd-006-selection-changed.wav` | `public/assets/audio/sfx/trolley-snd-006-selection-changed.mp3` |
| SND-007 | Choice locked | Version 2 | `masters/trolley-snd-007-choice-locked.wav` | `public/assets/audio/sfx/trolley-snd-007-choice-locked.mp3` |
| SND-009 | Next-dilemma trolley bell | Version 1 | `masters/trolley-snd-009-next-dilemma-trolley-bell.wav` | `public/assets/audio/sfx/trolley-snd-009-next-dilemma-trolley-bell.mp3` |
| SND-010 | AI checkpoint processing | Version 2 | `masters/trolley-snd-010-ai-checkpoint-processing.wav` | `public/assets/audio/sfx/trolley-snd-010-ai-checkpoint-processing.mp3` |
| SND-011 | Scenario tension bed | Version 5 | `masters/trolley-snd-011-scenario-tension-bed.wav` | `public/assets/audio/sfx/trolley-snd-011-scenario-tension-bed.mp3` |
| SND-012 | Reveal waiting-room music | Version 4 | `masters/trolley-snd-012-reveal-waiting-room-music.wav` | `public/assets/audio/sfx/trolley-snd-012-reveal-waiting-room-music.mp3` |
| SND-014 | AI commentary arrival | Version 2 | `masters/trolley-snd-014-ai-commentary-arrival.wav` | `public/assets/audio/sfx/trolley-snd-014-ai-commentary-arrival.mp3` |
| SND-015 | Invitation sent | Version 2 | `masters/trolley-snd-015-invitation-sent.wav` | `public/assets/audio/sfx/trolley-snd-015-invitation-sent.mp3` |
| SND-016 | Comparison ready | Version 3 | `masters/trolley-snd-016-comparison-ready.wav` | `public/assets/audio/sfx/trolley-snd-016-comparison-ready.mp3` |
| SND-018 | Social Stakes tension bed | Version 11 | `masters/trolley-snd-018-social-stakes-tension-bed.wav` | `public/assets/audio/sfx/trolley-snd-018-social-stakes-tension-bed.mp3` |
| SND-022 | Title-screen trolley bells | Version 9 | `masters/trolley-snd-022-title-trolley-bells.wav` | `public/assets/audio/sfx/trolley-snd-022-title-trolley-bells.mp3` |

The untouched ElevenLabs responses and all rejected variations remain in the ignored `.sound-production/` run directory. Approved masters preserve the native 48 kHz, signed 16-bit PCM source. Peak normalization brings each approved master to approximately -1 dBFS; the in-game sound controller applies the quieter timer, warm-up, ambience, music, AI-loop, and interaction hierarchy.

SND-011 uses a one-second equal-power tail-to-head crossfade and has a 29-second edited loop. The music-model SND-018 uses the same one-second treatment and has a 17-second edited loop. SND-012 uses a 750-millisecond equal-power tail-to-head crossfade and has an 11.25-second edited loop. The controller adds restrained 350-millisecond fade-ins and 180-millisecond fade-outs around all continuous audio.
