// Migration 0008: take_model_call counts per bucket per hour, stops at the limit, and the counts
// table is out of reach of browser roles.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MODEL_CALLS_PER_HOUR } from "../../lib/limits/model-calls.ts";
import { createTestDb, type TestDb } from "./harness.ts";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
});
afterAll(async () => {
  await t.close();
});

async function take(bucket: string): Promise<boolean> {
  const r = await t.asAnon<{ allowed: boolean }>("select public.take_model_call($1) as allowed", [bucket]);
  return r.rows[0]!.allowed;
}

describe("take_model_call", () => {
  it("allows the hourly limit and refuses the call after it", async () => {
    for (let i = 0; i < MODEL_CALLS_PER_HOUR; i++) expect(await take("bucket-a")).toBe(true);
    expect(await take("bucket-a")).toBe(false);
  });

  it("counts each bucket on its own", async () => {
    expect(await take("bucket-b")).toBe(true);
  });

  it("refuses an empty or oversized bucket", async () => {
    await expect(take("")).rejects.toThrow();
    await expect(take("x".repeat(129))).rejects.toThrow();
  });

  it("keeps the counts table away from anon and authenticated", async () => {
    await expect(t.asAnon("select * from public.model_call_counts")).rejects.toThrow();
    await expect(t.asAnon("delete from public.model_call_counts")).rejects.toThrow();
    const user = await t.createAuthUser("limits@example.com");
    await expect(t.asUser(user, "update public.model_call_counts set calls = 0")).rejects.toThrow();
  });
});
