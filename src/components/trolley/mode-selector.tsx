import Link from "next/link";
import Image from "next/image";

import { startGuestPlayAction } from "@/app/play/actions";
import type { QuestionSetManifest } from "@/content/types";

import { ModeCardLinkStatus, ModeCardSubmitButton } from "./mode-card-pending";
import styles from "./trolley.module.css";

type ModeProgress = Readonly<{
  status: string;
  currentPosition: number;
}>;

const homeCopy = {
  high_stakes: {
    description: "Life-and-death dilemmas in the spirit of the original Trolley problem. Decide who—or what—you’re willing to sacrifice when every outcome costs something.",
    image: "/assets/ui/high-stakes-card.png",
    note: "Includes death, medical emergencies, and mortal danger.",
  },
  social_stakes: {
    description: "The same impossible logic, moved into everyday life. Weigh loyalty, privacy, money, ambition, and the people you care about.",
    image: "/assets/ui/social-stakes-card.png",
    note: "No death. Still no easy answers.",
  },
} as const;

function actionCopy(progress: ModeProgress | null) {
  if (!progress) return "Start";
  if (progress.status === "completed" || progress.currentPosition === 10) return "See Results";
  return "Continue";
}

function progressCopy(progress: ModeProgress | null) {
  if (!progress) return null;
  if (progress.status === "completed" || progress.currentPosition === 10) return "Your game is complete.";
  if (progress.currentPosition === 0) return "Pick up where you left off.";
  return `${progress.currentPosition} of 10 choices made.`;
}

export function ModeSelector({
  progressByMode,
  sets,
}: {
  progressByMode: Partial<Record<QuestionSetManifest["mode"], ModeProgress | null>>;
  sets: readonly QuestionSetManifest[];
}) {
  return (
    <div className={styles.homeModeGrid} aria-label="Choose a Trolley mode">
      {sets.map((set) => {
        const progress = progressByMode[set.mode] ?? null;
        const copy = homeCopy[set.mode];
        const status = progressCopy(progress);
        const cardClassName = `${styles.homeModeCard} ${set.mode === "high_stakes" ? styles.homeHighMode : styles.homeSocialMode}`;
        const cardContents = (
          <>
            <Image
              alt=""
              aria-hidden="true"
              className={styles.homeModeImage}
              fill
              sizes="(max-width: 720px) calc(100vw - 2rem), 584px"
              src={copy.image}
            />
            <div className={styles.homeModeCopy}>
              <h3>{set.title}</h3>
              <p className={styles.homeModeDescription}>{copy.description}</p>
              <p className={styles.homeModeNote}>{copy.note}</p>
            </div>
            <div className={styles.homeModeFooter}>
              {status && <small>{status}</small>}
              <strong>{actionCopy(progress)} <span aria-hidden="true">→</span></strong>
            </div>
          </>
        );
        return progress ? (
          <Link className={cardClassName} href={`/play/${set.slug}`} key={set.slug}>
            {cardContents}
            <ModeCardLinkStatus />
          </Link>
        ) : (
          <form action={startGuestPlayAction} className={styles.homeModeForm} key={set.slug}>
            <input name="setSlug" type="hidden" value={set.slug} />
            <ModeCardSubmitButton accessibleLabel={`Start ${set.title}`} className={cardClassName}>
              {cardContents}
            </ModeCardSubmitButton>
          </form>
        );
      })}
    </div>
  );
}
