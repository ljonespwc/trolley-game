export type PlayerResultsDemoCommand = "seed" | "status" | "deactivate" | "cleanup";

export const TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF = "gqueivbfsnkcayaprdfm";
export const TROLLEY_PRODUCTION_SEED_CONFIRMATION = "seed-25-synthetic-players-per-mode-in-production";
export const TROLLEY_PRODUCTION_DEACTIVATE_CONFIRMATION = "deactivate-production-synthetic-player-comparisons";

type TargetAuthorizationInput = {
  command: PlayerResultsDemoCommand;
  confirmation: string | undefined;
  declaredProjectRef: string | undefined;
  supabaseUrl: string;
};

export type PlayerResultsDemoTarget =
  | { kind: "local"; hostname: string }
  | { kind: "production"; hostname: string; projectRef: typeof TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF };

export function authorizePlayerResultsDemoTarget({
  command,
  confirmation,
  declaredProjectRef,
  supabaseUrl,
}: TargetAuthorizationInput): PlayerResultsDemoTarget {
  const hostname = new URL(supabaseUrl).hostname;
  if (["127.0.0.1", "localhost", "::1"].includes(hostname)) return { kind: "local", hostname };

  const productionHostname = `${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`;
  if (hostname !== productionHostname || declaredProjectRef !== TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF) {
    throw new Error(`Refusing to manage synthetic player results on unapproved Supabase host: ${hostname}`);
  }

  if (command === "seed" && confirmation !== TROLLEY_PRODUCTION_SEED_CONFIRMATION) {
    throw new Error("Production seed confirmation is missing or incorrect.");
  }
  if (["deactivate", "cleanup"].includes(command)
    && confirmation !== TROLLEY_PRODUCTION_DEACTIVATE_CONFIRMATION) {
    throw new Error("Production deactivation confirmation is missing or incorrect.");
  }

  return {
    kind: "production",
    hostname,
    projectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
  };
}
