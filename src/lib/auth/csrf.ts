export function isSameOrigin(origin: string, host: string): boolean {
  try { return new URL(origin).host === host; } catch { return false; }
}
