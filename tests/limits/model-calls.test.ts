import { describe, expect, it } from "vitest";
import { bucketFor, clientIp, LIMIT_REACHED_MESSAGE } from "../../lib/limits/model-calls.ts";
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

it("the limit message uses no banned word", () => {
  expect(findBannedWord(LIMIT_REACHED_MESSAGE)).toBeNull();
});
