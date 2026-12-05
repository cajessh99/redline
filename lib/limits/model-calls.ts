// Limiting model calls (SECURITY_REVIEW.md F1). Pure and environment-free, so the routes and the
// tests share it; lib/server/rate-limit.ts wires it to Supabase and the server secret.
import { createHmac } from "node:crypto";

/** Calls one bucket may make in an hour. Kept in step with take_model_call in migration 0008. */
export const MODEL_CALLS_PER_HOUR = 30;

/**
 * Seconds until the hourly window resets. Windows start on the hour (date_trunc('hour') in
 * migration 0008), so the limit lifts at the next top of the hour, never later than an hour.
 */
export function secondsUntilReset(now: Date): number {
  const next = new Date(now);
  next.setUTCMinutes(60, 0, 0);
  return Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 1000));
}

/** The message shown when the limit is reached, with the minutes left until it lifts. */
export function limitReachedMessage(secondsLeft: number): string {
  const minutes = Math.max(1, Math.ceil(secondsLeft / 60));
  if (minutes >= 60) return "More Redline evaluations available in an hour.";
  return `More Redline evaluations available in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

/**
 * The caller's IP address from the request headers, or null when there is none. On Vercel,
 * x-real-ip and the first x-forwarded-for entry are set by the platform, not the client.
 */
export function clientIp(headers: Headers): string | null {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const first = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return first || null;
}

/**
 * The opaque bucket key for a signed-in reader (by id) or a visitor (by IP). Keyed with a server
 * secret, so nobody holding only the public anon key can compute someone else's bucket.
 */
export function bucketFor(secret: string, caller: { readerId: string } | { ip: string | null }): string {
  const subject = "readerId" in caller ? `reader:${caller.readerId}` : `ip:${caller.ip ?? "unknown"}`;
  return createHmac("sha256", secret).update(subject).digest("hex");
}
