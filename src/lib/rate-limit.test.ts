import assert from "node:assert/strict";
import { test } from "node:test";
import { createRateLimiter } from "./rate-limit.ts";

test("allows up to the limit, then blocks until the window passes", () => {
  const check = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.equal(check("ip", 0).ok, true);
  assert.equal(check("ip", 100).ok, true);
  const blocked = check("ip", 200);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.retryAfterSec, 1);
  assert.equal(check("other", 200).ok, true, "keys are independent");
  assert.equal(check("ip", 1001).ok, true, "oldest hit expired");
});

test("bounds the number of tracked keys", () => {
  const check = createRateLimiter({ limit: 1, windowMs: 10_000, maxKeys: 2 });
  check("a", 0);
  check("b", 0);
  check("c", 0); // evicts "a"
  assert.equal(check("a", 1).ok, true);
});
