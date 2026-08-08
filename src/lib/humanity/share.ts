export type PublicHumanityOutcome = "AI was right" | "Humanity surprised the AI" | "Still gathering answers";

export type HumanityShareCard = Readonly<{
  brand: "Trolley";
  modeTitle: string;
  headline: "Can AI predict our choices?";
  dilemmaTitle?: string;
  outcome?: PublicHumanityOutcome;
  runningScore?: string;
  callToAction: "Make your choices";
}>;

export function buildHumanityShareCard(
  modeTitle: string,
  input?: Readonly<{ dilemmaTitle: string; outcome: PublicHumanityOutcome; aiWins: number; humanityWins: number }>,
): HumanityShareCard {
  return {
    brand: "Trolley",
    modeTitle,
    headline: "Can AI predict our choices?",
    ...(input ? {
      dilemmaTitle: input.dilemmaTitle,
      outcome: input.outcome,
      runningScore: `AI ${input.aiWins} · Humanity ${input.humanityWins}`,
    } : {}),
    callToAction: "Make your choices",
  };
}
