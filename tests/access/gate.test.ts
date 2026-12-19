// The site password (lib/access.ts): the proxy's decision, the password form's route, and the
// blurred landing page.
import { afterEach, describe, expect, it } from "vitest";
import { ACCESS_COOKIE, accessToken, gateRequest, isOpenPath, sitePassword } from "../../lib/access.ts";
import { POST } from "../../app/api/access/route.ts";

const PASSWORD = "test-password-not-real";

afterEach(() => {
  delete process.env.SITE_PASSWORD;
});

describe("the gate", () => {
  it("is off when no password is set", async () => {
    expect(sitePassword({})).toBeNull();
    expect(sitePassword({ SITE_PASSWORD: "  " })).toBeNull();
    expect(await gateRequest("/check", undefined, null)).toEqual({ kind: "pass" });
    expect(await gateRequest("/api/analyse", undefined, null)).toEqual({ kind: "pass" });
  });

  it("leaves only the landing page and the password form open", async () => {
    for (const path of ["/", "/api/access"]) {
      expect(isOpenPath(path)).toBe(true);
      expect(await gateRequest(path, undefined, PASSWORD)).toEqual({ kind: "pass" });
    }
  });

  it("sends a page to the landing page and refuses an API call without the cookie", async () => {
    expect(await gateRequest("/check", undefined, PASSWORD)).toEqual({ kind: "redirect", to: "/" });
    expect(isOpenPath("/privacy")).toBe(false);
    expect(await gateRequest("/privacy", undefined, PASSWORD)).toEqual({ kind: "redirect", to: "/" });
    expect(await gateRequest("/library", "wrong", PASSWORD)).toEqual({ kind: "redirect", to: "/" });
    expect(await gateRequest("/api/analyse", undefined, PASSWORD)).toEqual({ kind: "deny" });
    expect(await gateRequest("/api/questions", "wrong", PASSWORD)).toEqual({ kind: "deny" });
  });

  it("lets the cookie through, until the password changes", async () => {
    const cookie = await accessToken(PASSWORD);
    expect(cookie).not.toContain(PASSWORD);
    expect(await gateRequest("/check", cookie, PASSWORD)).toEqual({ kind: "pass" });
    expect(await gateRequest("/api/analyse", cookie, PASSWORD)).toEqual({ kind: "pass" });
    expect(await gateRequest("/check", cookie, "a-new-password")).toEqual({ kind: "redirect", to: "/" });
  });
});

function post(password: string): Request {
  const form = new FormData();
  form.set("password", password);
  return new Request("https://redline.example/api/access", { method: "POST", body: form });
}

describe("the password form", () => {
  it("sets the access cookie for the right password", async () => {
    process.env.SITE_PASSWORD = PASSWORD;
    const response = await POST(post(PASSWORD));
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://redline.example/");
    const cookies = response.headers.get("set-cookie") ?? "";
    expect(cookies).toContain(`${ACCESS_COOKIE}=${await accessToken(PASSWORD)}`);
    expect(cookies).toContain("HttpOnly");
    expect(cookies).toContain("Secure");
  });

  it("sets nothing for a wrong password and says so", async () => {
    process.env.SITE_PASSWORD = PASSWORD;
    const response = await POST(post("guess"));
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://redline.example/?access=wrong");
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});

describe("the landing page", () => {
  it("shows the password form only when a password is set", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: Landing } = await import("../../app/page.js");
    expect(renderToStaticMarkup(createElement(Landing))).not.toContain("site-gate");
    process.env.SITE_PASSWORD = PASSWORD;
    const html = renderToStaticMarkup(createElement(Landing));
    expect(html).toContain('class="site-gate"');
    expect(html).toContain('action="/api/access"');
    expect(html).toContain("Enter the password from my resume to try it.");
    expect(html).not.toContain(PASSWORD);
  });
});
