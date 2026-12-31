import assert from "node:assert/strict";
import test from "node:test";
import { NEW_YEAR_WISHES, createWishDeck } from "./newyear-wishes.ts";

test("new year wishes keep more than a thousand unique lines", () => {
  assert.ok(NEW_YEAR_WISHES.length >= 1000);
  assert.equal(new Set(NEW_YEAR_WISHES).size, NEW_YEAR_WISHES.length);
  for (const wish of NEW_YEAR_WISHES) {
    assert.ok(wish.length >= 8 && wish.length <= 42, wish);
    assert.ok(wish.endsWith("길"), wish);
  }
});

test("wish deck uses every line before repeating", () => {
  const nextWish = createWishDeck(() => 0.3);
  const seen = new Set<string>();
  for (let index = 0; index < NEW_YEAR_WISHES.length; index += 1) {
    seen.add(nextWish());
  }
  assert.equal(seen.size, NEW_YEAR_WISHES.length);
});
