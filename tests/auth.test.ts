import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "../src/lib/auth";
import { checkRateLimit, resetRateLimitsForTests } from "../src/lib/rate-limit";

test("hashPassword and verifyPassword work securely", () => {
  const hash = hashPassword("StrongPass!2026");
  assert.ok(hash.includes(":"));
  assert.equal(verifyPassword("StrongPass!2026", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);
  assert.equal(verifyPassword("StrongPass!2026", "malformed"), false);
});

test("signSessionToken and verifySessionToken validate signature and expiry", () => {
  const secret = "test-secret-with-plenty-of-entropy-123456";
  const token = signSessionToken("Admin@SerendibTrails.lk", secret, 60_000);
  const valid = verifySessionToken(token, secret);
  assert.ok(valid);
  assert.equal(valid.email, "admin@serendibtrails.lk");

  // Tampered token rejected
  assert.equal(verifySessionToken(`${token}x`, secret), null);

  // Wrong secret rejected
  assert.equal(verifySessionToken(token, "another-secret-with-entropy-7890"), null);

  // Expired token rejected
  const expired = signSessionToken("admin@serendibtrails.lk", secret, -1000);
  assert.equal(verifySessionToken(expired, secret), null);
});

test("checkRateLimit enforces max requests per window", () => {
  resetRateLimitsForTests();
  assert.equal(checkRateLimit("ip:1", 2, 10_000).allowed, true);
  assert.equal(checkRateLimit("ip:1", 2, 10_000).allowed, true);
  const blocked = checkRateLimit("ip:1", 2, 10_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  // Different IP still allowed
  assert.equal(checkRateLimit("ip:2", 2, 10_000).allowed, true);
});
