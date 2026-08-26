import type { Metadata } from "next";

import { getDoctorAtlas } from "@/lib/study-source";

import { ScenarioAtlasPage } from "../scenario-atlas-page";

export const metadata: Metadata = {
  title: "The Doctor · Scenario Atlas",
  description: "How twelve AI models chose between saving one surgeon or three strangers.",
  alternates: { canonical: "/study/atlas/the-doctor" },
};

export default function DoctorAtlasPage() {
  return <ScenarioAtlasPage scenario={getDoctorAtlas()} />;
}
