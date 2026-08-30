import { describe, expect, it } from "vitest";

import { createPrivateMetadata, createPublicMetadata, socialCardPath } from "./site-metadata";

describe("site metadata", () => {
  it("builds a complete public metadata set", () => {
    const metadata = createPublicMetadata({
      title: "The Twenty Dilemmas",
      description: "Explore the dilemmas.",
      path: "/study/atlas",
      theme: "study",
      image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
    });

    expect(metadata.alternates).toEqual({ canonical: "https://trolleygame.com/study/atlas" });
    expect(metadata.authors).toEqual([{ name: "Lance Jones" }]);
    expect(metadata.openGraph).toMatchObject({
      title: "The Twenty Dilemmas",
      description: "Explore the dilemmas.",
      url: "https://trolleygame.com/study/atlas",
      siteName: "The Trolley Game AI Study",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "The Twenty Dilemmas",
    });
  });

  it("encodes social-card copy and asset paths", () => {
    expect(socialCardPath({
      title: "What did the models choose?",
      theme: "study",
      image: "/assets/scenarios/review/ss01-wallet-1c-v1.png",
    })).toBe(
      "/api/social-card?title=What+did+the+models+choose%3F&theme=study&image=%2Fassets%2Fscenarios%2Freview%2Fss01-wallet-1c-v1.png",
    );
  });

  it("encodes a purpose-built social visual", () => {
    expect(socialCardPath({
      title: "Eight big questions",
      theme: "study",
      visual: "findings-overview",
    })).toBe(
      "/api/social-card?title=Eight+big+questions&theme=study&visual=findings-overview",
    );
  });

  it("keeps private and stateful routes out of search", () => {
    expect(createPrivateMetadata("Your Results")).toMatchObject({
      title: "Your Results",
      robots: { index: false, follow: false },
    });
  });
});
