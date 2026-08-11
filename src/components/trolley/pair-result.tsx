import Link from "next/link";
import { CirclesThree } from "@phosphor-icons/react/dist/ssr/CirclesThree";
import { Equals } from "@phosphor-icons/react/dist/ssr/Equals";
import { ListChecks } from "@phosphor-icons/react/dist/ssr/ListChecks";
import { NotEquals } from "@phosphor-icons/react/dist/ssr/NotEquals";
import { UsersThree } from "@phosphor-icons/react/dist/ssr/UsersThree";

import type { AwaitedReturn } from "@/lib/pair/types";

import { ProductEvent } from "./product-event";
import { ScenarioHeader } from "./scenario-header";
import { SoundArrival } from "./sound-arrival";
import styles from "./trolley.module.css";

export function PairResult({ result }: { result: AwaitedReturn }) {
  return (
    <section className={styles.pairResultPage} aria-labelledby="pair-title">
      <SoundArrival event="comparison-ready" />
      <ProductEvent eventName="result_tab_viewed" setSlug={result.set.slug} properties={{ tab: "pair" }} />
      <div className={`${styles.personalResult} ${styles.pairResult}`}>

        <header className={`${styles.personalResultHeader} ${styles.pairResultHeader}`}>
          <h1 id="pair-title"><span>Your choices,</span> <span>side by side.</span></h1>
          <p>See where {result.subjectName} and {result.friendName} made the same call—and where you split.</p>
        </header>

        <section className={`${styles.personalResultSummary} ${styles.pairResultSummary}`} aria-label="Choice comparison overview">
          <div className={styles.pairAgreementVisual}>
            <ol className={styles.pairAgreementMap} aria-label={`${result.agreement} same choices and ${result.differences} different choices`}>
              {result.rows.map((row, index) => (
                <li className={row.agreed ? styles.pairAgreementSame : styles.pairAgreementDifferent} key={row.dilemmaId}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <small className={styles.srOnly}>{row.title}: {row.agreed ? "Same choice" : "Different choices"}</small>
                </li>
              ))}
            </ol>
            <div className={styles.pairAgreementLegend}>
              <span><i className={styles.pairSameKey} />Same</span>
              <span><i className={styles.pairDifferentKey} />Different</span>
            </div>
          </div>
        </section>

        <ol className={styles.pairDecisionGrid} aria-label="Private answer comparison">
          {result.rows.map((row, index) => {
            const dilemma = result.set.dilemmas[index]!;
            const subjectChoice = dilemma.options[row.subjectOption].shortLabel;
            const friendChoice = dilemma.options[row.friendOption].shortLabel;
            return (
              <li className={styles.pairDecisionCard} key={row.dilemmaId}>
                <div className={styles.pairDecisionMedia}>
                  <ScenarioHeader asset={dilemma.asset} />
                  <span className={styles.personalDecisionNumber}>{dilemma.order}</span>
                </div>

                <div className={styles.pairDecisionBody}>
                  <h2>{row.title}</h2>
                  <p className={styles.personalDecisionScenario}>{dilemma.scenario}</p>
                  <div className={styles.pairChoiceComparison}>
                    <div className={styles.pairPlayerChoice}>
                      <span>{result.subjectName}</span>
                      <strong>{subjectChoice}</strong>
                    </div>
                    <span className={`${styles.pairChoiceRelation} ${row.agreed ? styles.pairRelationSame : styles.pairRelationDifferent}`}>
                      {row.agreed
                        ? <Equals aria-hidden="true" size={21} weight="bold" />
                        : <NotEquals aria-hidden="true" size={21} weight="bold" />}
                      <small className={styles.srOnly}>{row.agreed ? "made the same choice as" : "made a different choice from"}</small>
                    </span>
                    <div className={styles.pairPlayerChoice}>
                      <span>{result.friendName}</span>
                      <strong>{friendChoice}</strong>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <nav className={`${styles.personalResultActions} ${styles.personalResultActionsThree} ${styles.pairResultActions}`} aria-label="Next steps">
        <Link className={styles.pairPrimaryAction} href={`/invite/new/${result.set.slug}`}>
          <UsersThree aria-hidden="true" size={42} weight="duotone" />
          <span>
            <strong>Invite a Friend</strong>
            <small>Start another private comparison.</small>
          </span>
        </Link>
        <Link href="/circles">
          <CirclesThree aria-hidden="true" size={42} weight="duotone" />
          <span>
            <strong>Your Friends</strong>
            <small>Manage invitations and finished comparisons.</small>
          </span>
        </Link>
        <Link href="/results">
          <ListChecks aria-hidden="true" size={42} weight="duotone" />
          <span>
            <strong>Your Results</strong>
            <small>Return to your own ten decisions.</small>
          </span>
        </Link>
      </nav>
    </section>
  );
}
