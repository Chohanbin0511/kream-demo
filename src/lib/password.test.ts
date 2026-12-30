import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password.ts";
import { BOOTSTRAP_PASSWORD_HASH } from "./password-hash.ts";

test("password hashes verify and reject a wrong value", async () => {
  const stored = await hashPassword("correct-horse");
  assert.equal(stored.includes("correct-horse"), false);
  assert.equal(await verifyPassword("correct-horse", stored), true);
  assert.equal(await verifyPassword("wrong-horse", stored), false);
});

test("bootstrap hash is stored as a scrypt digest", async () => {
  assert.equal(BOOTSTRAP_PASSWORD_HASH.startsWith("scrypt$"), true);
  assert.equal(BOOTSTRAP_PASSWORD_HASH.split("$").length, 6);
  assert.equal(await verifyPassword("0000", BOOTSTRAP_PASSWORD_HASH), false);
});
