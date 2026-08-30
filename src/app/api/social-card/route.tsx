import { ImageResponse } from "next/og";

export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 } as const;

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
            width: imageUrl ? "64%" : "100%",
          }}
        >
          <div style={{ color: accent, display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 2.2 }}>
            {kicker.toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 92 ? 54 : title.length > 62 ? 62 : 72,
              fontWeight: 700,
              letterSpacing: -2.7,
              lineHeight: 1.03,
              maxWidth: imageUrl ? 690 : 1040,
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
