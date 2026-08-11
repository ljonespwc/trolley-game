import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) throw new Error("ELEVENLABS_API_KEY is required.");

const soundEffectsUrl = "https://api.elevenlabs.io/v1/sound-generation";
const musicUrl = "https://api.elevenlabs.io/v1/music";
const requestedFormats = ["pcm_48000", "mp3_48000_192", "mp3_44100_192", "mp3_44100_128"];
const variationsPerAsset = 3;

const firstBatchAssets = [
  {
    id: "SND-001",
    slug: "scenario-door-open",
    apiDurationSeconds: 1.6,
    finalDurationSeconds: 1.6,
    promptInfluence: 0.7,
    outputChannels: "preserve",
    prompt: "Massive futuristic chamber doors opening in an elegant retro trolley world. Heavy painted-metal panels unlock and slide through polished brass mechanisms, with hydraulic pressure, cable tension, a controlled low rumble, and one clean final stop. Cinematic stereo depth, refined not militaristic. Exact 1.6 seconds: immediate attack, strong middle, short clean tail.",
    avoid: "No alarms, weapons, explosions, voices, or long reverb.",
  },
  {
    id: "SND-002",
    slug: "standard-timer-tick",
    apiDurationSeconds: 0.5,
    finalDurationSeconds: 0.11,
    promptInfluence: 0.85,
    outputChannels: 1,
    prompt: "One precision timer click from a polished brass-and-glass control console. A restrained mechanical relay with a tiny dry wooden undertone, crisp attack, almost no resonance, neutral tension, and premium game-interface detail. The audible event ends within 0.11 seconds, followed by clean silence for the rest of the 0.5-second mono file. One event only.",
    avoid: "No chime, metronome, beep, reverb, double click, or bass hit.",
  },
  {
    id: "SND-005",
    slug: "option-selected",
    apiDurationSeconds: 0.5,
    finalDurationSeconds: 0.18,
    promptInfluence: 0.85,
    outputChannels: 1,
    prompt: "A compact polished-brass selector switch seats into position on a premium retro trolley console. Crisp tactile contact, tiny wooden-chassis resonance, warm mechanical finish, confident but reversible. The audible movement ends within 0.18 seconds, followed by clean silence for the rest of the 0.5-second mono file. One movement only.",
    avoid: "No keyboard, mouse, arcade coin, bubble pop, musical note, or heavy slam.",
  },
  {
    id: "SND-007",
    slug: "choice-locked",
    apiDurationSeconds: 0.58,
    finalDurationSeconds: 0.58,
    promptInfluence: 0.8,
    outputChannels: "preserve",
    prompt: "A substantial brass trolley switch locks decisively into place. Short lever travel, layered metal catches, one solid final latch, faint cable tension releasing, and premium cinematic mechanical detail. Exact duration 0.58 seconds. Narrow stereo. Weighty and final without being violent.",
    avoid: "No gun, vault door, explosion, buzzer, triumphant chord, horror, or bass hit.",
  },
  {
    id: "SND-009",
    slug: "next-dilemma-trolley-bell",
    apiDurationSeconds: 0.85,
    finalDurationSeconds: 0.85,
    promptInfluence: 0.8,
    outputChannels: "preserve",
    prompt: "One elegant vintage San Francisco-style trolley bell strike, recorded close inside polished brass. Warm clear attack, compact metallic bloom, restrained nostalgia, and premium cinematic detail. Exact duration 0.85 seconds. Narrow stereo. One strike only, with no vehicle ambience.",
    avoid: "No bicycle, school, ship, church, or sleigh bell; no repeated ring or long echo.",
  },
];

const completionBatchAssets = [
  {
    id: "SND-003",
    slug: "urgent-timer-tick",
    apiDurationSeconds: 0.5,
    finalDurationSeconds: 0.13,
    promptInfluence: 0.85,
    outputChannels: 1,
    loop: false,
    prompt: "One sharper urgent variation of a polished brass mechanical timer relay. Tight metallic click, brighter transient, faint spring tension, short controlled body, premium game-interface detail. The event ends within 0.13 seconds, followed by silence for the rest of the 0.5-second mono file. One event only; urgent but not alarming.",
    avoid: "No siren, beep, heartbeat, ticking bomb, voice, distortion, reverb, or multiple clicks.",
  },
  {
    id: "SND-004",
    slug: "overtime-threshold",
    apiDurationSeconds: 0.9,
    finalDurationSeconds: 0.9,
    promptInfluence: 0.75,
    outputChannels: "preserve",
    loop: false,
    prompt: "A restrained mechanical timer reaches zero in a retro-futurist trolley control room. One low brass relay drops, a glass indicator warms from yellow to red, and a soft electrical tone settles underneath. Firm and tense, not a failure. Exact 0.9 seconds, narrow stereo, clean ending.",
    avoid: "No buzzer, game-over sting, alarm, explosion, comedy, voice, or horror.",
  },
  {
    id: "SND-006",
    slug: "selection-changed",
    apiDurationSeconds: 0.5,
    finalDurationSeconds: 0.22,
    promptInfluence: 0.85,
    outputChannels: 1,
    loop: false,
    prompt: "A polished mechanical selector glides out of one notch and seats into the neighboring notch. Two-part tactile movement, brushed metal and brass, slight spring return, compact premium game-interface detail. The movement ends within 0.22 seconds, followed by silence for the rest of the 0.5-second mono file. Neutral and reversible.",
    avoid: "No error beep, wrong-answer cue, comedy, coin, long scrape, or heavy impact.",
  },
  {
    id: "SND-010",
    slug: "ai-checkpoint-processing",
    apiDurationSeconds: 5,
    finalDurationSeconds: 5,
    promptInfluence: 0.6,
    outputChannels: "preserve",
    loop: true,
    prompt: "Warm analog-electronic calculation inside a retro-futurist trolley console: soft glass pulses, low relays, subtle tape synth movement, patient forward motion, intelligent and slightly uncanny but friendly. Exact seamless 5-second stereo loop. Matching start and end; no intro, cadence, fade, final accent, or crossing reverb tail.",
    avoid: "No computer beeps, modem, typing, robot voice, cyberpunk alarm, riser, melody, or obvious reset.",
  },
];

const phase2BatchAssets = [
  {
    id: "SND-012",
    slug: "reveal-waiting-room-music",
    tool: "music",
    apiDurationSeconds: 12,
    finalDurationSeconds: 12,
    outputChannels: "preserve",
    loop: "local-edit",
    prompt: "An entirely original light mid-century waiting-room lounge instrumental with early-1960s spirit. Soft brushed drums, muted upright bass, gentle vibraphone, tiny clean electric-piano chords, restrained easy-listening warmth, pleasant and slightly surreal after a tense moral dilemma. No vocals, no memorable lead melody, no jazz solo, no comedy, no bossa nova, no dramatic strings, and no triumphant ending. Exactly 12 seconds, stereo, already inside the groove, with stable harmony, rhythm, texture, and level suitable for a seamless local loop edit.",
  },
  {
    id: "SND-011",
    slug: "scenario-tension-bed",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.45,
    outputChannels: "preserve",
    loop: true,
    prompt: "Restrained mechanical ambience inside a moving retro trolley chamber: distant cable tension, muted rail vibration, soft air pressure, deep wooden resonance, occasional brass movement, and tonal navy-dark atmosphere. Quiet enough to read over. Exact seamless 30-second stereo loop; matching start and end, no intro, ending, fade, or crossing tail.",
    avoid: "No melody, heartbeat, horror, horn, clatter, crowd, traffic, ticking, sudden event, or boom.",
  },
  {
    id: "SND-014",
    slug: "ai-commentary-arrival",
    tool: "sound-effects",
    apiDurationSeconds: 0.78,
    finalDurationSeconds: 0.78,
    promptInfluence: 0.75,
    outputChannels: "preserve",
    loop: false,
    prompt: "A small warm analog-AI observation arrives: one soft glass tone, a subtle brass relay, and a quiet paper-card settling gesture. Thoughtful, understated, lightly curious, premium retro-futurist interface sound. Exact duration 0.78 seconds, narrow stereo, clean ending.",
    avoid: "No notification ping, sparkle, email alert, robot beep, success jingle, speech, or bright app chime.",
  },
  {
    id: "SND-015",
    slug: "invitation-sent",
    tool: "sound-effects",
    apiDurationSeconds: 0.62,
    finalDurationSeconds: 0.62,
    promptInfluence: 0.75,
    outputChannels: "preserve",
    loop: false,
    prompt: "A private invitation card is mechanically stamped and placed into a brass outgoing tray. Short paper movement, one soft metal stamp, restrained warm confirmation, premium tactile game-interface sound. Exact duration 0.62 seconds, narrow stereo, clean ending.",
    avoid: "No email swoosh, airplane, cash register, fanfare, delivered-message ding, voice, or sparkle.",
  },
  {
    id: "SND-016",
    slug: "comparison-ready",
    tool: "sound-effects",
    apiDurationSeconds: 1.25,
    finalDurationSeconds: 1.25,
    promptInfluence: 0.7,
    outputChannels: "preserve",
    loop: false,
    prompt: "Two independent brass-and-glass mechanisms settle side by side, first one then the other, followed by a warm neutral shared tone. A private comparison is ready. Curious and satisfying, not romantic, competitive, or judgmental. Exact duration 1.25 seconds, restrained left-right stereo, clean ending.",
    avoid: "No compatibility score, romance, versus sting, winner sound, applause, heartbeat, rivalry, or sentimentality.",
  },
];

const phase2AltBatchAssets = [
  {
    id: "SND-012",
    slug: "reveal-waiting-room-music",
    tool: "music",
    apiDurationSeconds: 12,
    finalDurationSeconds: 12,
    outputChannels: "preserve",
    loop: "local-edit",
    variationOffset: 3,
    variants: [
      {
        prompt: "An entirely original, sparse 1950s television-commercial time-passing cue for someone cheerfully waiting. Two instruments only: muted vibraphone and very soft brushed snare. A simple airy bouncing figure, mildly cheesy and charming, light and unhurried. No bass, piano, brass, strings, full drum kit, vocals, solo, flourish, or triumphant ending. Exactly 12 seconds, stereo, already inside the groove, stable enough for a seamless local loop edit.",
      },
      {
        prompt: "An entirely original, sparse early-1960s commercial waiting interlude suggesting that time is passing. Two instruments only: light pizzicato strings and a gentle wooden tick-block that is musical, not a clock. Breezy, playful, knowingly corny, and very simple. No bass, piano, brass, vibraphone, full drums, vocals, solo, flourish, or ending cadence. Exactly 12 seconds, stereo, already in motion, stable enough for a seamless local loop edit.",
      },
      {
        prompt: "An entirely original, minimal 1950s advertising cue for a pleasant little wait while time passes. Two instruments only: small marimba and soft brushed hand percussion. Light, airy, gently bouncy, charmingly cheesy, with a tiny repeating figure and lots of space. No bass, piano, brass, strings, full drums, vocals, solo, flourish, or triumphant ending. Exactly 12 seconds, stereo, already inside the pattern, stable enough for a seamless local loop edit.",
      },
    ],
  },
  {
    id: "SND-011",
    slug: "scenario-tension-bed",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.5,
    outputChannels: "preserve",
    loop: true,
    variationOffset: 3,
    avoid: "No melody, heartbeat, horror, alarm, horn, crowd, traffic, ticking, sudden hit, or cinematic boom.",
    variants: [
      {
        prompt: "Slightly ominous mechanical ambience inside a moving retro trolley chamber. Audible cable tension, low rail vibration, compressed air, dark wooden resonance, and restrained brass strain. Present but quiet enough to read over. Exact seamless 30-second stereo loop with matching start and end, no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Clearly ominous but non-horror ambience inside a retro trolley control chamber. More audible low rail rumble, strained cables, deep wood resonance, soft pressure groans, and distant brass stress. Tense beneath reading, never startling. Exact seamless 30-second stereo loop with matching start and end, no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Dark retro trolley tension ambience without horror. Deep cable strain, low carriage rumble, compressed air, wooden creaks, and controlled metal stress. Ominous and consequential but background-safe for reading. Exact seamless 30-second stereo loop; matching start and end, no intro, ending, fade, or crossing tail.",
      },
    ],
  },
];

const phase3BatchAssets = [
  {
    id: "SND-018",
    slug: "social-stakes-tension-bed",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.5,
    outputChannels: "preserve",
    loop: true,
    avoid: "No melody, voices, crowd, heartbeat, horror, dark drone, alarm, ticking, comedy, sudden event, or boom.",
    variants: [
      {
        prompt: "Serious, restrained ambience inside an elegant moving trolley carriage. Soft rail movement, quiet cable tension, warm wood, polished brass, muted air pressure, and faint unease. Social pressure rather than physical danger. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Quiet social tension in a refined retro trolley salon. Low carriage hum, subtle glass and brass resonance, restrained wood, soft cable vibration, and expectant air. Thoughtful and uncomfortable, never threatening. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Understated ambience for a difficult choice about trust, money, or loyalty inside a vintage trolley. Gentle rail vibration, close wood, light brass movement, soft air pressure, and neutral unease. Serious and human, never ominous. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
    ],
  },
  {
    id: "SND-021",
    slug: "title-screen-atmosphere",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.45,
    outputChannels: "preserve",
    loop: true,
    avoid: "No melody, music, bell, horn, voices, traffic, birds, alarm, horror, dramatic swell, or sudden event.",
    variants: [
      {
        prompt: "Inviting atmosphere on a steep coastal city hill beside a vintage trolley. Warm breeze, distant cable movement, subtle overhead-wire resonance, soft wood and brass, and spacious nostalgic air. Curious and consequential, not tense. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Quiet retro trolley-world atmosphere at the top of a hill. Gentle wind, polished brass resonance, faint cable machinery, restrained rail vibration, distant city air, and warm space. Nostalgic, intriguing, calm, and expectant. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Refined atmosphere for a cinematic trolley-game title screen. Soft coastal air, low cable hum, subtle wooden carriage settling, delicate metal and glass, and broad city depth. Welcoming, thoughtful, and reminiscent of a premium late-1990s game menu. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
    ],
  },
];

const phase3AltBatchAssets = [
  {
    id: "SND-018",
    slug: "social-stakes-tension-bed",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.55,
    outputChannels: "preserve",
    loop: true,
    variationOffset: 3,
    avoid: "No trolley, carriage, rail, machinery, beat, pulse, ticking, rhythm, melody, voices, horror, hiss, or sudden event.",
    variants: [
      {
        prompt: "Sparse atmosphere in a quiet elegant room before a difficult private conversation. Warm wood, faint glass, soft fabric, restrained depth, and low human unease. Serious but not ominous, with no repeating pattern. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Quiet social tension in a refined private interior. Subtle wood settling, delicate glass, distant room depth, and a nearly still atmosphere. Uncomfortable and thoughtful without danger. Slow nonperiodic movement only. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
      {
        prompt: "Restrained ambience for choices about trust, money, loyalty, and ambition. Soft warm room tone, occasional wood and glass, broad stillness, and neutral unease. Serious and human, never threatening. No periodic motion. Exact seamless 30-second stereo loop; no intro, ending, fade, or crossing tail.",
      },
    ],
  },
  {
    id: "SND-021",
    slug: "title-screen-atmosphere",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.55,
    outputChannels: "preserve",
    loop: true,
    variationOffset: 3,
    avoid: "No music, traffic, crowd, voices, siren, horn, loud wind, white noise, hiss, machinery, swell, or ominous tone.",
    variants: [
      {
        prompt: "A clean sunny summer morning on a peaceful San Francisco hill. A few gentle songbirds, light leaves moving softly, warm open air, and one distant vintage trolley ding-ding near the middle. Bright, welcoming, and natural with lots of quiet space. Exact seamless 30-second stereo loop; no obvious start, ending, or fade.",
      },
      {
        prompt: "A lovely clear summer day overlooking a quiet city hill. Sparse cheerful birds in the distance, very soft leafy movement, clean calm air, and one restrained faraway cable-car ding-ding. Light, friendly, spacious, and free of background wash. Exact seamless 30-second stereo loop; no obvious start, ending, or fade.",
      },
      {
        prompt: "A bright relaxed afternoon on a coastal city hillside. Two or three distant birds sing occasionally, leaves stir gently, and a vintage trolley gives one soft faraway ding-ding. Clean close silence between details, sunny and inviting rather than busy. Exact seamless 30-second stereo loop; no obvious start, ending, or fade.",
      },
    ],
  },
];

const titleArrivalBatchAssets = [
  {
    id: "SND-022",
    slug: "title-trolley-arrival",
    tool: "sound-effects",
    apiDurationSeconds: 4.8,
    finalDurationSeconds: 4.8,
    promptInfluence: 0.78,
    outputChannels: "preserve",
    loop: false,
    variationOffset: 0,
    avoid: "No horn, whistle, siren, bicycle or church bell, traffic, crowd, music, cartoon ding, screech, crash, engine, or long reverb.",
    variants: [
      {
        prompt: "An authentic vintage San Francisco cable car approaches uphill. Four clear brass trolley-bell strikes start distant and grow naturally closer, with restrained wooden car and wheel movement beneath. Ding, ding, ding-ding. Welcoming, not urgent. Exact 4.8 seconds, stereo, clean short tail.",
      },
      {
        prompt: "A real vintage cable car rolls toward the listener on a hill. The gripman rings an authentic brass trolley bell in two measured pairs, first distant and then closer. Gentle track and wooden chassis approach beneath, refined and inviting. Exact 4.8 seconds, stereo, clean short tail.",
      },
      {
        prompt: "An approaching historic San Francisco trolley gives several authentic brass bell strikes. Three spaced dings become a closer double ding while subtle wheels and wood gain presence. Warm, nostalgic, and inviting, never alarming. Exact 4.8 seconds, stereo, clean short tail.",
      },
    ],
  },
];

const cleanTitleBellBatchAssets = [
  {
    id: "SND-022",
    slug: "title-trolley-bells",
    tool: "sound-effects",
    apiDurationSeconds: 3.2,
    finalDurationSeconds: 3.2,
    promptInfluence: 0.9,
    outputChannels: "preserve",
    loop: false,
    variationOffset: 3,
    avoid: "No vehicle, wheels, rails, screech, motor, wind, room tone, ambience, noise, hiss, crowd, traffic, music, horn, voice, or fourth sound.",
    variants: [
      {
        prompt: "Exactly three isolated rings from an authentic vintage San Francisco trolley bell: ding, ding, ding. Clean brass tone in silence, evenly spaced, warm attack, compact decay. Bell only, with silence before, beneath, and after it. Exact 3.2 seconds, narrow stereo.",
      },
      {
        prompt: "Exactly three clean strikes of an authentic brass cable-car bell: ding-ding, short pause, ding. Bright vintage trolley tone, crisp attack, compact decay, recorded in silence. Bell only, with silence before, beneath, and after it. Exact 3.2 seconds, narrow stereo.",
      },
      {
        prompt: "Exactly three isolated trolley-bell rings: one ding, brief pause, then ding-ding. Rich brass San Francisco cable-car bell, warm attack, short controlled decay, perfectly clean silent recording. Bell only, with silence before, beneath, and after it. Exact 3.2 seconds, narrow stereo.",
      },
    ],
  },
];

const lowSocialTensionBatchAssets = [
  {
    id: "SND-018",
    slug: "social-stakes-tension-bed",
    tool: "sound-effects",
    apiDurationSeconds: 30,
    finalDurationSeconds: 30,
    promptInfluence: 0.65,
    outputChannels: "preserve",
    loop: true,
    variationOffset: 6,
    avoid: "No hiss, white noise, air wash, shimmer, glass, bells, pulse, beat, ticking, trolley, machinery, melody, voices, horror, or sudden event.",
    variants: [
      {
        prompt: "Low warm ambience in a quiet room before a difficult conversation. Dark wood resonance, muted fabric, low room depth, and restrained unease. Smooth lower tones only, serious but not ominous, with no repeating motion. Exact seamless 30-second stereo loop; no intro, ending, or fade.",
      },
      {
        prompt: "Subdued low-toned atmosphere for choices about trust and loyalty. Warm wood, soft upholstered room depth, and slow nonperiodic low-mid movement. Calm, socially uncomfortable, never threatening, with no bright texture. Exact seamless 30-second stereo loop; no intro, ending, or fade.",
      },
      {
        prompt: "Quiet low and mid-low ambience for choices about money, privacy, loyalty, and ambition. Warm room resonance, muted wood, broad stillness, and neutral unease. Thoughtful rather than ominous, with no bright layer or repeating pattern. Exact seamless 30-second stereo loop; no intro, ending, or fade.",
      },
    ],
  },
];

const largeBrassTitleBellBatchAssets = [
  {
    id: "SND-022",
    slug: "title-trolley-bells",
    tool: "sound-effects",
    apiDurationSeconds: 2.6,
    finalDurationSeconds: 2.6,
    promptInfluence: 0.95,
    outputChannels: "preserve",
    loop: false,
    variationOffset: 6,
    avoid: "No sleigh bell, jingle bell, bicycle bell, desk bell, church bell, chime, sparkle, hiss, room tone, ambience, vehicle, rails, wheels, wind, music, or fourth strike.",
    variants: [
      {
        prompt: "Exactly three short strikes of a large authentic brass trolley bell. Heavy warm metal body, firm mechanical clapper, low rich clang, compact decay. Three evenly spaced rings, dry close recording in complete silence.",
      },
      {
        prompt: "Exactly three dry rings from a large vintage brass streetcar bell: one strong low clang, a short pause, then a closer pair. Substantial trolley metal, warm weight, short decay, complete silence underneath.",
      },
      {
        prompt: "Exactly three compact strikes of a heavy polished-brass trolley bell: a measured pair, brief pause, then one final ring. Authentic streetcar clapper, full lower brass tone, dry silent recording.",
      },
    ],
  },
];

const cinematicSocialTensionBatchAssets = [
  {
    id: "SND-018",
    slug: "social-stakes-tension-bed",
    tool: "music",
    apiDurationSeconds: 18,
    finalDurationSeconds: 18,
    outputChannels: "preserve",
    loop: "local-edit",
    variationOffset: 9,
    variants: [
      {
        prompt: "An entirely original, sparse cinematic suspense underscore for walking slowly through a dim house, adapted for a difficult social choice rather than physical danger. Acoustic low cellos and warm bass clarinet only, gently shifting between two restrained harmonies with long soft notes and plenty of silence. Deep, smooth, and quietly uneasy, never frightening. No synths, drones, electrical hum, buzz, hiss, white noise, screech, high strings, percussion, pulse, beat, ticking, melody, flourish, impact, or ending cadence. Exactly 18 seconds, stereo, stable texture and level suitable for a seamless local loop edit.",
      },
      {
        prompt: "An entirely original low acoustic film underscore for a private conversation where something feels slightly wrong. Sparse felt-piano bass resonances and a very soft bowed contrabass, with slow irregular movement and open quiet space. Deep-pitched, smooth, thoughtful, and socially tense without horror or threat. No synth pad, continuous drone, electrical tone, buzz, hiss, white noise, screech, high notes, percussion, pulse, beat, ticking, melody, rise, hit, or final chord. Exactly 18 seconds, stereo, stable texture and level suitable for a seamless local loop edit.",
      },
      {
        prompt: "An entirely original restrained cinematic underscore for a hard choice about loyalty, money, or trust. Mellow bassoon, muted low viola, and soft cello create slow nonperiodic harmonic movement in the lower register. Warm, shadowed, and mildly suspenseful like exploring a dark quiet room, but human and never ominous. No electronics, synth drone, hum, buzz, hiss, white noise, screech, high strings, percussion, pulse, beat, ticking, melody, swell, accent, or ending cadence. Exactly 18 seconds, stereo, stable texture and level suitable for a seamless local loop edit.",
      },
    ],
  },
];

const batchArgument = process.argv.find((argument) => argument.startsWith("--batch="));
const batchName = batchArgument?.slice("--batch=".length) ?? "first";
const batches = {
  first: firstBatchAssets,
  completion: completionBatchAssets,
  phase2: phase2BatchAssets,
  "phase2-alt": phase2AltBatchAssets,
  phase3: phase3BatchAssets,
  "phase3-alt": phase3AltBatchAssets,
  "phase3-title": titleArrivalBatchAssets,
  "phase3-title-clean": cleanTitleBellBatchAssets,
  "phase3-social-low": lowSocialTensionBatchAssets,
  "phase3-title-brass": largeBrassTitleBellBatchAssets,
  "phase3-social-cinematic": cinematicSocialTensionBatchAssets,
};
const selectedBatch = batches[batchName];
if (!selectedBatch) throw new Error(`Unknown batch: ${batchName}. Use --batch=first, --batch=completion, --batch=phase2, --batch=phase2-alt, --batch=phase3, --batch=phase3-alt, --batch=phase3-title, --batch=phase3-title-clean, --batch=phase3-social-low, --batch=phase3-title-brass, or --batch=phase3-social-cinematic.`);
const assetArgument = process.argv.find((argument) => argument.startsWith("--asset="));
const assetId = assetArgument?.slice("--asset=".length).toUpperCase();
const assets = assetId ? selectedBatch.filter((asset) => asset.id === assetId) : selectedBatch;
if (assets.length === 0) throw new Error(`Asset ${assetId} is not part of the ${batchName} batch.`);

function safeError(responseText, status) {
  try {
    const parsed = JSON.parse(responseText);
    const detail = parsed.detail ?? parsed;
    return `${status} ${detail.status ?? "request_failed"}: ${detail.message ?? "ElevenLabs rejected the request."}`;
  } catch {
    return `${status} ElevenLabs rejected the request.`;
  }
}

function extensionFor(format, contentType, bytes) {
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF") return "wav";
  if (format.startsWith("pcm_")) return "pcm";
  if (contentType.includes("mpeg") || format.startsWith("mp3_")) return "mp3";
  return "bin";
}

function inferPcmChannels(byteLength, durationSeconds, sampleRate) {
  const bytesPerChannel = durationSeconds * sampleRate * 2;
  const monoDistance = Math.abs(byteLength - bytesPerChannel);
  const stereoDistance = Math.abs(byteLength - bytesPerChannel * 2);
  return stereoDistance < monoDistance ? 2 : 1;
}

async function convertToWorkingWav({ sourcePath, outputPath, extension, sourceChannels, asset }) {
  const inputArguments = extension === "pcm"
    ? ["-f", "s16le", "-ar", "48000", "-ac", String(sourceChannels), "-i", sourcePath]
    : ["-i", sourcePath];
  const outputArguments = ["-ar", "48000", "-c:a", "pcm_s16le"];
  if (asset.outputChannels !== "preserve") outputArguments.push("-ac", String(asset.outputChannels));

  if (asset.finalDurationSeconds < asset.apiDurationSeconds) {
    const fadeDuration = Math.min(0.006, asset.finalDurationSeconds / 5);
    const fadeStart = Math.max(0, asset.finalDurationSeconds - fadeDuration);
    outputArguments.push(
      "-t",
      String(asset.finalDurationSeconds),
      "-af",
      `afade=t=out:st=${fadeStart.toFixed(4)}:d=${fadeDuration.toFixed(4)}`,
    );
  }

  await execFileAsync("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    ...inputArguments,
    ...outputArguments,
    outputPath,
  ]);
}

async function requestSoundEffect(asset, variation) {
  const requestBody = {
    text: `${asset.prompt} Avoid: ${asset.avoid}`,
    model_id: "eleven_text_to_sound_v2",
    duration_seconds: asset.apiDurationSeconds,
    prompt_influence: asset.promptInfluence,
    loop: asset.loop ?? false,
  };

  let lastError = "No supported output format was accepted.";
  for (const outputFormat of requestedFormats) {
    const response = await fetch(`${soundEffectsUrl}?output_format=${outputFormat}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      return {
        bytes: Buffer.from(await response.arrayBuffer()),
        characterCost: response.headers.get("character-cost"),
        contentType: response.headers.get("content-type") ?? "application/octet-stream",
        outputFormat,
        requestBody,
      };
    }

    const responseText = await response.text();
    lastError = safeError(responseText, response.status);
    const mayTryLowerFormat = [400, 402, 403, 422].includes(response.status);
    if (!mayTryLowerFormat) throw new Error(`${asset.id} v${variation}: ${lastError}`);
  }

  throw new Error(`${asset.id} v${variation}: ${lastError}`);
}

async function requestMusic(asset, variation) {
  const requestBody = {
    prompt: asset.prompt,
    model_id: "music_v2",
    music_length_ms: Math.round(asset.apiDurationSeconds * 1_000),
    force_instrumental: true,
  };

  let lastError = "No supported output format was accepted.";
  for (const outputFormat of requestedFormats) {
    const response = await fetch(`${musicUrl}?output_format=${outputFormat}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      return {
        bytes: Buffer.from(await response.arrayBuffer()),
        characterCost: response.headers.get("character-cost"),
        contentType: response.headers.get("content-type") ?? "application/octet-stream",
        endpoint: musicUrl,
        outputFormat,
        requestBody,
      };
    }

    const responseText = await response.text();
    lastError = safeError(responseText, response.status);
    const mayTryLowerFormat = [400, 402, 403, 422].includes(response.status);
    if (!mayTryLowerFormat) throw new Error(`${asset.id} v${variation}: ${lastError}`);
  }

  throw new Error(`${asset.id} v${variation}: ${lastError}`);
}

async function requestAsset(asset, variation) {
  const generated = asset.tool === "music"
    ? await requestMusic(asset, variation)
    : await requestSoundEffect(asset, variation);
  return {
    endpoint: generated.endpoint ?? soundEffectsUrl,
    ...generated,
  };
}

function resolveVariation(asset, variationIndex) {
  const variant = asset.variants?.[variationIndex - 1];
  return variant ? { ...asset, ...variant, variants: undefined } : asset;
}

const runTimestamp = new Date().toISOString();
for (const asset of assets) {
  for (let variationIndex = 1; variationIndex <= variationsPerAsset; variationIndex += 1) {
    const variationAsset = resolveVariation(asset, variationIndex);
    const requestText = variationAsset.tool === "music"
      ? variationAsset.prompt
      : `${variationAsset.prompt} Avoid: ${variationAsset.avoid}`;
    const maximumLength = variationAsset.tool === "music" ? 4_100 : 450;
    if (requestText.length > maximumLength) {
      throw new Error(`${asset.id} variation ${variationIndex} API prompt is ${requestText.length} characters; maximum is ${maximumLength}.`);
    }
  }
}
if (process.argv.includes("--dry-run")) {
  for (const asset of assets) {
    for (let variationIndex = 1; variationIndex <= variationsPerAsset; variationIndex += 1) {
      const variationAsset = resolveVariation(asset, variationIndex);
      const variationNumber = (asset.variationOffset ?? 0) + variationIndex;
      const requestText = variationAsset.tool === "music"
        ? variationAsset.prompt
        : `${variationAsset.prompt} Avoid: ${variationAsset.avoid}`;
      const maximumLength = variationAsset.tool === "music" ? 4_100 : 450;
      console.log(`${asset.id} v${variationNumber}: ${requestText.length}/${maximumLength} characters via ${variationAsset.tool ?? "sound-effects"}`);
    }
  }
  process.exit(0);
}
const phaseName = batchName.startsWith("phase3")
  ? "phase3"
  : batchName.startsWith("phase2") ? "phase2" : "phase1";
const runId = `${runTimestamp.replaceAll(":", "-").replace(".", "-")}-${phaseName}-${batchName}`;
const runDirectory = path.resolve(".sound-production", "runs", runId);
const rawDirectory = path.join(runDirectory, "raw");
const workingDirectory = path.join(runDirectory, "working-wav");
await mkdir(rawDirectory, { recursive: true });
await mkdir(workingDirectory, { recursive: true });

const manifest = {
  schemaVersion: 1,
  runId,
  startedAt: runTimestamp,
  endpoints: [...new Set(assets.map((asset) => asset.tool === "music" ? musicUrl : soundEffectsUrl))],
  requestedFormats,
  variationsPerAsset,
  batchName,
  outputs: [],
};

for (const asset of assets) {
  for (let variationIndex = 1; variationIndex <= variationsPerAsset; variationIndex += 1) {
    const variation = (asset.variationOffset ?? 0) + variationIndex;
    const variationAsset = resolveVariation(asset, variationIndex);
    const variationLabel = String(variation).padStart(2, "0");
    process.stdout.write(`Generating ${asset.id} variation ${variation} (${variationIndex}/${variationsPerAsset})... `);
    const generated = await requestAsset(variationAsset, variation);
    const extension = extensionFor(generated.outputFormat, generated.contentType, generated.bytes);
    const phaseCode = phaseName === "phase3" ? "p3" : phaseName === "phase2" ? "p2" : "p1";
    const baseName = `trolley_${phaseCode}_${asset.id.toLowerCase()}_${asset.slug}_v${variationLabel}`;
    const sourcePath = path.join(rawDirectory, `${baseName}.${extension}`);
    const outputPath = path.join(workingDirectory, `${baseName}.wav`);
    await writeFile(sourcePath, generated.bytes);

    const sourceChannels = extension === "pcm"
      ? inferPcmChannels(generated.bytes.length, variationAsset.apiDurationSeconds, 48_000)
      : undefined;
    await convertToWorkingWav({ sourcePath, outputPath, extension, sourceChannels, asset: variationAsset });

    const checksum = createHash("sha256").update(generated.bytes).digest("hex");
    manifest.outputs.push({
      assetId: asset.id,
      assetSlug: asset.slug,
      variation,
      endpoint: generated.endpoint,
      modelId: generated.requestBody.model_id,
      prompt: generated.requestBody.text ?? generated.requestBody.prompt,
      apiDurationSeconds: variationAsset.apiDurationSeconds,
      finalDurationSeconds: variationAsset.finalDurationSeconds,
      promptInfluence: variationAsset.promptInfluence ?? null,
      loop: variationAsset.loop ?? false,
      requestedOutputFormat: generated.outputFormat,
      returnedContentType: generated.contentType,
      sourceChannels: sourceChannels ?? "encoded-in-source",
      characterCost: generated.characterCost,
      sourcePath,
      workingWavPath: outputPath,
      sourceSha256: checksum,
      reviewStatus: "unreviewed",
      reviewerNote: "",
    });
    await writeFile(path.join(runDirectory, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log("done");
  }
}

manifest.completedAt = new Date().toISOString();
manifest.successfulGenerationCount = manifest.outputs.length;
manifest.totalCharacterCost = manifest.outputs.reduce((sum, output) => {
  const cost = Number(output.characterCost);
  return Number.isFinite(cost) ? sum + cost : sum;
}, 0);
await writeFile(path.join(runDirectory, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const reviewMarkdown = assets.map((asset) => {
  const candidates = manifest.outputs
    .filter((output) => output.assetId === asset.id)
    .map((output) => `- Variation ${output.variation}: ${output.workingWavPath}`)
    .join("\n");
  return `## ${asset.id} — ${asset.slug}\n\n${candidates}`;
}).join("\n\n");
await writeFile(path.join(runDirectory, "review.md"), `# Trolley ${phaseName} ${batchName} batch sound review\n\n${reviewMarkdown}\n`);

console.log(`Generated ${manifest.outputs.length} candidates.`);
console.log(`Review directory: ${runDirectory}`);
console.log(`Recorded character cost: ${manifest.totalCharacterCost}`);
