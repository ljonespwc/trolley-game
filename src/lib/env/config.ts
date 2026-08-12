import { z } from "zod";

const publicEnvironmentSchema = z.object({
  APP_BASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

const serverEnvironmentSchema = publicEnvironmentSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  APP_SESSION_SECRET: z.string().min(32),
  INVITE_TOKEN_PEPPER: z.string().min(32),
  RECIPIENT_EMAIL_SECRET: z.string().min(32),
  RATE_LIMIT_PEPPER: z.string().min(32),
  EMAIL_PROVIDER: z.enum(["local", "disabled"]).default("local"),
  EMAIL_FROM: z.string().min(1),
  SUPPORT_EMAIL: z.string().email(),
  LOCAL_SMTP_HOST: z.string().min(1).default("127.0.0.1"),
  LOCAL_SMTP_PORT: z.coerce.number().int().positive().default(54325),
}).superRefine((environment, context) => {
  const secrets = [
    ["SUPABASE_SERVICE_ROLE_KEY", environment.SUPABASE_SERVICE_ROLE_KEY],
    ["APP_SESSION_SECRET", environment.APP_SESSION_SECRET],
    ["INVITE_TOKEN_PEPPER", environment.INVITE_TOKEN_PEPPER],
    ["RECIPIENT_EMAIL_SECRET", environment.RECIPIENT_EMAIL_SECRET],
    ["RATE_LIMIT_PEPPER", environment.RATE_LIMIT_PEPPER],
  ] as const;

  for (let index = 0; index < secrets.length; index += 1) {
    for (let comparison = index + 1; comparison < secrets.length; comparison += 1) {
      if (secrets[index][1] === secrets[comparison][1]) {
        context.addIssue({
          code: "custom",
          path: [secrets[comparison][0]],
          message: `${secrets[comparison][0]} must not reuse ${secrets[index][0]}.`,
        });
      }
    }
  }
});

export type PublicEnvironment = z.infer<typeof publicEnvironmentSchema>;
export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

export function parsePublicEnvironment(
  environment: Record<string, string | undefined>,
): PublicEnvironment {
  return publicEnvironmentSchema.parse(environment);
}

export function parseServerEnvironment(
  environment: Record<string, string | undefined>,
): ServerEnvironment {
  return serverEnvironmentSchema.parse(environment);
}

export function getPublicEnvironment(): PublicEnvironment {
  return parsePublicEnvironment(process.env);
}

export function getServerEnvironment(): ServerEnvironment {
  return parseServerEnvironment(process.env);
}
