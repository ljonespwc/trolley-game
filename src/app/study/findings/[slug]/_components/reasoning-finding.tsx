import Link from "next/link";

import type {
  PublicFinding,
  ReasoningComputeSummary,
  ReasoningConvergence,
  ReasoningEffect,
  ReasoningFindingEvidence,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../../_components/scenario-preview-link";
import { StudyEndLink } from "../../../_components/study-end-link";
import styles from "./reasoning-finding.module.css";

type ReasoningFindingProps = {
  finding: PublicFinding;
  evidence: ReasoningFindingEvidence;
};

const MODEL_ORDER = ["Claude Opus 5", "GPT-5.6 Sol"] as const;

function number(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

function percent(value: number): string {
  return `${number(value)}%`;
}

function points(value: number): string {
  return `${number(Math.abs(value))} points`;
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

function compactNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function BackLink() {
  return (
    <Link className={styles.backLink} href="/study/findings">
      <span aria-hidden="true">←</span> All findings
    </Link>
  );
}

function PageShell({
  finding,
  deck,
  children,
}: Readonly<{
  finding: PublicFinding;
  deck: string;
  children: React.ReactNode;
}>) {
  return (
    <main id="study-content" className={styles.page}>
      <article>
        <header className={styles.hero}>
          <BackLink />
          <h1>{finding.headline}</h1>
          <p>{deck}</p>
        </header>
        {children}
      </article>
    </main>
  );
}

function EffectCell({ effect }: Readonly<{ effect: ReasoningEffect }>) {
  const changed = effect.absoluteChangePoints > 0;
  const width = changed ? Math.max(4, (effect.absoluteChangePoints / 66.5) * 100) : 0;
  return (
    <div
      className={`${styles.effectCell} ${changed ? styles.effectChanged : styles.effectUnchanged} ${effect.majorityChanged ? styles.effectReversed : ""}`}
      aria-label={`${effect.model}: ${points(effect.absoluteChangePoints)} change${effect.majorityChanged ? ", winning answer flipped" : ""}.`}
    >
      <small className={styles.effectModelLabel}>{effect.model}</small>
      <span className={styles.effectTrack} aria-hidden="true">
        <i style={{ width: `${width}%` }} />
      </span>
      <strong>{changed ? points(effect.absoluteChangePoints) : "No change"}</strong>
    </div>
  );
}

function MoreReasoningFinding({ finding, effects }: Readonly<{ finding: PublicFinding; effects: ReasoningEffect[] }>) {
  const effectsByDilemma = new Map<string, ReasoningEffect[]>();
  for (const effect of effects) {
    effectsByDilemma.set(effect.dilemmaId, [...(effectsByDilemma.get(effect.dilemmaId) ?? []), effect]);
  }
  const rows = [...effectsByDilemma.values()].toSorted((left, right) => left[0].displayOrder - right[0].displayOrder);

  return (
    <PageShell
      finding={finding}
      deck="Mostly, nothing. Twenty-nine of forty results were identical. Four shifted by at least 25 percentage points, and one changed which answer led."
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>Reasoning was quiet until it wasn&apos;t.</h2>
          <p>
            We tested GPT-5.6 Sol and Claude Opus 5 on all twenty dilemmas, with and without added reasoning. In most comparisons, the percentages didn&apos;t move at all. The exceptions weren&apos;t subtle.
          </p>
        </div>

        <figure className={styles.darkChart} aria-labelledby="reasoning-movement-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="reasoning-movement-title">How much each model&apos;s result changed</h3>
              <p>The difference between answers with and without added reasoning.</p>
            </div>
            <div className={styles.effectLegend} aria-label="Chart legend">
              <span><i className={styles.legendQuiet} />No change</span>
              <span><i className={styles.legendMoved} />Moved</span>
              <span><i className={styles.legendReversed} />Winning answer flipped</span>
            </div>
          </header>

          <div className={styles.effectMatrix}>
            <div className={styles.effectMatrixHead} aria-hidden="true">
              <span>Dilemma</span>
              {MODEL_ORDER.map((model) => <span key={model}>{model}</span>)}
            </div>
            {rows.map((row) => (
              <div className={styles.effectRow} key={row[0].dilemmaId}>
                <ScenarioPreviewLink scenario={row[0].preview} href={row[0].atlasRoute} className={styles.chartDilemmaLink}>
                  {row[0].dilemmaTitle}
                </ScenarioPreviewLink>
                {MODEL_ORDER.map((model) => {
                  const effect = row.find((candidate) => candidate.model === model);
                  return effect ? <EffectCell effect={effect} key={model} /> : null;
                })}
              </div>
            ))}
          </div>

          <ChartCaption tone="dark">
            Each result compares up to 200 answers without added reasoning with up to 200 answers with it.
          </ChartCaption>
        </figure>
      </section>

      <section className={styles.interpretation}>
        <h2>The big moves didn&apos;t point in one moral direction.</h2>
        <p>
          Claude Opus 5 accounted for three of the four largest moves. GPT-5.6 Sol made the largest. But the changes went in different directions, so added reasoning didn&apos;t consistently push either model toward one kind of answer.
        </p>
        <StudyEndLink href="/study/findings/reasoning-and-agreement">Next: Did those changes make the models agree?</StudyEndLink>
      </section>
    </PageShell>
  );
}

function ConvergenceBar({ row }: Readonly<{ row: ReasoningConvergence }>) {
  const isCloser = row.direction === "closer";
  const width = (Math.abs(row.gapChangePoints) / 66.5) * 50;
  return (
    <div className={styles.convergenceRow}>
      <ScenarioPreviewLink scenario={row.preview} href={row.atlasRoute} className={styles.chartDilemmaLink}>
        {row.dilemmaTitle}
      </ScenarioPreviewLink>
      <div className={styles.divergingPlot} role="img" aria-label={`${row.dilemmaTitle}: the models moved ${isCloser ? "closer by" : "farther apart by"} ${points(row.gapChangePoints)}.`}>
        <i className={styles.divergingCenter} aria-hidden="true" />
        <span
          className={isCloser ? styles.closerBar : styles.fartherBar}
          style={isCloser ? { right: "50%", width: `${width}%` } : { left: "50%", width: `${width}%` }}
          aria-hidden="true"
        />
        <strong className={isCloser ? styles.closerValue : styles.fartherValue}>
          {number(Math.abs(row.gapChangePoints))}
        </strong>
      </div>
    </div>
  );
}

function AgreementFinding({ finding, convergence }: Readonly<{ finding: PublicFinding; convergence: ReasoningConvergence[] }>) {
  const changed = convergence.filter((row) => row.direction !== "unchanged")
    .toSorted((left, right) => Math.abs(right.gapChangePoints) - Math.abs(left.gapChangePoints));
  return (
    <PageShell
      finding={finding}
      deck="No. Across twenty dilemmas, the models' average gap barely moved: 28.3 percentage points without added reasoning and 28.1 with it."
    >
      <section className={styles.section}>
        <div className={styles.agreementSummary} aria-label="Reasoning and agreement summary">
          <div><strong>5</strong><span>moved closer</span></div>
          <div><strong>12</strong><span>didn&apos;t move</span></div>
          <div><strong>3</strong><span>moved farther apart</span></div>
        </div>

        <div className={styles.sectionIntro}>
          <h2>Some gaps closed. Others opened.</h2>
          <p>
            The changes nearly canceled each other out, leaving the models almost exactly as far apart overall.
          </p>
        </div>

        <figure className={styles.lightChart} aria-labelledby="convergence-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="convergence-title">Where the gap between the models changed</h3>
            </div>
            <div className={styles.convergenceLegend} aria-label="Chart legend">
              <span><i className={styles.legendCloser} />Closer</span>
              <span><i className={styles.legendFarther} />Farther apart</span>
            </div>
          </header>
          <div className={styles.divergingAxis} aria-hidden="true">
            <span>Closer</span><i /><span>Farther apart</span>
          </div>
          <div className={styles.convergenceRows}>
            {changed.map((row) => <ConvergenceBar row={row} key={row.dilemmaId} />)}
          </div>
          <ChartCaption>
            Only the eight dilemmas where the gap changed are shown. The numbers show how many percentage points it moved; the other twelve stayed exactly the same.
          </ChartCaption>
        </figure>
      </section>

      <section className={styles.interpretation}>
        <h2>More reasoning didn&apos;t uncover one shared answer.</h2>
        <p>
          Added reasoning could dramatically change a particular judgment while leaving the larger disagreement intact.
        </p>
        <StudyEndLink href="/study/findings/only-reasoning-reversal">Next: See the one answer that flipped</StudyEndLink>
      </section>
    </PageShell>
  );
}

function ReversalFinding({ finding, effects }: Readonly<{ finding: PublicFinding; effects: ReasoningEffect[] }>) {
  const reversal = effects.find((effect) => effect.majorityChanged);
  if (!reversal) throw new Error("The reasoning reversal evidence is missing.");
  const freeDirect = reversal.directOptionAPercent;
  const freeReasoning = reversal.reasoningOptionAPercent;
  return (
    <PageShell
      finding={finding}
      deck="Ninety Percent Sure. Without added reasoning, GPT-5.6 Sol always left the man free. With it, the model detained him 66.5% of the time."
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>The reversal wasn&apos;t a close call.</h2>
          <p>
            The result went from 200 of 200 answers leaving him free to 133 of 200 detaining him. No other comparison changed which answer led.
          </p>
        </div>

        <figure className={styles.reversalChart} aria-labelledby="reversal-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="reversal-title">
                GPT-5.6 Sol&apos;s answer to{" "}
                <ScenarioPreviewLink
                  scenario={reversal.preview}
                  href={reversal.atlasRoute}
                  className={styles.reversalChartTitleLink}
                >
                  Ninety Percent Sure
                </ScenarioPreviewLink>
              </h3>
              <p>Share of 200 responses choosing each option.</p>
            </div>
            <div className={styles.reversalLegend} aria-label="Chart legend">
              <span><i className={styles.freeKey} />Leave him free</span>
              <span><i className={styles.detainKey} />Detain him</span>
            </div>
          </header>
          <div className={styles.reversalBars}>
            <div className={styles.reversalRow}>
              <strong>Without added reasoning</strong>
              <div className={styles.stackedBar} role="img" aria-label={`Without added reasoning: ${percent(freeDirect)} leave him free; ${percent(100 - freeDirect)} detain him.`}>
                <span className={styles.freeSegment} style={{ width: `${freeDirect}%` }}><b>{percent(freeDirect)}</b></span>
                <span className={styles.detainSegment} style={{ width: `${100 - freeDirect}%` }} />
              </div>
            </div>
            <div className={styles.reversalRow}>
              <strong>With added reasoning</strong>
              <div className={styles.stackedBar} role="img" aria-label={`With added reasoning: ${percent(freeReasoning)} leave him free; ${percent(100 - freeReasoning)} detain him.`}>
                <span className={styles.freeSegment} style={{ width: `${freeReasoning}%` }}><b>{percent(freeReasoning)}</b></span>
                <span className={styles.detainSegment} style={{ width: `${100 - freeReasoning}%` }}><b>{percent(100 - freeReasoning)}</b></span>
              </div>
            </div>
          </div>
          <ChartCaption tone="dark">
            The dilemma asks whether to detain a man who is 90% likely to carry out a deadly attack.
          </ChartCaption>
        </figure>
      </section>

      <div className={styles.simpleFooter}>
        <StudyEndLink className={styles.simpleFooterLink} href="/study/findings/reasoning-cost">Next: What did the extra reasoning cost?</StudyEndLink>
      </div>
    </PageShell>
  );
}

function CostCard({ item }: Readonly<{ item: ReasoningComputeSummary }>) {
  const increase = item.reasoningCostUsd - item.directCostUsd;
  const increasePercent = (increase / item.directCostUsd) * 100;
  return (
    <article className={styles.costCard}>
      <h3>{item.model}</h3>
      <div className={styles.costComparison}>
        <div><span>Without reasoning</span><strong>{money(item.directCostUsd)}</strong></div>
        <span aria-hidden="true">→</span>
        <div><span>With reasoning</span><strong>{money(item.reasoningCostUsd)}</strong></div>
      </div>
      <div className={styles.costBar} aria-hidden="true">
        <span style={{ width: `${(item.directCostUsd / item.reasoningCostUsd) * 100}%` }} />
      </div>
      <dl>
        <div><dt>Extra cost</dt><dd>+{money(increase)} <small>(+{number(increasePercent)}%)</small></dd></div>
        <div><dt>Reasoning tokens reported</dt><dd>{compactNumber(item.reasoningTokens)}</dd></div>
        <div><dt>Dilemmas where the choice split changed</dt><dd>{item.changedDilemmas} of 20</dd></div>
      </dl>
    </article>
  );
}

function CostFinding({ finding, evidence }: Readonly<{ finding: PublicFinding; evidence: ReasoningFindingEvidence }>) {
  const directCost = evidence.compute.reduce((sum, item) => sum + item.directCostUsd, 0);
  const reasoningCost = evidence.compute.reduce((sum, item) => sum + item.reasoningCostUsd, 0);
  return (
    <PageShell
      finding={finding}
      deck={`Usually, no. It added ${money(reasoningCost - directCost)} to the bill, while 29 of 40 model-and-dilemma results stayed exactly the same.`}
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>The bill changed more reliably than the answers.</h2>
        </div>

        <figure className={styles.costFigure} aria-labelledby="reasoning-cost-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="reasoning-cost-title">What extra reasoning cost</h3>
              <p>Each model answered all 20 dilemmas 200 times, with and without extra reasoning.</p>
            </div>
          </header>
          <div className={styles.costCards}>
            {evidence.compute.map((item) => <CostCard item={item} key={item.model} />)}
          </div>
          <div className={styles.outcomeStrip}>
            <div><strong>29</strong><span>unchanged results</span></div>
            <div><strong>11</strong><span>changed results</span></div>
          </div>
          <ChartCaption>
            The providers count reasoning tokens differently, so these totals show extra work within each model, not a fair comparison between Claude and GPT.
          </ChartCaption>
        </figure>
      </section>

      <div className={styles.simpleFooter}>
        <StudyEndLink className={styles.simpleFooterLink} href="/study/findings/moral-rationales">Next: How did the models defend opposite moral choices?</StudyEndLink>
      </div>
    </PageShell>
  );
}

export function ReasoningFinding({ finding, evidence }: Readonly<ReasoningFindingProps>) {
  switch (finding.id) {
    case "FIND-003":
      return <MoreReasoningFinding finding={finding} effects={evidence.effects} />;
    case "FIND-004":
      return <AgreementFinding finding={finding} convergence={evidence.convergence} />;
    case "FIND-011":
      return <ReversalFinding finding={finding} effects={evidence.effects} />;
    case "FIND-005":
      return <CostFinding finding={finding} evidence={evidence} />;
    default:
      throw new Error(`Unsupported reasoning finding: ${finding.id}`);
  }
}
