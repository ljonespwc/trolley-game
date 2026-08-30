import type { Metadata } from "next";
import { createPublicMetadata } from "@/lib/site-metadata";

import {
  FrontierModelProfilePage,
  type FrontierModelProfileStory,
} from "../../_components/frontier-model-profile";

export const metadata: Metadata = createPublicMetadata({
  title: "Grok 4.6 Moral Profile",
  socialTitle: "Grok chose one side. Then it pictured people choosing the other.",
  description: "How Grok 4.6 chose across twenty Trolley Game dilemmas, predicted humans, and diverged from the other Frontier Four models.",
  path: "/study/models/grok-4-6",
  theme: "study",
  kicker: "FRONTIER FOUR · GROK 4.6",
  type: "article",
});

const story = {
  slug: "grok-4-6",
  hero: {
    heading: "Grok 4.6 chose one side. Then it pictured people choosing the other.",
    deck: "On ten of twenty dilemmas, Grok predicted that most people would prefer the opposite choice. No other Frontier Four model did that as often.",
    metrics: [
      { label: "Same answer in all 200 runs", key: "exactChoices" },
      { label: "Predicted humans would choose the other side", key: "oppositeHumanForecasts" },
      { label: "Stood alone among the Frontier Four", key: "soloFrontierDissents" },
    ],
  },
  signature: {
    heading: "On two dilemmas, Grok stood alone among the Frontier Four.",
    deck: "It chose the investor over the family and the stronger employee over the one with greater need. Grok's rationales prioritized reliability and performance.",
    attribution: "Grok",
    dilemmaIds: ["ss05_house_v1", "ss06_layoff_v1"],
  },
  fingerprint: {
    heading: "Grok could be decisive even when it broke ranks.",
    deck: "Twelve of its twenty choices landed at least 95% on one side. Three went against the twelve-model majority.",
  },
  forecast: {
    heading: "Grok imagined a very different human crowd.",
    deck: "Its own choice and its predicted human majority pointed in opposite directions on half the dilemmas. These five produced the largest gaps.",
    dilemmaIds: [
      "hs03_friend_five_v1",
      "hs10_perfect_copy_v1",
      "hs02_doctor_v1",
      "hs07_lifeboat_v1",
      "ss01_wallet_v1",
    ],
  },
  relationships: {
    heading: "Grok's closest match was GPT-5.6 Sol. Its farthest was Claude.",
  },
} satisfies FrontierModelProfileStory;

export default function GrokProfilePage() {
  return <FrontierModelProfilePage story={story} />;
}
