import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) throw new Error("ELEVENLABS_API_KEY is required.");

const soundEffectsUrl = "https://api.elevenlabs.io/v1/sound-generation";
const requestedFormats = ["pcm_48000", "mp3_44100_192", "mp3_44100_128"];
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
    id: "SND-008",
    slug: "reveal-arrival",
    apiDurationSeconds: 0.8,
    finalDurationSeconds: 0.8,
    promptInfluence: 0.7,
    outputChannels: "preserve",
    loop: false,
    prompt: "A tense mechanical trolley system releases into an unexpectedly gentle reveal: a short pressure exhale, one soft brass-and-glass shimmer, and a clean warm landing. Elegant retro-futurist game transition with dry contrast, not comedy. Exact 0.8 seconds, stereo, short clean tail.",
    avoid: "No fanfare, applause, magical sparkle, choir, error sound, cartoon sting, or long reverb.",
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

const batchArgument = process.argv.find((argument) => argument.startsWith("--batch="));
const batchName = batchArgument?.slice("--batch=".length) ?? "first";
const batches = {
  first: firstBatchAssets,
  completion: completionBatchAssets,
};
const assets = batches[batchName];
if (!assets) throw new Error(`Unknown batch: ${batchName}. Use --batch=first or --batch=completion.`);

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

async function requestSound(asset, variation) {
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

const runTimestamp = new Date().toISOString();
for (const asset of assets) {
  const requestTextLength = `${asset.prompt} Avoid: ${asset.avoid}`.length;
  if (requestTextLength > 450) {
    throw new Error(`${asset.id} API prompt is ${requestTextLength} characters; maximum is 450.`);
  }
}
if (process.argv.includes("--dry-run")) {
  for (const asset of assets) {
    console.log(`${asset.id}: ${`${asset.prompt} Avoid: ${asset.avoid}`.length}/450 characters`);
  }
  process.exit(0);
}
const runId = `${runTimestamp.replaceAll(":", "-").replace(".", "-")}-phase1-${batchName}`;
const runDirectory = path.resolve(".sound-production", "runs", runId);
const rawDirectory = path.join(runDirectory, "raw");
const workingDirectory = path.join(runDirectory, "working-wav");
await mkdir(rawDirectory, { recursive: true });
await mkdir(workingDirectory, { recursive: true });

const manifest = {
  schemaVersion: 1,
  runId,
  startedAt: runTimestamp,
  endpoint: soundEffectsUrl,
  requestedFormats,
  variationsPerAsset,
  batchName,
  outputs: [],
};

for (const asset of assets) {
  for (let variation = 1; variation <= variationsPerAsset; variation += 1) {
    const variationLabel = String(variation).padStart(2, "0");
    process.stdout.write(`Generating ${asset.id} variation ${variation}/${variationsPerAsset}... `);
    const generated = await requestSound(asset, variation);
    const extension = extensionFor(generated.outputFormat, generated.contentType, generated.bytes);
    const baseName = `trolley_p1_${asset.id.toLowerCase()}_${asset.slug}_v${variationLabel}`;
    const sourcePath = path.join(rawDirectory, `${baseName}.${extension}`);
    const outputPath = path.join(workingDirectory, `${baseName}.wav`);
    await writeFile(sourcePath, generated.bytes);

    const sourceChannels = extension === "pcm"
      ? inferPcmChannels(generated.bytes.length, asset.apiDurationSeconds, 48_000)
      : undefined;
    await convertToWorkingWav({ sourcePath, outputPath, extension, sourceChannels, asset });

    const checksum = createHash("sha256").update(generated.bytes).digest("hex");
    manifest.outputs.push({
      assetId: asset.id,
      assetSlug: asset.slug,
      variation,
      modelId: generated.requestBody.model_id,
      prompt: generated.requestBody.text,
      apiDurationSeconds: asset.apiDurationSeconds,
      finalDurationSeconds: asset.finalDurationSeconds,
      promptInfluence: asset.promptInfluence,
      loop: asset.loop ?? false,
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
await writeFile(path.join(runDirectory, "review.md"), `# Trolley Phase 1 ${batchName} batch sound review\n\n${reviewMarkdown}\n`);

console.log(`Generated ${manifest.outputs.length} candidates.`);
console.log(`Review directory: ${runDirectory}`);
console.log(`Recorded character cost: ${manifest.totalCharacterCost}`);
