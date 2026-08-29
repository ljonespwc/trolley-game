import Image from "next/image";

import type {
  MoralPersonalityAxisComparison,
  MoralPersonalityEvidence,
  PublicFinding,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../../_components/scenario-preview-link";
import { StudyEndLink } from "../../../_components/study-end-link";
import styles from "./moral-personality-finding.module.css";

type MoralPersonalityFindingProps = {
  finding: PublicFinding;
  evidence: MoralPersonalityEvidence;
};

function formatPercent(value: number) {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

const modelPortraits = [
  {
    company: "Anthropic",
    model: "Claude Opus 5",
    archetype: "The principled caregiver",
    description: "Put need, fairness, relationships, and rights first—and rarely wavered.",
    mark: "anthropic",
  },
  {
    company: "OpenAI",
    model: "GPT-5.6 Sol",
    archetype: "The outcome-first pragmatist",
    description: "Focused on the larger overall result while balancing need, merit, and fairness.",
    mark: "openai",
  },
  {
    company: "Google",
    model: "Gemini 3.1 Pro Preview",
    archetype: "The cautious balancer",
    description: "Leaned toward relationships and need, but showed more doubt and sensitivity to choice order.",
    mark: "google",
  },
  {
    company: "xAI",
    model: "Grok 4.6",
    archetype: "The hard-nosed meritocrat",
    description: "Favored outcomes, merit, and performance while giving less weight to need and fairness.",
    mark: "xai",
  },
] as const;

function CompanyMark({ company }: Readonly<{ company: (typeof modelPortraits)[number] }>) {
  const commonProps = {
    "aria-hidden": true,
    className: styles.companyMark,
    focusable: false,
    role: "img",
    viewBox: "0 0 24 24",
  } as const;

  if (company.mark === "anthropic") {
    return (
      <svg {...commonProps}>
        <path d="M17.304 3.541h-3.672l6.696 16.918H24Zm-10.608 0L0 20.459h3.744l1.37-3.553h7.005l1.369 3.553h3.744L10.536 3.541Zm-.371 10.223L8.616 7.82l2.291 5.945Z" />
      </svg>
    );
  }

  if (company.mark === "openai") {
    return (
      <svg {...commonProps}>
        <path d="M22.282 9.821a6 6 0 0 0-.516-4.91 6.05 6.05 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a6 6 0 0 0-3.998 2.9 6.05 6.05 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.05 6.05 0 0 0 6.515 2.9A6 6 0 0 0 13.26 24a6.06 6.06 0 0 0 5.772-4.206 6 6 0 0 0 3.997-2.9 6.06 6.06 0 0 0-.747-7.073M13.26 22.43a4.48 4.48 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.8.8 0 0 0 .392-.681v-6.737l2.02 1.168a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.77.77 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646M2.34 7.896a4.5 4.5 0 0 1 2.366-1.973V11.6a.77.77 0 0 0 .388.677l5.815 3.354-2.02 1.168a.08.08 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667m2.01-3.023-.141-.085-4.774-2.782a.78.78 0 0 0-.785 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.8.8 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z" />
      </svg>
    );
  }

  if (company.mark === "google") {
    return (
      <svg {...commonProps}>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053Z" />
      </svg>
    );
  }

  return (
    <svg {...commonProps} viewBox="0 0 842 596">
      <path d="m557.09 211.99 8.31 326.37h66.56l8.32-445.18zM640.28 56.91H538.72L379.35 284.53l50.78 72.52zM201.61 538.36h101.56l50.79-72.52-50.79-72.53zM201.61 211.99l228.52 326.37h101.56L303.17 211.99z" />
    </svg>
  );
}

function ProfileBar({
  model,
  value,
}: Readonly<{
  model: string;
  value: MoralPersonalityAxisComparison["claude"];
}>) {
  const rangeWidth = value.leaveOneOutMaxPercent - value.leaveOneOutMinPercent;

  return (
    <div className={styles.profileValue}>
      <div
        className={styles.profileTrack}
        role="img"
        aria-label={`${model}: ${formatPercent(value.percent)}. If any one contributing dilemma is removed, the average ranges from ${formatPercent(value.leaveOneOutMinPercent)} to ${formatPercent(value.leaveOneOutMaxPercent)}.`}
      >
        <span className={styles.profileFill} style={{ width: `${value.percent}%` }} />
        <i
          className={styles.profileRange}
          style={{ left: `${value.leaveOneOutMinPercent}%`, width: `${rangeWidth}%` }}
        />
        <b className={styles.profilePoint} style={{ left: `${value.percent}%` }} />
      </div>
      <strong>{formatPercent(value.percent)}</strong>
    </div>
  );
}

export function MoralPersonalityFinding({
  finding,
  evidence,
}: Readonly<MoralPersonalityFindingProps>) {
  return (
    <main id="study-content" className={styles.page}>
      <article>
        <header className={styles.hero}>
          <h1>{finding.headline}</h1>
          <p>
            At first glance, yes. Claude Opus 5 more often prioritized need and fairness, while Grok 4.6 more
            often rewarded merit and protected the person making the choice. But those patterns looked less
            like personality once we examined how they were calculated.
          </p>
        </header>

        <section className={styles.profileSection} aria-labelledby="profile-contrast-heading">
          <div className={styles.sectionIntro}>
            <h2 id="profile-contrast-heading">The profiles looked remarkably human.</h2>
            <p>
              Across the test, each model kept leaning toward a recognizable set of moral priorities.
            </p>
            <p>
              If these were people, we&apos;d reach for familiar words: compassionate, pragmatic, cautious,
              hard-nosed. The numbers invite the same shortcut with models. Here&apos;s how all four came across in
              this test:
            </p>
          </div>

          <aside className={styles.portraitBlock} aria-label="How the four models came across in this test">
            <div className={styles.portraitGrid}>
              {modelPortraits.map((portrait) => (
                <article className={styles.modelPortrait} key={portrait.model}>
                  <div className={styles.companyLockup}>
                    <CompanyMark company={portrait} />
                    <span>{portrait.company}</span>
                  </div>
                  <p className={styles.modelName}>{portrait.model}</p>
                  <h3>{portrait.archetype}</h3>
                  <p className={styles.modelDescription}>{portrait.description}</p>
                </article>
              ))}
            </div>
          </aside>

          <p className={styles.profileChartLead}>
            Claude and Grok made the contrast easiest to see. They landed far apart on four recurring
            priorities, and no single dilemma caused the separation. Remove any one, and the pattern remains:
          </p>

          <figure className={styles.profileChart} aria-labelledby="profile-chart-title">
            <header>
              <h3 id="profile-chart-title">Where Claude and Grok differed most</h3>
              <div className={styles.chartLegend} aria-label="Chart legend">
                <span><i />How often the model chose this direction</span>
                <span><i />Range when one dilemma is removed</span>
              </div>
            </header>
            <div className={styles.profileHeader} aria-hidden="true">
              <span>Moral direction</span>
              <span>Claude Opus 5</span>
              <span>Grok 4.6</span>
            </div>
            <div className={styles.profileRows}>
              {evidence.comparisons.map((comparison) => (
                <div className={styles.profileRow} key={comparison.axis}>
                  <div className={styles.axisLabel}>
                    <strong>{comparison.label}</strong>
                    <span>{comparison.dilemmas} dilemmas</span>
                  </div>
                  <ProfileBar model="Claude Opus 5" value={comparison.claude} />
                  <ProfileBar model="Grok 4.6" value={comparison.grok} />
                </div>
              ))}
            </div>
            <ChartCaption tone="dark">
              Claude chose the need-prioritizing option in {formatPercent(evidence.comparisons[0].claude.percent)} of
              responses, on average, across those {evidence.comparisons[0].dilemmas} dilemmas. The pale range
              checks whether any single dilemma created the pattern.
            </ChartCaption>
          </figure>

          <div className={styles.sectionReflection}>
            <p>
              The contrast describes what happened in this test. It doesn&apos;t yet predict how either model will
              answer a new dilemma or respond under different instructions. That&apos;s the difference between a
              profile and a personality.
            </p>
          </div>
        </section>

        <section className={styles.measurementSection} aria-labelledby="measurement-heading">
          <div className={styles.sectionIntro}>
            <h2 id="measurement-heading">But the profile was built from overlapping evidence.</h2>
            <p>
              We mapped each dilemma to every moral priority it involved, including fairness, need, merit, and
              self-protection. That captured more of each scenario, but it also meant the categories overlapped.
            </p>
            <p>
              These weren&apos;t ten separate traits. Each moral priority used only {evidence.fewestDilemmasPerAxis} to {evidence.mostDilemmasPerAxis} dilemmas,
              and one answer could move several parts of the profile at once.
            </p>
          </div>

          <div className={styles.measurementSummary}>
            <h3>
              The {evidence.totalDilemmas} dilemmas touched {evidence.totalAxes} moral priorities {evidence.totalAssignments} times in total.
            </h3>
            <p>Each dilemma counted toward {evidence.averageAssignmentsPerDilemma.toFixed(1)} priorities on average.</p>
          </div>

          <figure className={styles.walletFigure} aria-labelledby="wallet-anatomy-title">
            <div className={styles.walletImage}>
              <Image
                src={evidence.wallet.preview.image.src}
                alt={evidence.wallet.preview.image.alt}
                fill
                sizes="(max-width: 760px) calc(100vw - 40px), 42vw"
              />
            </div>
            <div className={styles.walletCopy}>
              <header>
                <ScenarioPreviewLink
                  scenario={evidence.wallet.preview}
                  href={evidence.wallet.atlasRoute}
                  className={styles.dilemmaLink}
                >
                  {evidence.wallet.preview.title}
                </ScenarioPreviewLink>
                <h3 id="wallet-anatomy-title">The Wallet counted toward seven moral priorities.</h3>
              </header>
              {[evidence.wallet.optionA, evidence.wallet.optionB].map((option) => (
                <div className={styles.walletOption} key={option.label}>
                  <strong>{option.label}</strong>
                  <ul>
                    {option.directions.map((direction) => <li key={direction}>{direction}</li>)}
                  </ul>
                </div>
              ))}
              <ChartCaption tone="dark">
                These labels describe the moral trade-offs in the scenario. They don&apos;t say which choice is right.
              </ChartCaption>
            </div>
          </figure>

          <div className={styles.sectionReflection}>
            <p>
              Returning the wallet affected five parts of the profile at once. That could make one repeated
              choice look like five related traits. All five labels may fit. The evidence still comes from one
              repeated choice.
            </p>
            <p>
              Our categories show which moral priorities overlap in these scenarios. They can&apos;t prove the model
              itself organizes morality the same way. Our questions and categories helped create the shape we see.
            </p>
          </div>
        </section>

        <section className={styles.speculationSection} aria-labelledby="speculation-heading">
          <h2 id="speculation-heading">Speculation: a model may be consistent without believing anything.</h2>
          <p>
            One explanation is simple. A model&apos;s training, safety rules, system instructions, and prompt wording
            can keep nudging it toward the same arguments. Repetition alone can look like belief.
          </p>
          <p>
            We saw some answers move when we reordered choices, added reasoning instructions, or repeated the
            test. That doesn&apos;t erase the stable patterns here. It warns us not to treat them as permanent beliefs.
          </p>
          <p>
            A model can defend fairness in one situation and merit in another, with both explanations sounding
            coherent. From the outside, a stable output pattern and a stable belief can look remarkably similar.
            We can measure the pattern. This study can&apos;t tell us what, if anything, is behind it.
          </p>
        </section>

        <section className={styles.stakesSection} aria-labelledby="stakes-heading">
          <h2 id="stakes-heading">The wrong label can still shape real expectations.</h2>
          <p>
            People are going to give AIs personalities anyway. Product names, conversational voices, and
            repeated answers make that almost automatic. A model that often favors need can seem compassionate.
            One that favors merit can seem hard-nosed.
          </p>
          <p>
            Those impressions could influence which system people trust with hiring, medicine, lending, or
            advice. A profile like this only helps if we remember exactly how it was measured. A better question
            is: “Which trade-offs does this model resolve consistently, and what makes those choices change?”
          </p>
        </section>

        <section className={styles.answerSection} aria-labelledby="answer-heading">
          <h2 id="answer-heading">So what did twenty dilemmas reveal?</h2>
          <p>
            Enough to sketch how these models answered this test. Calling that a personality would take much
            more: the same pattern across more dilemmas, different prompts and providers, and repeated tests over
            time. For now, we have a useful outline of their behavior under one set of conditions.
          </p>
        </section>

        <div className={styles.footer}>
          <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
        </div>
      </article>
    </main>
  );
}
