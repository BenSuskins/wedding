import { describe, expect, it } from "vitest";

import { createFakeClock } from "@/lib/clock";
import { createAdminPasswordCheck } from "@/server/admin-password";

describe("admin password check", () => {
  it("accepts only the configured password", () => {
    const check = createAdminPasswordCheck("correct horse");
    expect(check("correct horse")).toBe(true);
    expect(check("wrong")).toBe(false);
    expect(check(undefined)).toBe(false);
  });

  it("rejects even the right password after too many attempts, then recovers", () => {
    const clock = createFakeClock(new Date("2026-05-01T00:00:00Z"));
    const check = createAdminPasswordCheck("correct horse", clock);
    for (let attempt = 0; attempt < 10; attempt++) check("wrong");
    expect(check("correct horse")).toBe(false);

    clock.advance(60_000);
    expect(check("correct horse")).toBe(true);
  });
});
