import { cookies } from "next/headers";
import Image from "next/image";

import { AppShell } from "@/components/trolley/app-shell";
import { ModeSelector } from "@/components/trolley/mode-selector";
import styles from "@/components/trolley/trolley.module.css";
import { CONTENT_CATALOG } from "@/content/catalog";
import { QUESTION_SET_DATABASE_IDS } from "@/content/database-ids";
import { ProductEvent } from "@/components/trolley/product-event";
import { getVerifiedUser } from "@/lib/auth/server";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { createServiceClient, requireData } from "@/lib/supabase/service";

type RunSummary = Readonly<{
  question_set_id: string;
  status: string;
  current_position: number;
}>;

export default async function Home() {
  const client = createServiceClient();
  const cookieStore = await cookies();
  const user = await getVerifiedUser();
  const guest = user ? null : await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  const query = client.from("play_runs").select("question_set_id,status,current_position").neq("status", "abandoned");
  const runs = user
    ? await requireData<RunSummary[]>(query.eq("user_id", user.id).eq("aggregate_eligible", true))
    : guest ? await requireData<RunSummary[]>(query.eq("guest_session_id", guest.id)) : [];
  const progressByMode = Object.fromEntries(CONTENT_CATALOG.questionSets.map((set) => {
    const run = runs.find((candidate) => candidate.question_set_id === QUESTION_SET_DATABASE_IDS[set.mode]);
    return [set.mode, run ? { status: run.status, currentPosition: run.current_position } : null];
  }));

  return (
    <AppShell currentSection="play">
      <main className={`${styles.page} ${styles.homePage}`}>
        <ProductEvent eventName="landing_viewed" />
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
            <p>A runaway trolley. Two tracks. No clean answer. Make the impossible choices, then see what AI predicted you’d choose.</p>
          </div>
        </section>

        <section className={styles.homeModes} aria-labelledby="choose-mode-title">
          <div className={styles.homeSectionHeading}>
            <h2 id="choose-mode-title">How impossible do you want it?</h2>
          </div>
          <ModeSelector progressByMode={progressByMode} sets={CONTENT_CATALOG.questionSets} />
        </section>

        <section className={styles.howItWorks} aria-labelledby="how-it-works-title">
          <div className={styles.homeSectionHeading}>
            <h2 id="how-it-works-title">Your choices become the game.</h2>
          </div>
          <ol className={styles.homeSteps}>
            <li><span>01</span><strong>Face the problem.</strong><p>Read the scenario. Decide which track you’re willing to take.</p></li>
            <li><span>02</span><strong>Lock your choices.</strong><p>The AI seals its predictions before you make your calls. Compare notes when you’re done.</p></li>
            <li><span>03</span><strong>Test your friends.</strong><p>Invite one or more friends to make their own choices, and also try to predict yours.</p></li>
          </ol>
        </section>
      </main>
    </AppShell>
  );
}
