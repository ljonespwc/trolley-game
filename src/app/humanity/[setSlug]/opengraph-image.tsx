import { ImageResponse } from "next/og";

import { CONTENT_CATALOG } from "@/content/catalog";
import { buildHumanityShareCard } from "@/lib/humanity/share";

export const alt = "AI versus Humanity on Trolley";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ setSlug: string }> }) {
  const { setSlug } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  const title = set?.title ?? "Trolley";
  const card = buildHumanityShareCard(title);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#17140f", color: "#f7f1e7", padding: "76px" }}>
      <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, textTransform: "uppercase" }}>{card.brand} · AI vs Humanity</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>{card.modeTitle}</div>
        <div style={{ display: "flex", fontSize: 42 }}>{card.headline}</div>
      </div>
      <div style={{ display: "flex", fontSize: 28 }}>{card.callToAction} · No personal data in this card</div>
    </div>,
    size,
  );
}
