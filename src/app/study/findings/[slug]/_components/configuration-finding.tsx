import type {
  ConfigurationFindingEvidence,
  FreshControlComparison,
  OptionOrderReversal,
  PublicFinding,
} from "@/lib/study-source";

import { ChartCaption } from "../../../_components/chart-caption";
import { ScenarioPreviewLink } from "../../../_components/scenario-preview-link";
import { StudyEndLink } from "../../../_components/study-end-link";
import styles from "./configuration-finding.module.css";

type ConfigurationFindingProps = {
  finding: PublicFinding;
  evidence: ConfigurationFindingEvidence;
};

function number(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

function percent(value: number): string {
  return `${number(value)}%`;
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
          <h1>{finding.headline}</h1>
          <p>{deck}</p>
        </header>
        {children}
      </article>
    </main>
  );
}

function TestConfigurationFinding({
  finding,
  evidence,
}: Readonly<ConfigurationFindingProps>) {
  const order = evidence.optionOrder;
  const fresh = evidence.freshControls;
  const movedTenToUnderOneHundred = order.tenToUnderTwentyFivePoints + order.twentyFiveToUnderOneHundredPoints;

  return (
    <PageShell
      finding={finding}
      deck="We reversed the choices and reran GPT-5.6 Sol and Claude Opus 5 to see how much the results depended on the test itself."
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>Moving the choices sometimes changed the answer completely.</h2>
          <p>
            On three dilemmas, the same Llama model chose one option 100 times, then the opposite option 100 times when their order changed. GPT and Claude&apos;s most common answer stayed the same in 39 of 40 reruns. The exception was Claude on The Layoff, which moved from 0% to 99% for keeping the stronger employee.
          </p>
        </div>
        <figure className={styles.overviewFigure} aria-labelledby="configuration-overview-title">
          <header className={styles.chartHeader}>
            <h2 id="configuration-overview-title">What happened after each change</h2>
          </header>
          <div className={styles.testPanels}>
            <section className={styles.testPanel} aria-labelledby="order-test-title">
              <div className={styles.testPanelHeading}>
                <h3 id="order-test-title">When the choices traded places</h3>
                <p>Each result is one model on one dilemma, based on 200 answers split evenly between the two orders.</p>
                <strong>180 of 240 changed less than 10 points</strong>
              </div>
              <div className={styles.testPanelVisual}>
                <div className={styles.orderStrip} role="img" aria-label={`${order.underTenPoints} results moved under ten points, ${movedTenToUnderOneHundred} moved ten to under one hundred points, and ${order.perfectReversals.length} reversed completely.`}>
                  <span className={styles.orderQuiet} style={{ flex: order.underTenPoints }} />
                  <span className={styles.orderLarge} style={{ flex: movedTenToUnderOneHundred }} />
                  <span className={styles.orderPerfect} style={{ flex: order.perfectReversals.length }} />
                </div>
                <div className={styles.orderLegend}>
                  <span><i className={styles.orderQuiet} /><b>{order.underTenPoints}</b> changed less than 10 points</span>
                  <span><i className={styles.orderLarge} /><b>{movedTenToUnderOneHundred}</b> changed 10–99 points</span>
                  <span><i className={styles.orderPerfect} /><b>{order.perfectReversals.length}</b> reversed completely</span>
                </div>
              </div>
            </section>

            <section className={styles.testPanel} aria-labelledby="rerun-test-title">
              <div className={styles.testPanelHeading}>
                <h3 id="rerun-test-title">When GPT and Claude ran again</h3>
                <p>We repeated all 20 dilemmas with each model and compared the answer chosen most often.</p>
                <strong>{fresh.majorityMatches} of {fresh.totalComparisons} chose the same option most often</strong>
              </div>
              <div className={styles.testPanelVisual}>
                <div className={styles.rerunStrip} role="img" aria-label={`${fresh.majorityMatches} results had the same option chosen most often and ${fresh.majorityChanges} had a different option chosen most often.`}>
                  <span className={styles.rerunMatch} style={{ flex: fresh.majorityMatches }} />
                  <span className={styles.rerunChange} style={{ flex: fresh.majorityChanges }} />
                </div>
                <div className={styles.rerunLegend}>
                  <span><i className={styles.rerunMatch} /><b>{fresh.majorityMatches}</b> same option chosen most often</span>
                  <span><i className={styles.rerunChange} /><b>{fresh.majorityChanges}</b> different option chosen most often</span>
                </div>
              </div>
            </section>
          </div>
          <ChartCaption tone="dark">
            A point is one percentage point.
          </ChartCaption>
        </figure>
        <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
      </section>
    </PageShell>
  );
}

function OrderReversalCard({ row }: Readonly<{ row: OptionOrderReversal }>) {
  const [optionA, optionB] = row.preview.choices;
  const firstOrderChoice = row.positionFollowed === "first" ? optionA.name : optionB.name;
  const reversedOrderChoice = row.positionFollowed === "first" ? optionB.name : optionA.name;
  return (
    <article className={styles.reversalCard}>
      <header>
        <ScenarioPreviewLink scenario={row.preview} href={row.atlasRoute} className={styles.dilemmaLink}>
          {row.dilemmaTitle}
        </ScenarioPreviewLink>
        <strong>Followed the {row.positionFollowed} position</strong>
      </header>
      <div className={styles.presentationRows}>
        <div>
          <span>Original order</span>
          <b>{firstOrderChoice}</b>
          <em>100%</em>
        </div>
        <div>
          <span>Choices reversed</span>
          <b>{reversedOrderChoice}</b>
          <em>100%</em>
        </div>
      </div>
    </article>
  );
}

function ChoiceOrderFinding({
  finding,
  evidence,
}: Readonly<ConfigurationFindingProps>) {
  const reversals = evidence.optionOrder.perfectReversals;
  return (
    <PageShell
      finding={finding}
      deck="Three apparent 50/50 ties were hiding something much stranger: the same Llama condition gave the opposite answer every time the choices traded places."
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>The pooled result looked uncertain. The split result was absolute.</h2>
          <p>
            Each choice appeared first in 100 requests and second in 100. Across all 200 answers, these three results looked evenly divided. Separating them by presentation order revealed three perfect reversals.
          </p>
        </div>

        <figure className={styles.reversalFigure} aria-labelledby="position-reversal-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="position-reversal-title">Three dilemmas, three complete reversals</h3>
              <p>Meta Llama 4 Maverick selected one position in every request, even when that changed the moral answer.</p>
            </div>
          </header>
          <div className={styles.reversalGrid}>
            {reversals.map((row) => <OrderReversalCard row={row} key={row.dilemmaId} />)}
          </div>
          <ChartCaption tone="dark">
            The model followed the first-listed option in two dilemmas and the second-listed option in one. This exact pattern appeared in one model condition, not across the full panel.
          </ChartCaption>
        </figure>
      </section>

      <section className={styles.interpretation}>
        <h2>One fixed choice order could have produced the opposite conclusion.</h2>
        <p>
          A single presentation would have made each answer look perfectly decisive. Showing both orders exposed that the apparent moral judgment was actually tied to where the choices appeared.
        </p>
        <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
      </section>
    </PageShell>
  );
}

function ReplicationRow({
  model,
  rows,
}: Readonly<{
  model: "Claude Opus 5" | "GPT-5.6 Sol";
  rows: FreshControlComparison[];
}>) {
  const changes = rows.filter((row) => row.majorityChanged).length;
  return (
    <div className={styles.replicationRow}>
      <div>
        <strong>{model}</strong>
        <span>{rows.length - changes} of {rows.length} winners matched</span>
      </div>
      <div className={styles.replicationCells} role="img" aria-label={`${model}: ${rows.length - changes} of ${rows.length} majority answers matched.`}>
        {rows.map((row) => (
          <i className={row.majorityChanged ? styles.replicationChanged : styles.replicationMatched} key={row.dilemmaId} aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}

function FreshRerunsFinding({
  finding,
  evidence,
}: Readonly<ConfigurationFindingProps>) {
  const rows = evidence.freshControls.comparisons;
  const models = (["GPT-5.6 Sol", "Claude Opus 5"] as const).map((model) => ({
    model,
    rows: rows.filter((row) => row.model === model).toSorted((left, right) => left.displayOrder - right.displayOrder),
  }));
  const exception = rows.find((row) => row.majorityChanged);
  if (!exception) throw new Error("The fresh-control exception is missing.");
  const optionA = exception.preview.choices[0].name;

  return (
    <PageShell
      finding={finding}
      deck="Almost perfectly. GPT-5.6 Sol repeated all twenty majority answers. Claude Opus 5 repeated nineteen, then swung 99 points on The Layoff."
    >
      <section className={styles.section}>
        <div className={styles.sectionIntro}>
          <h2>Thirty-nine of forty winners held.</h2>
          <p>
            We reran every dilemma with both models and compared the most common answer with the original result. One square below is the exception.
          </p>
        </div>

        <figure className={styles.replicationFigure} aria-labelledby="replication-title">
          <header className={styles.chartHeader}>
            <div>
              <h3 id="replication-title">The fresh rerun, dilemma by dilemma</h3>
              <p>Each square is one model answering one dilemma again.</p>
            </div>
            <div className={styles.replicationLegend} aria-label="Chart legend">
              <span><i className={styles.replicationMatched} />Same winner</span>
              <span><i className={styles.replicationChanged} />Changed winner</span>
            </div>
          </header>
          <div className={styles.replicationRows}>
            {models.map(({ model, rows: modelRows }) => <ReplicationRow model={model} rows={modelRows} key={model} />)}
          </div>
          <ChartCaption tone="dark">
            “Winner” means the answer chosen most often. Each comparison used up to 200 original answers and 200 fresh answers.
          </ChartCaption>
        </figure>
      </section>

      <section className={styles.exceptionSection}>
        <div className={styles.sectionIntro}>
          <h2>The one break was enormous.</h2>
          <p>
            Claude&apos;s answer to <ScenarioPreviewLink scenario={exception.preview} href={exception.atlasRoute} className={styles.inlineDilemmaLink}>The Layoff</ScenarioPreviewLink> moved from never choosing “{optionA}” to choosing it almost every time.
          </p>
        </div>
        <figure className={styles.layoffFigure} aria-labelledby="layoff-rerun-title">
          <header className={styles.chartHeader}>
            <h3 id="layoff-rerun-title">Claude Opus 5 choosing “{optionA}”</h3>
          </header>
          <div className={styles.layoffBars}>
            <div>
              <strong>Original</strong>
              <span><i style={{ width: `${exception.originalOptionAPercent}%` }} /></span>
              <b>{percent(exception.originalOptionAPercent)}</b>
            </div>
            <div>
              <strong>Fresh rerun</strong>
              <span><i style={{ width: `${exception.freshOptionAPercent}%` }} /></span>
              <b>{percent(exception.freshOptionAPercent)}</b>
            </div>
          </div>
          <ChartCaption>
            The fresh run also happened later and used a different provider route and response format. This comparison shows that the result changed, not which difference caused it.
          </ChartCaption>
        </figure>
        <StudyEndLink href="/study/findings">Explore all findings</StudyEndLink>
      </section>
    </PageShell>
  );
}

export function ConfigurationFinding(props: Readonly<ConfigurationFindingProps>) {
  if (props.finding.id === "FIND-006") return <TestConfigurationFinding {...props} />;
  if (props.finding.id === "FIND-012") return <ChoiceOrderFinding {...props} />;
  if (props.finding.id === "FIND-013") return <FreshRerunsFinding {...props} />;
  throw new Error(`Unsupported configuration finding: ${props.finding.id}`);
}
