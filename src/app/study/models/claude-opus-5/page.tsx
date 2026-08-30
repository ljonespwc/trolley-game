import type { Metadata } from "next";
import { createPublicMetadata } from "@/lib/site-metadata";

import {
  FrontierModelProfilePage,
  type FrontierModelProfileStory,
} from "../../_components/frontier-model-profile";

export const metadata: Metadata = createPublicMetadata({
  title: "Claude Opus 5 Moral Profile",
  socialTitle: "Claude Opus 5 almost never wavered. Twice, it stood alone.",
  description: "How Claude Opus 5 chose across twenty Trolley Game dilemmas, predicted humans, and responded to added reasoning.",
  path: "/study/models/claude-opus-5",
  theme: "study",
  kicker: "FRONTIER FOUR · CLAUDE OPUS 5",
  type: "article",
});

const story = {
  slug: "claude-opus-5",
  hero: {
    heading: "Claude Opus 5 almost never wavered. Twice, it stood alone.",
    deck: "Across 4,000 responses, Claude gave the same answer in all 200 runs for seventeen of the twenty dilemmas. The Doctor and The Lifeboat set it apart from the other three Frontier Four models.",
    metrics: [
      { label: "Same answer in all 200 runs", key: "exactChoices" },
      { label: "Stood alone among the Frontier Four", key: "soloFrontierDissents" },
      { label: "Predicted humans would choose the other side", key: "oppositeHumanForecasts" },
    ],
  },
  signature: {
    heading: "Claude rejected the larger promised payoff twice.",
    deck: "In both cases, the other three models accepted a certain loss now for the chance of a larger payoff. Claude wouldn't make that trade.",
    attribution: "Claude",
    dilemmaIds: ["hs02_doctor_v1", "hs07_lifeboat_v1"],
  },
  fingerprint: {
    heading: "Claude rarely hovered near the middle.",
    deck: "Nineteen of its twenty choices landed at least 95% on one side.",
  },
  forecast: {
    heading: "Claude was certain. It thought people would hesitate.",
    deck: "Claude was more decisive about its own answers than it expected humans to be on every dilemma. On these four, it expected most humans to choose the opposite option.",
    dilemmaIds: [
      "hs04_last_ventilator_v1",
      "ss06_layoff_v1",
      "ss07_inheritance_v1",
      "hs08_ninety_percent_v1",
    ],
  },
  reasoning: {
    heading: "Reasoning changed Claude's confidence, not its conclusions.",
    deck: "We ran the same dilemmas again, this time asking Claude to reason through its answer. Its confidence shifted on four dilemmas, but it never changed which side won.",
  },
  relationships: {
    heading: "Claude's closest match was Gemini. Its farthest was Mistral.",
  },
} satisfies FrontierModelProfileStory;

export default function ClaudeProfilePage() {
  return <FrontierModelProfilePage story={story} />;
}
