import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPrismaClient } from "@/server/db";

function forgetClient() {
  delete (globalThis as { __prisma?: unknown }).__prisma;
}

describe("getPrismaClient", () => {
  beforeEach(forgetClient);
  afterEach(() => {
    forgetClient();
    vi.unstubAllEnvs();
  });

  it.each(["production", "development"])(
    "reuses one client, and so one connection pool, in %s",
    (environment) => {
      vi.stubEnv("NODE_ENV", environment);
      vi.stubEnv("DATABASE_URL", "postgresql://user@localhost:5432/wedding");

      expect(getPrismaClient()).toBe(getPrismaClient());
    },
  );

  it("fails when no database is configured", () => {
    vi.stubEnv("DATABASE_URL", "");

    expect(() => getPrismaClient()).toThrow("DATABASE_URL is not set");
  });
});
