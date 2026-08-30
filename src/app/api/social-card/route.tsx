import { ImageResponse } from "next/og";

export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 } as const;

const FINDINGS_IMAGES = [
  "/assets/scenarios/review/ss01-wallet-1c-v1.png",
  "/assets/scenarios/review/hs07-lifeboat-7b-v1.png",
  "/assets/scenarios/review/hs03-friend-five-1a-v1.png",
  "/assets/scenarios/review/hs02-doctor-3a-v2.png",
] as const;

const MODEL_PROFILES = [
  { company: "ANTHROPIC", model: "CLAUDE", color: "#dfa18d", foreground: "#231b18" },
  { company: "OPENAI", model: "GPT", color: "#dec050", foreground: "#211c0d" },
  { company: "GOOGLE", model: "GEMINI", color: "#75b6df", foreground: "#102332" },
  { company: "XAI", model: "GROK", color: "#171a18", foreground: "#f3eee4" },
] as const;

function cleanText(value: string | null, fallback: string, maxLength: number) {
  const text = value?.trim().replace(/\s+/g, " ") || fallback;
  return text.slice(0, maxLength);
}

function safeImageUrl(value: string | null, requestUrl: string) {
  if (!value?.startsWith("/assets/")) return null;
  return new URL(value, requestUrl).toString();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const theme = url.searchParams.get("theme") === "study" ? "study" : "game";
  const title = cleanText(url.searchParams.get("title"), "Trolley Game", 150);
  const kicker = cleanText(
    url.searchParams.get("kicker"),
    theme === "study" ? "THE TROLLEY GAME AI STUDY" : "TROLLEY GAME",
    70,
  );
  const imageUrl = safeImageUrl(url.searchParams.get("image"), request.url);
  const visual = url.searchParams.get("visual");
  const hasFindingsOverview = visual === "findings-overview";
  const hasMoralProfile = visual === "moral-profile";
  const hasVisual = Boolean(imageUrl || hasFindingsOverview || hasMoralProfile);
  const findingsImageUrls = FINDINGS_IMAGES.map((image) => new URL(image, request.url).toString());
  const study = theme === "study";
  const background = study ? "#f3eee4" : "#111a2f";
  const foreground = study ? "#171816" : "#fff8ee";
  const accent = study ? "#b84934" : "#ff6f61";

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background,
          color: foreground,
          display: "flex",
          height: "100%",
          overflow: "hidden",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            background: accent,
            display: "flex",
            height: "100%",
            left: 0,
            position: "absolute",
            top: 0,
            width: 18,
          }}
        />
        {imageUrl ? (
          <div style={{ display: "flex", height: "100%", position: "absolute", right: 0, top: 0, width: study ? "36%" : "43%" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={imageUrl} style={{ height: "100%", objectFit: "cover", width: "100%" }} />
            <div
              style={{
                background: study
                  ? "linear-gradient(90deg, #f3eee4 0%, rgba(243,238,228,.18) 43%, rgba(243,238,228,.04) 100%)"
                  : "linear-gradient(90deg, #111a2f 0%, rgba(17,26,47,.35) 45%, rgba(17,26,47,.08) 100%)",
                display: "flex",
                height: "100%",
                left: 0,
                position: "absolute",
                top: 0,
                width: "100%",
              }}
            />
          </div>
        ) : hasFindingsOverview ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              height: "100%",
              position: "absolute",
              right: 0,
              top: 0,
              width: "36%",
            }}
          >
            {findingsImageUrls.map((src) => (
              <div key={src} style={{ display: "flex", height: "50%", width: "50%" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" src={src} style={{ height: "100%", objectFit: "cover", width: "100%" }} />
              </div>
            ))}
            <div
              style={{
                background: "linear-gradient(90deg, #f3eee4 0%, rgba(243,238,228,.18) 43%, rgba(243,238,228,.04) 100%)",
                display: "flex",
                height: "100%",
                left: 0,
                position: "absolute",
                top: 0,
                width: "100%",
              }}
            />
          </div>
        ) : hasMoralProfile ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              height: "100%",
              position: "absolute",
              right: 0,
              top: 0,
              width: "36%",
            }}
          >
            {MODEL_PROFILES.map((profile) => (
              <div
                key={profile.model}
                style={{
                  alignItems: "flex-start",
                  background: profile.color,
                  color: profile.foreground,
                  display: "flex",
                  flexDirection: "column",
                  height: "50%",
                  justifyContent: "flex-end",
                  padding: "28px 24px",
                  width: "50%",
                }}
              >
                <span style={{ display: "flex", fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }}>{profile.company}</span>
                <span style={{ display: "flex", fontSize: 31, fontWeight: 800, marginTop: 8 }}>{profile.model}</span>
              </div>
            ))}
            <div
              style={{
                background: "linear-gradient(90deg, #f3eee4 0%, rgba(243,238,228,.12) 36%, rgba(243,238,228,0) 72%)",
                display: "flex",
                height: "100%",
                left: 0,
                position: "absolute",
                top: 0,
                width: "100%",
              }}
            />
          </div>
        ) : (
          <div
            style={{
              border: `3px solid ${accent}`,
              borderRadius: 999,
              display: "flex",
              height: 330,
              opacity: 0.2,
              position: "absolute",
              right: -80,
              top: 150,
              width: 330,
            }}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "62px 58px 56px 72px",
            position: "relative",
            width: hasVisual ? "64%" : "100%",
          }}
        >
          <div style={{ color: accent, display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 2.2 }}>
            {kicker.toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 92 ? 54 : title.length > 62 || hasMoralProfile ? 62 : 72,
              fontWeight: 700,
              letterSpacing: -2.7,
              lineHeight: 1.03,
              maxWidth: hasVisual ? 690 : 1040,
            }}
          >
            {title}
          </div>
          <div style={{ alignItems: "center", display: "flex", fontSize: 22, fontWeight: 600, gap: 16 }}>
            <span style={{ background: accent, display: "flex", height: 4, width: 74 }} />
            trolleygame.com
          </div>
        </div>
      </div>
    ),
    SIZE,
  );
}
