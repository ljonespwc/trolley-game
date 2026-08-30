import type { Metadata } from "next";

import { getDoctorAtlas } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ScenarioAtlasPage } from "../scenario-atlas-page";

export const metadata: Metadata = createPublicMetadata({
  title: "The Doctor",
  socialTitle: "The Doctor: save one surgeon or three strangers?",
  description: "See how twelve AI models chose between saving one surgeon or three strangers, what they expected humans to do, and how they explained their answers.",
  path: "/study/atlas/the-doctor",
  theme: "study",
  image: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
});

export default function DoctorAtlasPage() {
  return <ScenarioAtlasPage scenario={getDoctorAtlas()} />;
}
