import { startGuestPlayAction } from "@/app/play/actions";
import type { QuestionSetManifest } from "@/content/types";

import styles from "./trolley.module.css";

export function AgeGate({
  ageAlreadyConfirmed = false,
  set,
  showError,
}: {
  ageAlreadyConfirmed?: boolean;
  set: QuestionSetManifest;
  showError: boolean;
}) {
  return (
    <section className={styles.ageGate} aria-labelledby="age-gate-title">
      <p className={styles.eyebrow}>{set.title}</p>
      <h1 id="age-gate-title">{ageAlreadyConfirmed ? `Start ${set.title}` : "Before you start"}</h1>
      <p>{set.framing}</p>
      <p className={styles.contentNote}>Content note: {set.contentNote}</p>
      <form action={startGuestPlayAction}>
        <input name="setSlug" type="hidden" value={set.slug} />
        {ageAlreadyConfirmed ? (
          <p className={styles.trustCopy}>Your 16+ confirmation is already saved in this browser.</p>
        ) : (
          <label className={styles.ageCheck}>
            <input aria-describedby={showError ? "age-error" : undefined} name="ageConfirmed" type="checkbox" value="yes" />
            <span>I am 16 or older.</span>
          </label>
        )}
        {showError && !ageAlreadyConfirmed ? <p className={styles.formError} id="age-error" role="alert">You must be 16 or older to play Trolley.</p> : null}
        <button className={styles.primaryAction} type="submit">Start {set.title}</button>
      </form>
      <p className={styles.trustCopy}>Self-attestation only. No email required. Your progress stays in this browser for 30 days.</p>
    </section>
  );
}
