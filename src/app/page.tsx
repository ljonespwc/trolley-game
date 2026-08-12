import { cookies } from "next/headers";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/trolley/app-shell";
import { ModeSelector } from "@/components/trolley/mode-selector";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { ProductEvent } from "@/components/trolley/product-event";
import { TitleSoundTrigger } from "@/components/trolley/title-sound-trigger";
import { getVerifiedUser } from "@/lib/auth/server";
import { hasReturningPlayerMarker, RETURNING_PLAYER_COOKIE } from "@/lib/auth/session-recovery";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential, resolveGuestCredentialHint } from "@/lib/guest/data";
import { loadPreferredDirectRuns } from "@/lib/results/run-status";
import { createServiceClient } from "@/lib/supabase/service";

const SHARE_TITLE = "The Trolley Problem. Now it’s your move.";
const SHARE_DESCRIPTION = "Ten impossible choices. No clean answers. Make your calls, then see how other players responded.";
const SHARE_IMAGE = {
  url: "/assets/ui/trolley-reference.png",
  width: 1672,
  height: 941,
  alt: "An illustrated red cable car racing uphill toward a track switch in San Francisco.",
};

export const metadata: Metadata = {
  title: { absolute: "The Trolley Game" },
  description: SHARE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Trolley Game",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

export default async function Home() {
  const client = createServiceClient();
  const cookieStore = await cookies();
  const guestCredential = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  const [user, guestHint] = await Promise.all([
    getVerifiedUser(),
    resolveGuestCredentialHint(guestCredential, client),
  ]);
  if (!user && (
    hasReturningPlayerMarker(cookieStore.get(RETURNING_PLAYER_COOKIE)?.value)
    || guestHint === "returning_account"
  )) {
    redirect("/sign-in?reason=session-expired&next=/");
  }
  const guest = guestHint === "active_guest"
    ? await resolveGuestCredential(guestCredential, client)
    : null;
  const runs = await loadPreferredDirectRuns(client, {
    userId: user?.id,
    guestSessionId: guest?.id,
  });
  const progressByMode = Object.fromEntries(CONTENT_CATALOG.questionSets.map((set) => {
    const run = runs.get(QUESTION_SET_DATABASE_IDS[set.mode]);
    return [set.mode, run ? { status: run.status, currentPosition: run.current_position } : null];
  }));

  return (
    <AppShell currentSection="play">
      <main className={`${styles.page} ${styles.homePage}`}>
        <ProductEvent eventName="landing_viewed" />
        <TitleSoundTrigger />
        <section className={styles.homeHero} aria-labelledby="home-title">
          <Image
            alt="An illustrated red cable car racing uphill toward a track switch in San Francisco."
            className={styles.homeHeroImage}
            fill
            preload
            sizes="(max-width: 768px) 100vw, 1184px"
            src="/assets/ui/trolley-reference.png"
          />
          <div className={styles.homeHeroShade} aria-hidden="true" />
          <div className={styles.homeHeroCopy}>
            <p className={styles.homeKicker}>The classic thought experiment</p>
            <h1 id="home-title">The Trolley Problem.<br /><em>Now it’s your move.</em></h1>
            <p>A runaway trolley. Two tracks. No clean answer. Make the call, then see what AI predicted you’d do.</p>
          </div>
        </section>

        <section className={styles.homeModes} aria-labelledby="choose-mode-title">
          <div className={styles.homeSectionHeading}>
            <h2 id="choose-mode-title">Choose what’s at stake.</h2>
          </div>
          <ModeSelector progressByMode={progressByMode} sets={CONTENT_CATALOG.questionSets} />
        </section>

        <section className={styles.howItWorks} aria-labelledby="how-it-works-title">
          <div className={styles.homeSectionHeading}>
            <h2 id="how-it-works-title">Your decisions become the game.</h2>
          </div>
          <ol className={styles.homeSteps}>
            <li><span>01</span><strong>Face the problem.</strong><p>Read the scenario. Decide which track you’re willing to take.</p></li>
            <li><span>02</span><strong>Lock it in.</strong><p>The AI seals its predictions before you commit. Compare notes when you’re done.</p></li>
            <li><span>03</span><strong>Compare with friends.</strong><p>Invite a friend to face the same ten dilemmas, then see where your decisions split.</p></li>
          </ol>
        </section>
      </main>
    </AppShell>
  );
}
