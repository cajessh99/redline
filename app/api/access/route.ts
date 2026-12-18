import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  ACCESS_SEEN_COOKIE,
  accessToken,
  sameString,
  sitePassword,
} from "../../../lib/access.ts";

/**
 * POST from the password form on the landing page (lib/access.ts). The right password sets the
 * access cookie and returns to the landing page; a wrong one waits a moment, to slow guessing, and
 * returns with ?access=wrong so the form can say so. Works without script: it is a plain form post.
 */
export async function POST(request: Request): Promise<Response> {
  const home = new URL("/", request.url);
  const password = sitePassword();
  if (!password) return Response.redirect(home, 303);

  let entered = "";
  try {
    const form = await request.formData();
    entered = String(form.get("password") ?? "");
  } catch {
    entered = "";
  }

  const expected = await accessToken(password);
  if (!sameString(await accessToken(entered), expected)) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return Response.redirect(new URL("/?access=wrong", request.url), 303);
  }

  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const headers = new Headers({ Location: home.toString() });
  headers.append(
    "Set-Cookie",
    `${ACCESS_COOKIE}=${expected}; Path=/; Max-Age=${ACCESS_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`,
  );
  headers.append(
    "Set-Cookie",
    `${ACCESS_SEEN_COOKIE}=1; Path=/; Max-Age=${ACCESS_MAX_AGE}; SameSite=Lax${secure}`,
  );
  return new Response(null, { status: 303, headers });
}
