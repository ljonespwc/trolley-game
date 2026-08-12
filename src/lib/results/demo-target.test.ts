import { describe, expect, it } from "vitest";

import {
  authorizePlayerResultsDemoTarget,
  TROLLEY_PRODUCTION_SEED_CONFIRMATION,
  TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
  TROLLEY_STAGING_SEED_CONFIRMATION,
  TROLLEY_STAGING_SUPABASE_PROJECT_REF,
} from "./demo-target";

const productionUrl = `https://${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co`;
const stagingUrl = `https://${TROLLEY_STAGING_SUPABASE_PROJECT_REF}.supabase.co`;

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

  it("refuses to deactivate the permanent production baseline", () => {
    expect(() => authorizePlayerResultsDemoTarget({
      command: "deactivate",
      confirmation: TROLLEY_PRODUCTION_SEED_CONFIRMATION,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: productionUrl,
    })).toThrow("Hosted synthetic player baselines are permanent and cannot be deactivated.");
  });

  it("requires separate staging confirmations and the exact staging ref", () => {
    expect(() => authorizePlayerResultsDemoTarget({
      command: "seed",
      confirmation: undefined,
      declaredProjectRef: TROLLEY_STAGING_SUPABASE_PROJECT_REF,
      supabaseUrl: stagingUrl,
    })).toThrow("Staging seed confirmation is missing or incorrect.");

    expect(authorizePlayerResultsDemoTarget({
      command: "seed",
      confirmation: TROLLEY_STAGING_SEED_CONFIRMATION,
      declaredProjectRef: TROLLEY_STAGING_SUPABASE_PROJECT_REF,
      supabaseUrl: stagingUrl,
    })).toEqual({
      kind: "staging",
      hostname: `${TROLLEY_STAGING_SUPABASE_PROJECT_REF}.supabase.co`,
      projectRef: TROLLEY_STAGING_SUPABASE_PROJECT_REF,
    });

    expect(() => authorizePlayerResultsDemoTarget({
      command: "deactivate",
      confirmation: TROLLEY_STAGING_SEED_CONFIRMATION,
      declaredProjectRef: TROLLEY_STAGING_SUPABASE_PROJECT_REF,
      supabaseUrl: stagingUrl,
    })).toThrow("Hosted synthetic player baselines are permanent and cannot be deactivated.");
  });

  it("rejects undeclared staging and lookalike hosts", () => {
    expect(() => authorizePlayerResultsDemoTarget({
      command: "status",
      confirmation: undefined,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: stagingUrl,
    })).toThrow("Refusing to manage synthetic player results on unapproved Supabase host");

    expect(() => authorizePlayerResultsDemoTarget({
      command: "status",
      confirmation: undefined,
      declaredProjectRef: TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF,
      supabaseUrl: `https://${TROLLEY_PRODUCTION_SUPABASE_PROJECT_REF}.supabase.co.evil.example`,
    })).toThrow("Refusing to manage synthetic player results on unapproved Supabase host");
  });
});
