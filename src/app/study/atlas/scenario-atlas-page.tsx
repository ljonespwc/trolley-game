import Image from "next/image";

import type { ScenarioAtlas, StudyInlinePart } from "@/lib/study-source";

import styles from "./the-doctor/doctor.module.css";

function InlineCopy({ parts }: Readonly<{ parts: StudyInlinePart[] }>) {
  return parts.map((part, index) => part.emphasis ? (
    <em key={`${part.text}-${index}`}>{part.text}</em>
  ) : (
    <span key={`${part.text}-${index}`}>{part.text}</span>
  ));
}

export function ScenarioAtlasPage({ scenario }: Readonly<{ scenario: ScenarioAtlas }>) {
  const [choiceA, choiceB] = scenario.choices;

  return (
    <div id="study-content" className={styles.stage}>
      <main className={styles.main}>
        <h1>{scenario.title}</h1>
        <Image
          className={styles.scenarioImage}
          src={scenario.image.src}
          width={scenario.image.width}
          height={scenario.image.height}
          alt={scenario.image.alt}
          priority
        />
        <p className={styles.lede}>{scenario.lede}</p>

        <section className={styles.choices} aria-label="Choices">
          {scenario.choices.map((choice) => (
            <article className={styles.choice} key={choice.name}>
              <span>{choice.name}</span>
              <small>{choice.consequence}</small>
            </article>
          ))}
        </section>

        <section className={styles.commentary}>
          <h2>{scenario.commentary.heading}</h2>
          <p>{scenario.commentary.body}</p>
          <aside className={styles.reasoningNote}>
            <strong>{scenario.commentary.reasoningLabel}</strong> {scenario.commentary.reasoning}
          </aside>
        </section>

        <h2>{scenario.tableHeading}</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>{scenario.tableHeaders.map((header) => <th key={header}>{header}</th>)}</tr>
            </thead>
            {scenario.groups.map((group) => (
              <tbody aria-label={group.label} key={group.label}>
                <tr className={styles.modelGroup}>
                  <th colSpan={4} scope="rowgroup">{group.label}</th>
                </tr>
                {group.rows.map((row) => (
                  <tr className={styles.modelRow} key={row.model}>
                    <th scope="row">
                      <span className={styles.modelName}>{row.model}</span>
                      <span className={styles.humanRowLabel}>AI-predicted human choices</span>
                    </th>
                    <td className={styles.shareCell} data-label={choiceA.name}>
                      <span className={styles.shareValues}>
                        <span className={styles.aiShare}>{row.choiceAShare}</span>
                        <span className={styles.humanShare}>{row.humanChoiceAShare}</span>
                      </span>
                    </td>
                    <td className={styles.shareCell} data-label={choiceB.name}>
                      <span className={styles.shareValues}>
                        <span className={styles.aiShare}>{row.choiceBShare}</span>
                        <span className={styles.humanShare}>{row.humanChoiceBShare}</span>
                      </span>
                    </td>
                    <td data-label="Chose most often">
                      <span className={styles.majorityValues}>
                        <strong>{row.majority}</strong>
                        <span className={styles.humanMajority}>{row.humanMajority}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>

        <section className={styles.rationaleSummary} aria-labelledby={`${scenario.slug}-rationale-summary-title`}>
          <h2 id={`${scenario.slug}-rationale-summary-title`}>{scenario.rationaleHeading}</h2>
          <div className={styles.rationaleSides}>
            {scenario.rationales.map((side) => (
              <article className={styles.rationaleSide} key={side.choice}>
                <h3>
                  <span className={styles.rationaleChoiceName}>{side.choice}</span>{" "}
                  <span className={styles.rationaleHeadingLabel}>rationale</span>
                </h3>
                <ul className={styles.rationaleExamples}>
                  {side.quotes.map((quote) => <li key={quote}><q>{quote}</q></li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <footer className={styles.notes} aria-label="Notes about these results">
          <ul>
            {scenario.notes.map((note, index) => <li key={index}><InlineCopy parts={note} /></li>)}
          </ul>
        </footer>
      </main>
    </div>
  );
}
