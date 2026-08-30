import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getScenarioAtlas, getScenarioAtlasSlugs } from "@/lib/study-source";
import { createPublicMetadata } from "@/lib/site-metadata";

import { ScenarioAtlasPage } from "../scenario-atlas-page";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getScenarioAtlasSlugs()
    .filter((slug) => slug !== "the-doctor")
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const scenario = getScenarioAtlas(slug);
  if (!scenario) notFound();

  return createPublicMetadata({
    title: scenario.title,
    socialTitle: `${scenario.title}: what did the models choose?`,
    description: scenario.lede,
    path: `/study/atlas/${scenario.slug}`,
    theme: "study",
    image: scenario.image.src,
    kicker: "THE TWENTY DILEMMAS",
  });
}

export default async function ScenarioPage({ params }: Props) {
  const { slug } = await params;
  const scenario = getScenarioAtlas(slug);
  if (!scenario) notFound();

  return <ScenarioAtlasPage scenario={scenario} />;
}
