import { z } from "zod";

export const supportReasons = [
  "gameplay",
  "account",
  "invitations",
  "results",
  "privacy_safety",
  "other",
] as const;

export type SupportReason = (typeof supportReasons)[number];

export const supportReasonLabels: Record<SupportReason, string> = {
  gameplay: "Playing the game",
  account: "Account or sign-in",
  invitations: "Invitations or Your Friends",
  results: "Results or comparisons",
  privacy_safety: "Privacy or safety",
  other: "Something else",
};

const supportRequestSchema = z.object({
  reason: z.enum(supportReasons),
  details: z.string().trim().max(2_000),
});

export type SupportRequest = z.infer<typeof supportRequestSchema>;

export function parseSupportRequest(input: unknown): SupportRequest {
  return supportRequestSchema.parse(input);
}

export function buildSupportEmail({
  request,
  reporterEmail,
  submittedAt,
}: {
  request: SupportRequest;
  reporterEmail: string | null;
  submittedAt: Date;
}) {
  const reason = supportReasonLabels[request.reason];

  return {
    subject: `Trolley support: ${reason}`,
    text: [
      "New Trolley support request",
      "",
      `Reason: ${reason}`,
      `From: ${reporterEmail ?? "Not signed in"}`,
      `Submitted: ${submittedAt.toISOString()}`,
      "",
      "Message:",
      request.details || "No additional details provided.",
    ].join("\n"),
  };
}
