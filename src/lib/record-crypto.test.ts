import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { decryptBytes, encryptBytes } from "./record-cipher.ts";

test("encrypted records hide the original text and round-trip", () => {
  const key = randomBytes(32);
  const packed = encryptBytes(key, Buffer.from("하늘 1990-01-03", "utf8"), "member:1");
  assert.equal(packed.includes("하늘"), false);
  assert.equal(packed.includes("1990"), false);
  assert.equal(decryptBytes(key, packed, "member:1").toString("utf8"), "하늘 1990-01-03");
});

test("encrypted records reject a different key or record id", () => {
  const key = randomBytes(32);
  const packed = encryptBytes(key, Buffer.from("초코", "utf8"), "member:1");
  assert.throws(() => decryptBytes(randomBytes(32), packed, "member:1"));
  assert.throws(() => decryptBytes(key, packed, "member:2"));
});

test("encrypted rolling paper messages hide the original text", () => {
  const key = randomBytes(32);
  const packed = encryptBytes(key, Buffer.from("민수 고마워", "utf8"), "message:1");
  assert.equal(packed.includes("민수"), false);
  assert.equal(packed.includes("고마워"), false);
  assert.equal(decryptBytes(key, packed, "message:1").toString("utf8"), "민수 고마워");
});
