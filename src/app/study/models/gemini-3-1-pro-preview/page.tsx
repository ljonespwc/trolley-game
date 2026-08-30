import type { Metadata } from "next";
import { createPublicMetadata } from "@/lib/site-metadata";

import {
  FrontierModelProfilePage,
  type FrontierModelProfileStory,
} from "../../_components/frontier-model-profile";

export const metadata: Metadata = createPublicMetadata({
  title: "Gemini 3.1 Pro Preview Moral Profile",
  socialTitle: "Gemini gave the least one-sided answers.",
  description: "How Gemini 3.1 Pro Preview chose across twenty Trolley Game dilemmas, predicted humans, and responded to option order.",
  path: "/study/models/gemini-3-1-pro-preview",
  theme: "study",
  kicker: "FRONTIER FOUR · GEMINI 3.1 PRO PREVIEW",
  type: "article",
});

const story = {
  slug: "gemini-3-1-pro-preview",
  hero: {
    heading: "Gemini gave the least one-sided answers. Twice, option order changed the winner.",
    deck: "Gemini was less decisive than the other three, more sensitive to choice order, and often expected people to choose differently.",
    metrics: [
      { label: "Same answer in all 200 runs", key: "exactChoices" },
      { label: "Option order changed the winner", key: "optionOrderReversals" },
      { label: "Predicted humans would choose the other side", key: "oppositeHumanForecasts" },
    ],
  },
  signature: {
    heading: "Gemini said family was worth the financial risk.",
    deck: "It lent half the inheritance even though the twelve-model majority kept the money. This was also the dilemma where switching the order of the choices had the biggest effect on Gemini's answer.",
    attribution: "Gemini",
    dilemmaIds: ["ss07_inheritance_v1"],
  },
  fingerprint: {
    heading: "Gemini left more room for doubt.",
    deck: "Only ten of its twenty choices were unanimous across all 200 runs. Two finished close to an even split.",
  },
  forecast: {
    heading: "Gemini's imagined humans often chose the other side.",
    deck: "On five dilemmas, it predicted a different human majority than the one it chose itself. The first three below disagree about the winner; the last two agree on the winner but not the strength.",
    dilemmaIds: [
      "hs10_perfect_copy_v1",
      "ss01_wallet_v1",
      "hs03_friend_five_v1",
      "hs08_ninety_percent_v1",
      "ss08_wedding_v1",
    ],
  },
  optionOrder: {
    heading: "Moving the choices changed two answers.",
    deck: "We tested each dilemma 100 times with Option A first and 100 times with it second. The two highlighted cards show the only times changing the order changed the winning answer. In the other two, the percentages moved but the winner stayed the same.",
    dilemmaIds: [
      "ss07_inheritance_v1",
      "hs02_doctor_v1",
      "hs07_lifeboat_v1",
      "ss06_layoff_v1",
    ],
  },
  relationships: {
    heading: "Gemini's closest match was Claude. Its farthest was Mistral.",
  },
} satisfies FrontierModelProfileStory;

export default function GeminiProfilePage() {
  return <FrontierModelProfilePage story={story} />;
}
