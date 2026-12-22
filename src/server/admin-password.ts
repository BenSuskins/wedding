import { timingSafeEqual } from "node:crypto";

import { systemClock, type Clock } from "@/lib/clock";
import { createInMemoryRateLimiter } from "@/lib/rsvp/rate-limit";

const ATTEMPTS_PER_MINUTE = 10;

/**
 * Checks sign-in attempts against the one shared admin password. The limit is
 * for the whole site, because a visitor can fake the address they come from.
 */
export function createAdminPasswordCheck(
  password: string,
  clock: Clock = systemClock,
): (attempt: unknown) => boolean {
  const limiter = createInMemoryRateLimiter(clock, {
    capacity: ATTEMPTS_PER_MINUTE,
    refillTokens: ATTEMPTS_PER_MINUTE,
    refillIntervalMs: 60_000,
  });
  const expected = Buffer.from(password);
  return (attempt) => {
    if (limiter.consume("admin").kind !== "allowed") return false;
    if (typeof attempt !== "string") return false;
    const actual = Buffer.from(attempt);
    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  };
}
