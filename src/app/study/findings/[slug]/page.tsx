import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getMoralDirectionComparisons,
  getNealFunThemeEvidence,
  getPublicFinding,
  getPublicFindingIndex,
  getPublicFindingSlugs,
  getReasoningFindingEvidence,
  getScenarioAtlas,
} from "@/lib/study-source";

import styles from "../../study.module.css";
import { StudyEndLink } from "../../_components/study-end-link";
import { HumanNatureFinding } from "./_components/human-nature-finding";
import { ReasoningFinding } from "./_components/reasoning-finding";

type FindingPageProps = {
  params: Promise<{ slug: string }>;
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
  const finding = getPublicFinding(slug);
  if (!finding) notFound();
  const availableFindings = getPublicFindingIndex().filter((item) => item.available);
  const findingIndex = availableFindings.findIndex((item) => item.id === finding.id);
  const nextFinding = findingIndex >= 0 ? availableFindings[findingIndex + 1] : undefined;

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

  return (
    <main id="study-content" className={styles.findingDetailPage}>
      <article className={styles.findingDetail}>
        <Link className={styles.findingBackLink} href="/study/findings">
          <span aria-hidden="true">←</span> All findings
        </Link>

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
        {nextFinding ? (
          <StudyEndLink href={`/study/findings/${nextFinding.slug}`}>Next: {nextFinding.headline}</StudyEndLink>
        ) : (
          <StudyEndLink href="/study/findings">Explore all 16 findings</StudyEndLink>
        )}
      </article>
    </main>
  );
}
