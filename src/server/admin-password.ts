import { createHash, timingSafeEqual } from "node:crypto";

import { systemClock, type Clock } from "@/lib/clock";
import { createInMemoryRateLimiter } from "@/lib/rsvp/rate-limit";

const ATTEMPTS_PER_MINUTE = 10;

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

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
  const expected = digest(password);
  return (attempt) =>
    limiter.consume("admin").kind === "allowed" &&
    typeof attempt === "string" &&
    timingSafeEqual(digest(attempt), expected);
}
