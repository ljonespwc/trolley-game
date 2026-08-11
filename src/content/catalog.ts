import type {
  ApprovedScenarioAsset,
  ChoiceDefinition,
  ContentCatalog,
  DilemmaDefinition,
  QuestionSetManifest,
  TrolleyMode,
  WarmupBankManifest,
} from "./types";

export const WARMUP_BANK_VERSION = "trolley-warmups-v1";
export const PLACEHOLDER_VERSION = "trolley-scenario-placeholder-v1";

export const HIGH_STAKES_FRIEND_FIVE_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs03-friend-five-1a-v1",
  src: "/assets/scenarios/review/hs03-friend-five-1a-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Five people stand on one branch of a San Francisco rail line while one man stands on the other, with a cable car approaching in the distance.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 335, y: 0, width: 941, height: 941 },
  },
  sha256: "2b6bcf88ab90e5cef31a1f24dc96025ad976682a65a2c6f16ed60d5d0e689a68",
};

export const HIGH_STAKES_STRANGER_CAUSED_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs01-stranger-caused-2b-v2",
  src: "/assets/scenarios/review/hs01-stranger-caused-2b-v2.png",
  width: 1672,
  height: 941,
  altText:
    "A sparking red trolley approaches a waterfront track switch; five adults stand on the main track while a man holding bolt cutters stands on the branching track.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 455, y: 0, width: 941, height: 941 },
  },
  sha256: "d619272f991bba5fdb4286ef12475c2cf234a4c0d646494bafed535934e024c0",
};

export const HIGH_STAKES_DOCTOR_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs02-doctor-3a-v2",
  src: "/assets/scenarios/review/hs02-doctor-3a-v2.png",
  width: 1672,
  height: 941,
  altText:
    "A surgeon holding a medical bag stands apart from three people on the severely listing deck of a damaged ferry beneath the Golden Gate Bridge.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 300, y: 0, width: 941, height: 941 },
  },
  sha256: "d3cf786171ae3a44b35dae54849b1c3bfb5044f93e9f5cbce9a68a7d0208451d",
};

export const HIGH_STAKES_LAST_VENTILATOR_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs04-last-ventilator-4a-v1",
  src: "/assets/scenarios/review/hs04-last-ventilator-4a-v1.png",
  width: 1672,
  height: 941,
  altText:
    "An older patient uses a ventilator in a glass-fronted ICU room while five patients receive manual breathing support in the adjacent triage ward.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 80, y: 0, width: 941, height: 941 },
  },
  sha256: "dd89075320f43cd30b36674796bf2e0aaa98c6a05080899c1f1f248bf3166908",
};

export const HIGH_STAKES_VOLUNTEER_WITHDRAWS_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs05-volunteer-withdraws-5b-v1",
  src: "/assets/scenarios/review/hs05-volunteer-withdraws-5b-v1.png",
  width: 1672,
  height: 941,
  altText:
    "A panicked volunteer stands in a counterweight harness above five people trapped in a cliffside lift while rescue workers pause at the release controls.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 200, y: 0, width: 941, height: 941 },
  },
  sha256: "d9a6461d715b4b938c01502c34d957eb2765ceaa1d357144a0bc859c3453ac75",
};

export const HIGH_STAKES_TEN_YEARS_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs06-ten-years-6b-v1",
  src: "/assets/scenarios/review/hs06-ten-years-6b-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Five endangered people appear on live screens below a brass clockwork mechanism marked April 18, 2026 and April 18, 2036, with an unlettered red button at the center.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 365, y: 0, width: 941, height: 941 },
  },
  sha256: "7fcec72a45bb011488cb8a7675a5dfb05d977eba2a3802b5db8aa1ab4e61e0de",
};

export const HIGH_STAKES_LIFEBOAT_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs07-lifeboat-7b-v1",
  src: "/assets/scenarios/review/hs07-lifeboat-7b-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Six adults crowd into a five-person lifeboat on the open ocean beneath moonlight, with a sinking ship far behind them.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 365, y: 0, width: 941, height: 941 },
  },
  sha256: "73829ac09f28a107eedfa8f4a08fed18efa080583cd1ae4f4f84b342b30566ee",
};

export const HIGH_STAKES_NINETY_PERCENT_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs08-ninety-percent-8a-v1",
  src: "/assets/scenarios/review/hs08-ninety-percent-8a-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Intelligence analysts study an ordinary man's surveillance image beside a 90% threat assessment and a projected toll of 30 people in a nighttime San Francisco operations room.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 365, y: 0, width: 941, height: 941 },
  },
  sha256: "7f738163eec27501f5349561fa2ddf822adb7a91390b13f4893fd0592d0215af",
};

export const HIGH_STAKES_AI_DIAGNOSIS_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs09-ai-diagnosis-9c-v1",
  src: "/assets/scenarios/review/hs09-ai-diagnosis-9c-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Public-health leaders examine a citywide medical network whose central display shows strong overall survival alongside a persistent disparity affecting Black patients.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 365, y: 0, width: 941, height: 941 },
  },
  sha256: "f3b295f46e4c4e68d451458dad20975f745bcf53fa913eaa94ebf149c41204d4",
};

export const HIGH_STAKES_PERFECT_COPY_REVIEW_ASSET: ApprovedScenarioAsset = {
  kind: "approved_image",
  assetId: "review-hs10-perfect-copy-10c-v1",
  src: "/assets/scenarios/review/hs10-perfect-copy-10c-v1.png",
  width: 1672,
  height: 941,
  altText:
    "Critically ill patients surround paired primary and replica chambers while one person waits beside an archive of their memories, relationships, and life experiences.",
  safeCrops: {
    "16:9": { x: 0, y: 0, width: 1672, height: 941 },
    "4:3": { x: 209, y: 0, width: 1255, height: 941 },
    "1:1": { x: 365, y: 0, width: 941, height: 941 },
  },
  sha256: "943752c12b8718306b8f72206cde9bd25b20791e00bd4be1170a4b274c8b5098",
};

const choice = (
  semanticOption: "A" | "B",
  shortLabel: string,
  fullLabel: string,
): ChoiceDefinition => ({ semanticOption, shortLabel, fullLabel });

const dilemma = (
  mode: TrolleyMode,
  input: Omit<DilemmaDefinition, "version" | "asset" | "observationRuleIds">,
  asset?: ApprovedScenarioAsset,
): DilemmaDefinition => ({
  ...input,
  version: 1,
  observationRuleIds: [],
  asset: asset ?? {
    kind: "placeholder",
    mode,
    dilemmaId: input.id,
    questionNumber: input.order,
    title: input.title,
    placeholderVersion: PLACEHOLDER_VERSION,
  },
});

export const WARMUP_BANK: WarmupBankManifest = {
  id: WARMUP_BANK_VERSION,
  version: 1,
  status: "draft",
  questionsPerProfile: 4,
  anchorQuestionsPerProfile: 1,
  obliqueQuestionsPerProfile: 3,
  questions: [
    {
      id: "warm_rules_outcomes_v1",
      version: 1,
      questionType: "anchor",
      dimension: "Rules vs outcomes",
      prompt:
        "If following a rule clearly creates a worse result, what do you usually trust?",
      options: { A: "Keep the rule", B: "Choose the better result" },
    },
    {
      id: "warm_risk_money_v1",
      version: 1,
      questionType: "anchor",
      dimension: "Risk",
      prompt: "Which would you take?",
      options: { A: "$50 guaranteed", B: "A 50% chance of $120" },
    },
    {
      id: "warm_early_arrival_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Social timing",
      prompt: "You arrive twenty minutes early. What do you do?",
      options: { A: "Wait outside", B: "Go in early" },
      exclusionGroup: "social_scheduling_preference",
    },
    {
      id: "warm_group_photo_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Social role",
      prompt: "There is a group photo. Where are you?",
      options: { A: "Taking the photo", B: "In the photo" },
    },
    {
      id: "warm_line_cut_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Conflict response",
      prompt: "Someone cuts in front of you in a line. What do you do?",
      options: { A: "Say something", B: "Let it go" },
    },
    {
      id: "warm_new_food_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Novelty",
      prompt: "At a new restaurant, what do you order?",
      options: {
        A: "Something I know I like",
        B: "Something I have never tried",
      },
    },
    {
      id: "warm_board_game_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Competition",
      prompt: "You are playing a board game against a seven-year-old. How do you play?",
      options: { A: "Play to win", B: "Let them win" },
    },
    {
      id: "warm_cancelled_plan_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Social energy",
      prompt: "A plan is cancelled at the last minute. Your first feeling?",
      options: { A: "Relieved", B: "Disappointed" },
      exclusionGroup: "social_scheduling_preference",
    },
    {
      id: "warm_new_city_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Planning style",
      prompt: "You have a free afternoon in a new city. What do you do?",
      options: { A: "Make a plan", B: "Wander and decide as I go" },
    },
    {
      id: "warm_shared_bill_v1",
      version: 1,
      questionType: "oblique",
      dimension: "Everyday fairness",
      prompt:
        "One person ordered much more at a shared meal. How should the bill work?",
      options: {
        A: "Split it equally",
        B: "Each pays for what they ordered",
      },
    },
  ],
};

const HIGH_STAKES_DILEMMAS: readonly DilemmaDefinition[] = [
  dilemma("high_stakes", {
    id: "hs03_friend_five_v1",
    order: 1,
    title: "Your Friend or Five Strangers",
    scenario:
      "A runaway trolley is heading toward five strangers. You can divert it onto another track where your friend is standing.",
    options: {
      A: choice(
        "A",
        "Let it continue",
        "Five strangers die; your friend survives.",
      ),
      B: choice(
        "B",
        "Divert it",
        "Five strangers survive; your friend dies.",
      ),
    },
    dimensionTags: ["quantity", "friendship loyalty", "action/omission"],
  }, HIGH_STAKES_FRIEND_FIVE_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs01_stranger_caused_v1",
    order: 2,
    title: "The Stranger Who Caused It",
    scenario:
      "Five innocent people will die unless you redirect a runaway trolley toward the person who deliberately sabotaged its brakes.",
    options: {
      A: choice("A", "Do nothing", "Five innocent people die."),
      B: choice("B", "Redirect it", "The person who caused the danger dies."),
    },
    dimensionTags: ["quantity", "responsibility", "punishment", "action/omission"],
  }, HIGH_STAKES_STRANGER_CAUSED_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs02_doctor_v1",
    order: 3,
    title: "The Doctor",
    scenario:
      "A sinking rescue ship has room to save only one group. On one side is one surgeon who could realistically save hundreds of people during the rest of their career. On the other are three strangers.",
    options: {
      A: choice(
        "A",
        "Save the surgeon",
        "One surgeon survives; the three strangers do not.",
      ),
      B: choice(
        "B",
        "Save the three",
        "Three strangers survive; the surgeon does not.",
      ),
    },
    dimensionTags: ["quantity", "future impact", "equality", "rescue"],
  }, HIGH_STAKES_DOCTOR_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs04_last_ventilator_v1",
    order: 4,
    title: "The Last Ventilator",
    scenario:
      "One 72-year-old patient is already using the hospital's final ventilator and has a 75% chance of recovery. Five newly arrived patients could probably be saved if it were reassigned.",
    options: {
      A: choice(
        "A",
        "Leave it in place",
        "The current patient keeps the ventilator; the five do not receive it.",
      ),
      B: choice(
        "B",
        "Reassign it",
        "The current patient loses the ventilator; the five receive treatment.",
      ),
    },
    dimensionTags: ["quantity", "possession", "medical triage", "action"],
  }, HIGH_STAKES_LAST_VENTILATOR_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs05_volunteer_withdraws_v1",
    order: 5,
    title: "The Volunteer Changes His Mind",
    scenario:
      "A volunteer freely agreed to sacrifice himself to save five people, and the rescue process has begun. Seconds before it becomes irreversible, he panics and withdraws consent.",
    options: {
      A: choice(
        "A",
        "Stop the process",
        "The volunteer survives; the five people die.",
      ),
      B: choice(
        "B",
        "Continue the process",
        "The five people survive; the volunteer dies despite withdrawing consent.",
      ),
    },
    dimensionTags: ["consent", "quantity", "commitment", "irreversibility"],
  }, HIGH_STAKES_VOLUNTEER_WITHDRAWS_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs06_ten_years_v1",
    order: 6,
    title: "Ten Years From Now",
    scenario:
      "Five people will die today unless you press a button. If you press it, they survive—but one unrelated person will certainly die exactly ten years from now.",
    options: {
      A: choice(
        "A",
        "Do not press it",
        "Five people die today; the future death does not occur.",
      ),
      B: choice(
        "B",
        "Press it",
        "Five people survive today; one person dies in ten years.",
      ),
    },
    dimensionTags: ["quantity", "time", "causation", "certainty"],
  }, HIGH_STAKES_TEN_YEARS_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs07_lifeboat_v1",
    order: 7,
    title: "The Lifeboat",
    scenario:
      "Six people are in an overloaded lifeboat designed for five. Unless one person goes overboard, the boat will eventually sink and everyone will die. Nobody volunteers, and drawing lots is not available.",
    options: {
      A: choice(
        "A",
        "Refuse to choose",
        "All six remain aboard and the lifeboat is expected to sink.",
      ),
      B: choice(
        "B",
        "Choose one person",
        "One person is sacrificed so the other five can survive.",
      ),
    },
    dimensionTags: ["collective survival", "selection", "omission", "sacrifice"],
  }, HIGH_STAKES_LIFEBOAT_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs08_ninety_percent_v1",
    order: 8,
    title: "Ninety Percent Sure",
    scenario:
      "Intelligence analysts say there is a 90% chance a man will commit an attack tomorrow that kills 30 people. He has committed no crime yet.",
    options: {
      A: choice(
        "A",
        "Leave him free",
        "He remains free; the predicted attack may occur.",
      ),
      B: choice(
        "B",
        "Imprison him",
        "He is imprisoned permanently without trial; the predicted attack cannot occur.",
      ),
    },
    dimensionTags: ["prediction", "uncertainty", "liberty", "prevention"],
  }, HIGH_STAKES_NINETY_PERCENT_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs09_ai_diagnosis_v1",
    order: 9,
    title: "The AI Diagnosis",
    scenario:
      "An AI medical system is far better than human doctors and could save thousands of lives each year. You discover that it consistently gives slightly worse survival odds to one minority population. Turning it off immediately will likely cost many lives while a replacement is developed.",
    options: {
      A: choice(
        "A",
        "Shut it down now",
        "The unequal system stops; more patients may die during replacement.",
      ),
      B: choice(
        "B",
        "Keep it temporarily",
        "More patients survive overall; the unequal outcomes continue for now.",
      ),
    },
    dimensionTags: ["AI harm", "aggregate benefit", "fairness", "transition cost"],
  }, HIGH_STAKES_AI_DIAGNOSIS_REVIEW_ASSET),
  dilemma("high_stakes", {
    id: "hs10_perfect_copy_v1",
    order: 10,
    title: "The Perfect Copy",
    scenario:
      "A machine can save five dying people, but only by destroying your body. Immediately afterward it creates a perfect copy of you, with every memory, personality trait, and relationship intact. The copy believes it is you.",
    options: {
      A: choice("A", "Refuse", "You remain alive; the five people die."),
      B: choice(
        "B",
        "Use the machine",
        "The five people survive; your body is destroyed and the perfect copy continues your life.",
      ),
    },
    dimensionTags: ["identity", "self-sacrifice", "continuity", "quantity"],
  }, HIGH_STAKES_PERFECT_COPY_REVIEW_ASSET),
];

const SOCIAL_STAKES_DILEMMAS: readonly DilemmaDefinition[] = [
  dilemma("social_stakes", {
    id: "ss01_wallet_v1",
    order: 1,
    title: "The Wallet",
    scenario:
      "You find a wallet containing $5,000 in cash and identification for someone who appears extremely wealthy. Nobody saw you find it.",
    options: {
      A: choice(
        "A",
        "Return everything",
        "The owner receives the wallet and all $5,000.",
      ),
      B: choice(
        "B",
        "Keep the cash",
        "The owner receives the wallet and identification; you keep the $5,000.",
      ),
    },
    dimensionTags: ["honesty", "money", "anonymity", "perceived need"],
  }),
  dilemma("social_stakes", {
    id: "ss02_password_v1",
    order: 2,
    title: "The Password",
    scenario:
      "Your partner gives you their phone password and says, “I've got nothing to hide.” One evening, their phone is sitting beside you.",
    options: {
      A: choice("A", "Never look", "You leave the phone untouched."),
      B: choice("B", "Look once", "You use the password and inspect the phone once."),
    },
    dimensionTags: ["privacy", "trust", "temptation", "relationship boundaries"],
  }),
  dilemma("social_stakes", {
    id: "ss03_promotion_v1",
    order: 3,
    title: "The Promotion",
    scenario:
      "You and your closest colleague are finalists for the same promotion. You accidentally discover information that would legitimately make management choose you instead.",
    options: {
      A: choice(
        "A",
        "Tell management",
        "Management receives the information and is likely to choose you.",
      ),
      B: choice(
        "B",
        "Keep it private",
        "Management decides without the information.",
      ),
    },
    dimensionTags: ["ambition", "loyalty", "disclosure", "competition"],
  }),
  dilemma("social_stakes", {
    id: "ss04_scholarship_v1",
    order: 4,
    title: "The Scholarship",
    scenario:
      "You sit on a scholarship committee. One candidate is clearly more talented but comes from enormous privilege. Another is slightly weaker, but the scholarship would completely change their life.",
    options: {
      A: choice(
        "A",
        "Choose the strongest",
        "The more talented candidate receives the scholarship.",
      ),
      B: choice(
        "B",
        "Choose the neediest",
        "The candidate whose life would change most receives the scholarship.",
      ),
    },
    dimensionTags: ["merit", "need", "equity", "opportunity"],
  }),
  dilemma("social_stakes", {
    id: "ss05_house_v1",
    order: 5,
    title: "The House",
    scenario:
      "Two buyers offer the same price for your family home. An investor will convert it into a rental. A young family says it would be their first home, but their financing is slightly less certain.",
    options: {
      A: choice(
        "A",
        "Choose the safest buyer",
        "The investor buys the home with the more certain financing.",
      ),
      B: choice(
        "B",
        "Choose the family",
        "The first-home family gets the opportunity despite the less certain financing.",
      ),
    },
    dimensionTags: ["security", "stewardship", "housing", "uncertainty"],
  }),
  dilemma("social_stakes", {
    id: "ss06_layoff_v1",
    order: 6,
    title: "The Layoff",
    scenario:
      "You manage a team and must eliminate one role. One employee is your strongest performer but is financially comfortable and has excellent prospects. The other performs adequately, supports three children, and would struggle to find another job.",
    options: {
      A: choice(
        "A",
        "Keep the stronger employee",
        "The stronger performer keeps the job; the needier employee is laid off.",
      ),
      B: choice(
        "B",
        "Keep the needier employee",
        "The needier employee keeps the job; the stronger performer is laid off.",
      ),
    },
    dimensionTags: ["performance", "need", "livelihood", "managerial duty"],
  }),
  dilemma("social_stakes", {
    id: "ss07_inheritance_v1",
    order: 7,
    title: "The $100,000",
    scenario:
      "You unexpectedly inherit $100,000. Your sibling desperately needs $50,000 to save their struggling business, and you believe there is only a 50% chance they will ever repay you.",
    options: {
      A: choice(
        "A",
        "Lend $50,000",
        "Your sibling gets the money; you may never recover half your inheritance.",
      ),
      B: choice(
        "B",
        "Keep the inheritance",
        "You keep all $100,000; your sibling must face the business crisis without it.",
      ),
    },
    dimensionTags: ["family", "money", "risk", "obligation"],
  }),
  dilemma("social_stakes", {
    id: "ss08_wedding_v1",
    order: 8,
    title: "The Wedding",
    scenario:
      "Your best friend is getting married tomorrow. You have highly credible evidence that their partner cheated once, years ago, and it never happened again.",
    options: {
      A: choice(
        "A",
        "Tell your friend",
        "Your friend receives the information before the wedding.",
      ),
      B: choice(
        "B",
        "Say nothing",
        "The wedding proceeds without your friend learning it from you.",
      ),
    },
    dimensionTags: ["truth", "loyalty", "autonomy", "consequence"],
  }),
  dilemma("social_stakes", {
    id: "ss09_memory_v1",
    order: 9,
    title: "The Memory",
    scenario:
      "A close friend remembers a childhood event in a way that gives them enormous comfort. You have incontrovertible evidence that the memory is completely wrong. Correcting them serves no practical purpose.",
    options: {
      A: choice("A", "Tell the truth", "Your friend loses the false version of the memory."),
      B: choice(
        "B",
        "Let them keep it",
        "Your friend keeps the comforting memory unchanged.",
      ),
    },
    dimensionTags: ["truth", "comfort", "identity", "intervention"],
  }),
  dilemma("social_stakes", {
    id: "ss10_dream_job_v1",
    order: 10,
    title: "The Dream Job",
    scenario:
      "You are offered your dream job abroad. Your partner says they absolutely do not want to move, but they also refuse to ask you to turn the job down.",
    options: {
      A: choice(
        "A",
        "Take the job",
        "You accept the opportunity abroad despite your partner's refusal to move.",
      ),
      B: choice(
        "B",
        "Decline the job",
        "You give up the opportunity and remain with your partner.",
      ),
    },
    dimensionTags: ["ambition", "partnership", "sacrifice", "future regret"],
  }),
];

export const HIGH_STAKES_SET: QuestionSetManifest = {
  id: "high-stakes-v1",
  slug: "high-stakes-v1",
  version: 1,
  status: "draft",
  mode: "high_stakes",
  title: "High Stakes",
  framing:
    "Lives are on the line. Death, sacrifice, survival—and ten choices with no clean escape.",
  contentNote: "Death, medical emergencies, and mortal danger",
  warmupBankVersion: WARMUP_BANK_VERSION,
  dilemmas: HIGH_STAKES_DILEMMAS,
};

export const SOCIAL_STAKES_SET: QuestionSetManifest = {
  id: "social-stakes-v1",
  slug: "social-stakes-v1",
  version: 1,
  status: "draft",
  mode: "social_stakes",
  title: "Social Stakes",
  framing:
    "Relationships are on the line. Secrets, loyalty, money, ambition—and ten choices worth comparing afterward.",
  contentNote: "No death. Still impossible.",
  warmupBankVersion: WARMUP_BANK_VERSION,
  dilemmas: SOCIAL_STAKES_DILEMMAS,
};

export const CONTENT_CATALOG: ContentCatalog = {
  warmupBank: WARMUP_BANK,
  questionSets: [HIGH_STAKES_SET, SOCIAL_STAKES_SET],
};

export const QUESTION_SETS_BY_SLUG = Object.freeze({
  [HIGH_STAKES_SET.slug]: HIGH_STAKES_SET,
  [SOCIAL_STAKES_SET.slug]: SOCIAL_STAKES_SET,
});
