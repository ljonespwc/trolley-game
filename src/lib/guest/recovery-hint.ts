export type GuestCredentialHint = "active_guest" | "returning_account" | "inactive";

export function classifyGuestCredentialHint(
  guest: Readonly<{ claimedByUserId: string | null; expiresAt: string }>,
  hasAccountProfile: boolean,
  now = Date.now(),
): GuestCredentialHint {
  if (guest.claimedByUserId || hasAccountProfile) return "returning_account";
  return Date.parse(guest.expiresAt) > now ? "active_guest" : "inactive";
}
