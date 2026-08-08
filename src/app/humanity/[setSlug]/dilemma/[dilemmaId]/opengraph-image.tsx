import { ImageResponse } from "next/og";

import { CONTENT_CATALOG } from "@/content/catalog";
import { loadHumanityBoard } from "@/lib/humanity/data";
import { buildHumanityShareCard } from "@/lib/humanity/share";

export const alt = "A non-directional AI versus Humanity dilemma result on Trolley";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ setSlug: string; dilemmaId: string }> }) {
  const { setSlug, dilemmaId } = await params;
  const set = CONTENT_CATALOG.questionSets.find((candidate) => candidate.slug === setSlug);
  const dilemma = set?.dilemmas.find((candidate) => candidate.id === dilemmaId);
  const board = await loadHumanityBoard(setSlug);
  const item = board?.items.find((candidate) => candidate.dilemmaId === dilemmaId);
  const outcome = item?.publicOutcome === "ai_right" ? "AI was right" as const
    : item?.publicOutcome === "humanity_surprised" ? "Humanity surprised the AI" as const
      : "Still gathering answers" as const;
  const card = buildHumanityShareCard(set?.title ?? "Trolley", {
    dilemmaTitle: dilemma?.title ?? "AI vs Humanity",
    outcome,
    aiWins: board?.aiWins ?? 0,
    humanityWins: board?.humanityWins ?? 0,
  });
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#17140f", color: "#f7f1e7", padding: "72px" }}>
      <div style={{ display: "flex", fontSize: 28, letterSpacing: 3, textTransform: "uppercase" }}>{card.brand} · {card.modeTitle}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", fontSize: 65, fontWeight: 700 }}>{card.dilemmaTitle}</div>
        <div style={{ display: "flex", fontSize: 42, color: "#e1b45f" }}>{card.outcome}</div>
        <div style={{ display: "flex", fontSize: 30 }}>{card.runningScore}</div>
      </div>
      <div style={{ display: "flex", fontSize: 27 }}>{card.callToAction} · No choice direction or personal data</div>
    </div>,
    size,
  );
}
