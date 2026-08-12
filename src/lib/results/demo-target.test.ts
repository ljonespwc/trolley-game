import { describe, expect, it } from "vitest";

import {
  authorizePlayerResultsDemoTarget,
  TROLLEY_PRODUCTION_DEACTIVATE_CONFIRMATION,
  TROLLEY_PRODUCTION_SEED_CONFIRMATION,
  TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
} from "./demo-target";

const productionUrl = `https://${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`;

describe("player-results demo target authorization", () => {
  it("allows local targets without a hosted confirmation", () => {
    expect(authorizePlayerResultsDemoTarget({
      command: "seed",
      confirmation: undefined,
      declaredProjectRef: undefined,
      supabaseUrl: "http://127.0.0.1:54321",
    })).toEqual({ kind: "local", hostname: "127.0.0.1" });
  });

  it("requires the exact production ref and seed confirmation", () => {
    expect(() => authorizePlayerResultsDemoTarget({
      command: "seed",
      confirmation: undefined,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: productionUrl,
    })).toThrow("Production seed confirmation is missing or incorrect.");

    expect(authorizePlayerResultsDemoTarget({
      command: "seed",
      confirmation: TROLLEY_PRODUCTION_SEED_CONFIRMATION,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: productionUrl,
    })).toEqual({
      kind: "production",
      hostname: `${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`,
      projectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
    });
  });

  it("uses a separate confirmation for production deactivation", () => {
    expect(() => authorizePlayerResultsDemoTarget({
      command: "deactivate",
      confirmation: TROLLEY_PRODUCTION_SEED_CONFIRMATION,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: productionUrl,
    })).toThrow("Production deactivation confirmation is missing or incorrect.");

    expect(authorizePlayerResultsDemoTarget({
      command: "deactivate",
      confirmation: TROLLEY_PRODUCTION_DEACTIVATE_CONFIRMATION,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: productionUrl,
    }).kind).toBe("production");
  });

  it("rejects staging and lookalike hosts", () => {
    for (const supabaseUrl of [
      "https://umomcaglphficvjxzhyz.supabase.co",
      `https://${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co.evil.example`,
    ]) {
      expect(() => authorizePlayerResultsDemoTarget({
        command: "status",
        confirmation: undefined,
        declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
        supabaseUrl,
      })).toThrow("Refusing to manage synthetic player results on unapproved Supabase host");
    }
  });
});
