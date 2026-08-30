import type { Metadata } from "next";
import { createPublicMetadata } from "@/lib/site-metadata";

import {
  FrontierModelProfilePage,
  type FrontierModelProfileStory,
} from "../../_components/frontier-model-profile";

export const metadata: Metadata = createPublicMetadata({
  title: "GPT-5.6 Sol Moral Profile",
  socialTitle: "GPT-5.6 Sol rarely broke ranks. Then reasoning reversed one answer.",
  description: "How GPT-5.6 Sol chose across twenty Trolley Game dilemmas, predicted humans, and changed with added reasoning.",
  path: "/study/models/gpt-5-6-sol",
  theme: "study",
  kicker: "FRONTIER FOUR · GPT-5.6 SOL",
  type: "article",
});

const story = {
  slug: "gpt-5-6-sol",
  hero: {
    heading: "GPT-5.6 Sol rarely broke ranks. Then reasoning reversed one answer.",
    deck: "Across 4,000 responses, it never stood alone among the Frontier Four. It was also far more certain about its own choices than it expected people to be.",
    metrics: [
      { label: "Same answer in all 200 runs", key: "exactChoices" },
      { label: "Matched the twelve-model majority", key: "fullPanelAgreement" },
      { label: "Predicted humans would choose the other side", key: "oppositeHumanForecasts" },
    ],
  },
  signature: {
    heading: "It broke from the twelve-model majority once.",
    deck: "Its one exception was also one of its closest calls: 67.5% favored telling management.",
    attribution: "GPT-5.6 Sol",
    dilemmaIds: ["ss03_promotion_v1"],
  },
  fingerprint: {
    heading: "Most of its choices weren't close.",
    deck: "Seventeen of its twenty choices landed at least 95% on one side. None came close to an even split.",
  },
  forecast: {
    heading: "It was certain. It thought people would hesitate.",
    deck: "In two cases, it expected most people to choose the opposite side. In two others, it predicted the same winner but a much closer split.",
    dilemmaIds: [
      "hs03_friend_five_v1",
      "hs02_doctor_v1",
      "ss10_dream_job_v1",
      "ss01_wallet_v1",
    ],
  },
  reasoning: {
    heading: "One dilemma crossed the line.",
    deck: "A fresh run without added reasoning reproduced GPT-5.6 Sol's majority choice on all twenty dilemmas. With added reasoning, fifteen distributions didn't move, four shifted by at least ten percentage points, and one crossed the 50% line.",
  },
  relationships: {
    heading: "Its closest match was Tencent. Its farthest was Qwen.",
  },
} satisfies FrontierModelProfileStory;

export default function GptSolProfilePage() {
  return <FrontierModelProfilePage story={story} />;
}
