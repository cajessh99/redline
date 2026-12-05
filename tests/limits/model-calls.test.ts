import { describe, expect, it } from "vitest";
import { bucketFor, clientIp, limitReachedMessage, secondsUntilReset } from "../../lib/limits/model-calls.ts";
import { findBannedWord } from "../../lib/copy/banned-words.ts";

describe("clientIp", () => {
  it("prefers x-real-ip, then the first x-forwarded-for entry", () => {
    expect(clientIp(new Headers({ "x-real-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers({ "x-forwarded-for": " 5.6.7.8 , 10.0.0.1" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBeNull();
  });
});

describe("bucketFor", () => {
  it("is stable for one caller and differs by caller and by secret", () => {
    const a = bucketFor("s1", { ip: "1.2.3.4" });
    expect(bucketFor("s1", { ip: "1.2.3.4" })).toBe(a);
    expect(bucketFor("s1", { ip: "1.2.3.5" })).not.toBe(a);
    expect(bucketFor("s2", { ip: "1.2.3.4" })).not.toBe(a);
    expect(bucketFor("s1", { readerId: "1.2.3.4" })).not.toBe(a);
  });

  it("does not contain the IP or reader id", () => {
    expect(bucketFor("s", { ip: "1.2.3.4" })).not.toContain("1.2.3.4");
    expect(bucketFor("s", { ip: "1.2.3.4" })).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("the limit message", () => {
  it("counts down to the next top of the hour", () => {
    expect(secondsUntilReset(new Date("2026-12-05T18:37:00Z"))).toBe(23 * 60);
    expect(secondsUntilReset(new Date("2026-12-05T18:59:59.500Z"))).toBe(1);
    expect(secondsUntilReset(new Date("2026-12-05T18:00:00Z"))).toBe(3600);
  });

  it("says how many minutes are left", () => {
    expect(limitReachedMessage(23 * 60)).toBe("More Redline evaluations available in 23 minutes.");
    expect(limitReachedMessage(30)).toBe("More Redline evaluations available in 1 minute.");
    expect(limitReachedMessage(3600)).toBe("More Redline evaluations available in an hour.");
  });

  it("uses no banned word", () => {
    for (const s of [1, 60, 1380, 3600]) expect(findBannedWord(limitReachedMessage(s))).toBeNull();
  });
});
