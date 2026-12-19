// The privacy notice a reader ticks once at sign-up, and the page it links to (PRD section 9;
// QUESTIONS.md Q12).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findBannedWord } from "../../lib/copy/banned-words.ts";
import { PRIVACY_PAGE, PRIVACY_PATH, SIGN_UP_NOTICE } from "../../lib/copy/privacy.ts";
import { requiresAccount } from "../../lib/routing.ts";

const supabaseSignUp = vi.fn();

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "https://redline.example" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));
vi.mock("../../lib/server/red-line-store.ts", () => ({ seedRedLinesAfterSignIn: vi.fn() }));
vi.mock("../../lib/supabase/server.ts", () => ({
  createSupabaseServerClient: async () => ({ auth: { signUp: supabaseSignUp } }),
}));

const { signUp } = await import("../../app/auth/actions.ts");
const { default: PrivacyPage } = await import("../../app/privacy/page.tsx");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const before = { status: "form", error: null, email: "" } as const;

describe("sign-up", () => {
  beforeEach(() => {
    supabaseSignUp.mockReset();
    supabaseSignUp.mockResolvedValue({ data: { session: null }, error: null });
  });

  it("refuses an account when the notice isn't ticked, and asks Supabase for nothing", async () => {
    const state = await signUp(before, form({ email: "a@example.com", password: "long enough pw" }));
    expect(state).toEqual({ status: "form", error: SIGN_UP_NOTICE.problem, email: "a@example.com" });
    expect(supabaseSignUp).not.toHaveBeenCalled();
  });

  it("creates the account once the notice is ticked, and records when", async () => {
    const state = await signUp(
      before,
      form({ email: "a@example.com", password: "long enough pw", acknowledge: "yes" }),
    );
    expect(state).toEqual({ status: "check-email", email: "a@example.com" });
    const options = supabaseSignUp.mock.calls[0][0].options;
    expect(Date.parse(options.data.privacy_notice_ticked_at)).not.toBeNaN();
  });
});

describe("the privacy page", () => {
  const html = renderToStaticMarkup(createElement(PrivacyPage));
  const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

  it("is open to everyone", () => {
    expect(requiresAccount(PRIVACY_PATH)).toBe(false);
  });

  it("shows every section", () => {
    for (const section of PRIVACY_PAGE.sections) expect(text).toContain(section.heading);
  });

  it("claims nothing PRD section 9 lists as not yet true", () => {
    // No account deletion in the app: it is done on request by email (owner, 2026-12-19). Logging
    // off and zero data retention on were confirmed 2026-12-17; OpenRouter still keeps request
    // metadata, so the page must say so.
    expect(text).toContain("Data deletion");
    expect(text).toContain("To delete your account and everything redline keeps for it, email jessijhill@gmail.com.");
    expect(text).not.toContain("delete your account from inside redline");
    // Without an account the text isn't kept, but the hashed rate-limit code is, for a day.
    expect(text).not.toContain("redline keeps nothing");
    expect(text).toContain("it keeps a code made from your IP address for a day, then deletes it.");
    expect(text).toContain("logging is off on its OpenRouter account and that zero data retention is on");
    expect(text).toContain("OpenRouter still keeps the details about each request");
  });

  it("sets the product name redline in the brand style wherever it names the product", () => {
    const plain = text.match(/\bredline\b/g)?.length ?? 0;
    const branded = html.match(/<span class="brand-name">redline<\/span>/g)?.length ?? 0;
    expect(branded).toBeGreaterThan(0);
    expect(branded).toBe(plain);
  });

  it("uses no banned word, here or in the sign-up notice", () => {
    expect(findBannedWord(text)).toBeNull();
    expect(findBannedWord(Object.values(SIGN_UP_NOTICE).join(" "))).toBeNull();
  });
});
