// The site password (owner, 2026-12-18): redline is live with paid API calls behind it, so until
// it is opened up, only people with the password from the owner's resume get past the landing page.
// The password lives in the SITE_PASSWORD environment variable, never in code. With it unset (local
// development, tests) the gate is off.
//
// The proxy enforces it on the server: every page except the landing page and the password form
// itself, and every API call, needs the access cookie. Data Policies is locked too (owner,
// 2026-12-19): it carries the owner's email for deletion requests. The landing page
// shows blurred behind the password form; the blur is only the look, the proxy is the lock.

export const ACCESS_COOKIE = "redline_access";
/** Readable by the page, only so the landing page knows not to show the password form. Grants nothing. */
export const ACCESS_SEEN_COOKIE = "redline_access_ok";
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 30;
export const ACCESS_PATH = "/api/access";

/** The password, or null when the gate is off. */
export function sitePassword(env: Record<string, string | undefined> = process.env): string | null {
  return env.SITE_PASSWORD?.trim() || null;
}

/** Paths anyone can open without the password. */
export function isOpenPath(pathname: string): boolean {
  return pathname === "/" || pathname === ACCESS_PATH;
}

/**
 * The access cookie's value: an HMAC of a fixed label keyed with the password. It proves the
 * password was entered without storing the password itself, and every cookie stops working when
 * the password changes.
 */
export async function accessToken(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode("redline-site-access-v1"));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings without stopping at the first difference. */
export function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Whether a request carrying this cookie value may pass, given the configured password. */
export async function hasAccess(cookieValue: string | undefined, password: string): Promise<boolean> {
  if (!cookieValue) return false;
  return sameString(cookieValue, await accessToken(password));
}

export type GateDecision = { kind: "pass" } | { kind: "redirect"; to: string } | { kind: "deny" };

/** What the proxy does with a request: let it through, send a page to the landing page, or refuse an API call. */
export async function gateRequest(
  pathname: string,
  cookieValue: string | undefined,
  password: string | null,
): Promise<GateDecision> {
  if (!password || isOpenPath(pathname)) return { kind: "pass" };
  if (await hasAccess(cookieValue, password)) return { kind: "pass" };
  return pathname.startsWith("/api/") ? { kind: "deny" } : { kind: "redirect", to: "/" };
}
