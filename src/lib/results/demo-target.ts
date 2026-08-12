export type PlayerResultsDemoCommand = "seed" | "status" | "deactivate" | "cleanup";

export const TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF = "gqueivbfsnkcayaprdfm";
export const TROLLEY_PRODUCTION_SEED_CONFIRMATION = "seed-25-synthetic-players-per-mode-in-production";
export const TROLLEY_STAGING_SUPABASE_PROJECT_REF = "umomcaglphficvjxzhyz";
export const TROLLEY_STAGING_SEED_CONFIRMATION = "seed-25-synthetic-players-per-mode-in-staging";

type TargetAuthorizationInput = {
  command: PlayerResultsDemoCommand;
  confirmation: string | undefined;
  declaredProjectRef: string | undefined;
  supabaseUrl: string;
};

export type PlayerResultsDemoTarget =
  | { kind: "local"; hostname: string }
  | { kind: "staging"; hostname: string; projectRef: typeof TROLLEY_STAGING_SUPABASE_PROJECT_REF }
  | { kind: "production"; hostname: string; projectRef: typeof TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF };

export function authorizePlayerResultsDemoTarget({
  command,
  confirmation,
  declaredProjectRef,
  supabaseUrl,
}: TargetAuthorizationInput): PlayerResultsDemoTarget {
  const hostname = new URL(supabaseUrl).hostname;
  if (["127.0.0.1", "localhost", "::1"].includes(hostname)) return { kind: "local", hostname };

  const stagingHostname = `${TROLLEY_STAGING_SUPABASE_PROJECT_REF}.supabase.co`;
  if (hostname === stagingHostname && declaredProjectRef === TROLLEY_STAGING_SUPABASE_PROJECT_REF) {
    if (["deactivate", "cleanup"].includes(command)) {
      throw new Error("Hosted synthetic player baselines are permanent and cannot be deactivated.");
    }
    if (command === "seed" && confirmation !== TROLLEY_STAGING_SEED_CONFIRMATION) {
      throw new Error("Staging seed confirmation is missing or incorrect.");
    }
    return {
      kind: "staging",
      hostname,
      projectRef: TROLLEY_STAGING_SUPABASE_PROJECT_REF,
    };
  }

  const productionHostname = `${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`;
  if (hostname !== productionHostname || declaredProjectRef !== TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF) {
    throw new Error(`Refusing to manage synthetic player results on unapproved Supabase host: ${hostname}`);
  }

  if (["deactivate", "cleanup"].includes(command)) {
    throw new Error("Hosted synthetic player baselines are permanent and cannot be deactivated.");
  }

  if (command === "seed" && confirmation !== TROLLEY_PRODUCTION_SEED_CONFIRMATION) {
    throw new Error("Production seed confirmation is missing or incorrect.");
  }

  return {
    kind: "production",
    hostname,
    projectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
  };
}
