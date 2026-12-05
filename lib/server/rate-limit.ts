import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { bucketFor, clientIp, limitReachedMessage, secondsUntilReset } from "../limits/model-calls.ts";

/**
 * The secret that keys rate-limit buckets: RATE_LIMIT_SECRET, or the OpenRouter key when that is
 * not set. Both are server-only.
 */
function limitSecret(): string | null {
  return process.env.RATE_LIMIT_SECRET?.trim() || process.env.OPENROUTER_API_KEY?.trim() || null;
}

/**
 * Takes one model call for this caller. Returns a 429 response when the hourly limit is used up,
 * or null to go ahead. With Supabase or the secret not configured there is nowhere to count, so
 * the call goes ahead (the OpenRouter spend cap is the backstop). A database error also lets the
 * call through and is logged, so a counting fault never takes the product down.
 */
export async function takeModelCall(
  request: Request,
  supabase: SupabaseClient | null,
  readerId: string | null,
  log: (message: string) => void,
): Promise<Response | null> {
  const secret = limitSecret();
  if (!supabase || !secret) return null;

  const bucket = bucketFor(secret, readerId ? { readerId } : { ip: clientIp(request.headers) });
  const { data, error } = await supabase.rpc("take_model_call", { p_bucket: bucket });
  if (error) {
    log(`rate limit check failed: ${error.message}`);
    return null;
  }
  if (data === false) {
    const secondsLeft = secondsUntilReset(new Date());
    return Response.json(
      { ok: false, error: { code: "rate_limited", message: limitReachedMessage(secondsLeft) } },
      { status: 429, headers: { "Retry-After": String(secondsLeft) } },
    );
  }
  return null;
}
