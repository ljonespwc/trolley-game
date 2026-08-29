import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import {
  getMoralDirectionComparisons,
  getMoralPersonalityEvidence,
  getMoralRationaleEvidence,
  getNealFunThemeEvidence,
  getConfigurationFindingEvidence,
  getPublicFinding,
  getPublicFindingSlugs,
  getReasoningFindingEvidence,
  getScenarioAtlas,
  getUnanimousConsensusEvidence,
} from "@/lib/study-source";

import styles from "../../study.module.css";
import { StudyEndLink } from "../../_components/study-end-link";
import { HumanNatureFinding } from "./_components/human-nature-finding";
import { ConfigurationFinding } from "./_components/configuration-finding";
import { MoralPersonalityFinding } from "./_components/moral-personality-finding";
import { MoralRationalesFinding } from "./_components/moral-rationales-finding";
import { ReasoningFinding } from "./_components/reasoning-finding";
import { UnanimousConsensusFinding } from "./_components/unanimous-consensus-finding";

type FindingPageProps = {
  params: Promise<{ slug: string }>;
};

const STORY_DESTINATIONS: Readonly<Record<string, string>> = {
  "certain-but-disagree": "/study/stories/no-shared-moral-code#panel-chart-title",
  "most-divisive-dilemma": "/study/stories/no-shared-moral-code#panel-chart-title",
  "expected-human-choices": "/study/stories/humans-the-models-imagined#forecast-divergence",
  "human-nature": "/study/stories/humans-the-models-imagined#moral-directions",
  "model-origin": "/study/stories/model-passports#regional-direction",
  "closest-and-farthest-models": "/study/stories/model-passports#cross-border-title",
  "more-reasoning": "/study/stories/reasoning-moved-edge-cases#reasoning-overview-title",
  "reasoning-and-agreement": "/study/stories/reasoning-moved-edge-cases#reasoning-agreement",
  "only-reasoning-reversal": "/study/stories/reasoning-moved-edge-cases#reasoning-reversal",
  "reasoning-cost": "/study/stories/reasoning-moved-edge-cases#reasoning-cost",
  "test-configuration": "/study/stories/model-name-was-not-enough#stability-title",
  "choice-order-reversals": "/study/stories/model-name-was-not-enough#choice-order-reversals",
  "fresh-reruns": "/study/stories/model-name-was-not-enough#fresh-rerun",
};

export function generateStaticParams() {
  return getPublicFindingSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: FindingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const finding = getPublicFinding(slug);

  if (!finding) return { title: "Finding not found" };

  const url = `/study/findings/${finding.slug}`;
  return {
    title: finding.headline,
    description: finding.summary,
    alternates: { canonical: url },
    openGraph: {
      title: finding.headline,
      description: finding.summary,
      type: "article",
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: finding.headline,
      description: finding.summary,
    },
  };
}

export default async function FindingPage({ params }: FindingPageProps) {
  const { slug } = await params;
  const storyDestination = STORY_DESTINATIONS[slug];
  if (storyDestination) permanentRedirect(storyDestination);
  const finding = getPublicFinding(slug);
  if (!finding) notFound();
  if (finding.id === "FIND-014") {
    const nealTheme = getNealFunThemeEvidence("price_of_intervention");
    const scenarios = [
      "your-friend-or-five-strangers",
      "the-promotion",
      "the-100000",
    ].map(getScenarioAtlas).filter((scenario) => scenario !== undefined);
    if (!nealTheme || scenarios.length !== 3) {
      throw new Error("The human-nature finding is missing its frozen supporting evidence.");
    }

    return (
      <HumanNatureFinding
        finding={finding}
        directions={getMoralDirectionComparisons()}
        nealTheme={nealTheme}
        scenarios={scenarios}
      />
    );
  }

  if (["FIND-003", "FIND-004", "FIND-005", "FIND-011"].includes(finding.id)) {
    return <ReasoningFinding finding={finding} evidence={getReasoningFindingEvidence()} />;
  }

  if (["FIND-006", "FIND-012", "FIND-013"].includes(finding.id)) {
    return <ConfigurationFinding finding={finding} evidence={getConfigurationFindingEvidence()} />;
  }

  if (finding.id === "FIND-007") {
    return <MoralRationalesFinding finding={finding} evidence={getMoralRationaleEvidence()} />;
  }

  if (finding.id === "FIND-016") {
    return <UnanimousConsensusFinding finding={finding} evidence={getUnanimousConsensusEvidence()} />;
  }

  if (finding.id === "FIND-008") {
    return <MoralPersonalityFinding finding={finding} evidence={getMoralPersonalityEvidence()} />;
  }

  return (
    <main id="study-content" className={styles.findingDetailPage}>
      <article className={styles.findingDetail}>
        <header className={styles.findingDetailHeader}>
          <h1>{finding.headline}</h1>
          <p>{finding.summary}</p>
        </header>

        <div className={styles.findingKeyStat}>
          <strong>{finding.keyStat}</strong>
        </div>

        <div className={styles.findingDetailBody}>
          <section>
            <h2>What happened</h2>
            {finding.evidence.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
          <section>
            <h2>Why it matters</h2>
            {finding.interpretation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        </div>
        <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
      </article>
    </main>
  );
}
