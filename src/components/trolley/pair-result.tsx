import { randomUUID } from "node:crypto";
import Link from "next/link";

import { createInvitationAction } from "@/app/invite/actions";
import { createInvitationToken } from "@/lib/invitations/secret";
import type { AwaitedReturn } from "@/lib/pair/types";

import { ProductEvent } from "./product-event";
import styles from "./trolley.module.css";

export function PairResult({ result }: { result: AwaitedReturn }) {
  return <section className={styles.factualResult} aria-labelledby="pair-title">
    <ProductEvent eventName="result_tab_viewed" setSlug={result.set.slug} properties={{ tab: "pair" }} />
    <header className={styles.resultHeader}>
      <p className={styles.eyebrow}>{result.set.title} · Private comparison</p>
      <h1 id="pair-title">Wait—you chose that?</h1>
      <p>{result.subjectName} and {result.friendName} faced the same ten dilemmas. Now you can see exactly where your decisions matched—and where they did not.</p>
    </header>

    <div className={styles.resultGrid}>
      <div className={styles.unavailableNotice}><strong>Same choice on {result.agreement} of 10</strong><span>Agreement is a count, not a compatibility score.</span></div>
      <div className={styles.unavailableNotice}><strong>Different choice on {result.differences} of 10</strong><span>The interesting part is seeing which dilemmas split you.</span></div>
    </div>

    <ol className={styles.decisionTrail} aria-label="Private answer comparison">
      {result.rows.map((row, index) => <li key={row.dilemmaId}>
        <span className={styles.decisionNumber}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.decisionCopy}>
          <strong>{row.title} · {row.agreed ? "Same choice" : "Different choices"}</strong>
          <span>{result.subjectName}: {result.set.dilemmas[index]!.options[row.subjectOption].shortLabel}</span>
          <span>{result.friendName}: {result.set.dilemmas[index]!.options[row.friendOption].shortLabel}</span>
        </span>
      </li>)}
    </ol>

    <form action={createInvitationAction} className={styles.unavailableNotice}>
      <input name="setSlug" type="hidden" value={result.set.slug} />
      <input name="channel" type="hidden" value="claimable_link" />
      <input name="token" type="hidden" value={createInvitationToken()} />
      <input name="idempotencyKey" type="hidden" value={randomUUID()} />
      <input name="email" type="hidden" value="" />
      <label><input name="disclosure" required type="checkbox" value="accepted" /> After you both finish, you’ll each see the other person’s ten choices and where you agreed.</label>
      <button className={styles.primaryAction}>Compare with someone else</button>
    </form>
    <div className={styles.resultActions}>
      <Link className={styles.secondaryAction} href={`/invite/new/${result.set.slug}`}>Invite someone by email</Link>
      <Link className={styles.secondaryAction} href="/results">Your Results</Link>
      <Link className={styles.secondaryAction} href={`/play/${result.set.slug === "high-stakes-v1" ? "social-stakes-v1" : "high-stakes-v1"}`}>Open the other game</Link>
    </div>
    <p className={styles.pendingActions}>This comparison is private to the two people who played it. Leaving or removal ends future access.</p>
  </section>;
}
