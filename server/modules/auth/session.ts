export const SESSION_TTL_MS = 24 * 60 * 60 * 1000

export function sessionExpiry(now: Date, ttlMs = SESSION_TTL_MS): string {
  return new Date(now.getTime() + ttlMs).toISOString()
}
