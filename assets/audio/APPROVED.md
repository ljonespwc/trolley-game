# Approved Trolley audio

This directory contains the edited masters selected for the first in-game sound pass.

| ID | Event | Selected source | Master | Browser asset |
|---|---|---|---|---|
| SND-001 | Scenario doors opening | Version 2 | `masters/trolley-snd-001-scenario-door-open.wav` | `public/assets/audio/sfx/trolley-snd-001-scenario-door-open.mp3` |
| SND-002 | Standard timer tick | Version 1 | `masters/trolley-snd-002-standard-timer-tick.wav` | `public/assets/audio/sfx/trolley-snd-002-standard-timer-tick.mp3` |
| SND-005 | Option selected | Version 3 | `masters/trolley-snd-005-option-selected.wav` | `public/assets/audio/sfx/trolley-snd-005-option-selected.mp3` |
| SND-007 | Choice locked | Version 2 | `masters/trolley-snd-007-choice-locked.wav` | `public/assets/audio/sfx/trolley-snd-007-choice-locked.mp3` |
| SND-009 | Next-dilemma trolley bell | Version 1 | `masters/trolley-snd-009-next-dilemma-trolley-bell.wav` | `public/assets/audio/sfx/trolley-snd-009-next-dilemma-trolley-bell.mp3` |

The untouched ElevenLabs responses and all rejected variations remain in the ignored `.sound-production/` run directory. Approved masters preserve the native 48 kHz, signed 16-bit PCM source. Peak normalization brings each approved master to approximately -1 dBFS; the in-game sound controller applies the quieter timer and interaction hierarchy.
