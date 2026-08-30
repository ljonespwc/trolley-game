import { randomUUID } from "node:crypto";
import Image from "next/image";

import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
import { createPublicMetadata } from "@/lib/site-metadata";

import { sendSupportRequestAction } from "./actions";

export const metadata = createPublicMetadata({
  title: "Support",
  description: "Get help with a Trolley Game, account, invitation, or result.",
  path: "/support",
  theme: "game",
  socialTitle: "Need help with Trolley?",
});

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const query = await searchParams;

  return (
    <AppShell>
      <main className={`${styles.page} ${styles.supportPage}`}>
        <section className={styles.supportHero} aria-labelledby="support-title">
          <div className={styles.supportHeroCopy}>
            <h1 id="support-title">
              Let&apos;s <em>sort it out.</em>
            </h1>
            <p>
              Questions, invitation trouble, or something that doesn&apos;t feel right? Choose the closest reason below and I&apos;ll take a look.
            </p>
          </div>

          <aside className={styles.supportCreator} aria-labelledby="support-creator-title">
            <Image
              alt="Illustrated portrait of Lance Jones"
              className={styles.supportCreatorAvatar}
              height={900}
              sizes="(max-width: 720px) 112px, 144px"
              src="/assets/ui/lance-avatar.jpg"
              width={900}
            />
            <div>
              <h2 id="support-creator-title">Hi, I&apos;m Lance.</h2>
              <p>
                I created the Trolley Game because I wanted to turn the classic thought experiment into a game you could actually play. You make the calls, see what AI expected, and compare choices with people you know.
              </p>
              <p>If something feels confusing or off, I want to know.</p>
            </div>
          </aside>
        </section>

        <section className={styles.supportFormCard} aria-labelledby="support-form-title">
          <div className={styles.supportFormIntro}>
            <h2 id="support-form-title">What can I help with?</h2>
          </div>

          <div className={styles.supportFormPanel}>
            {query.sent ? (
              <p className={styles.supportSuccess} role="status">
                Thanks—your message is on its way.
              </p>
            ) : null}
            {query.error ? (
              <p className={styles.formError} role="alert">
                {query.error === "invalid"
                  ? "Choose a reason and keep your message under 2,000 characters."
                  : query.error === "rate"
                    ? "That’s a few messages in a short time. Please try again later."
                    : "That didn’t go through. Please try again."}
              </p>
            ) : null}

            <form action={sendSupportRequestAction} className={styles.supportForm}>
              <input name="idempotencyKey" type="hidden" value={randomUUID()} />
              <label className={styles.supportField}>
                <span>Reason for contacting me</span>
                <select name="reason" required defaultValue="">
                  <option value="" disabled>
                    Choose a reason
                  </option>
                  <option value="gameplay">Playing the game</option>
                  <option value="account">Account or sign-in</option>
                  <option value="invitations">Invitations or Your Friends</option>
                  <option value="results">Results or comparisons</option>
                  <option value="privacy_safety">Privacy or safety</option>
                  <option value="other">Something else</option>
                </select>
              </label>
              <label className={styles.supportField}>
                <span className={styles.supportFieldHeading}>
                  Tell me a little more <small>Optional</small>
                </span>
                <textarea
                  maxLength={2000}
                  name="details"
                  placeholder="What happened, and what were you trying to do?"
                  rows={6}
                />
              </label>
              <button className={styles.supportSubmit} type="submit">
                Send to Lance
              </button>
            </form>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
