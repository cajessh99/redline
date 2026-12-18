import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, gateRequest, sitePassword } from "./lib/access.ts";
import { updateSession } from "./lib/supabase/session.ts";

// First the site password (lib/access.ts): without the access cookie, a page other than the landing
// and Data Policies pages goes to the landing page, and an API call is refused. Then the session is
// refreshed and `routeRequest` (lib/routing.ts) applied: a signed-in reader at the root goes to the
// library, a visitor at an account page goes to sign-in.
export async function proxy(request: NextRequest) {
  const gate = await gateRequest(
    request.nextUrl.pathname,
    request.cookies.get(ACCESS_COOKIE)?.value,
    sitePassword(),
  );
  if (gate.kind === "deny") {
    return NextResponse.json({ ok: false, error: { code: "locked", message: "Enter the password first." } }, { status: 401 });
  }
  if (gate.kind === "redirect") return NextResponse.redirect(new URL(gate.to, request.url));
  return updateSession(request);
}

export const config = {
  matcher: [
    // Every page request, but not Next's static files, Vercel's own paths (Analytics), the
    // favicon, fonts, images, or the text recognition files (lib/intake/ocr-assets.ts).
    "/((?!_next/static|_next/image|_vercel/|favicon.ico|fonts/|tesseract/|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
