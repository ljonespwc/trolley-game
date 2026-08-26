import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getScenarioAtlas, getScenarioAtlasSlugs } from "@/lib/study-source";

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

  return {
    title: `${scenario.title} · Scenario Atlas`,
    description: scenario.lede,
    alternates: { canonical: `/study/atlas/${scenario.slug}` },
  };
}

export default async function ScenarioPage({ params }: Props) {
  const { slug } = await params;
  const scenario = getScenarioAtlas(slug);
  if (!scenario) notFound();

  return <ScenarioAtlasPage scenario={scenario} />;
}
