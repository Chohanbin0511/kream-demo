import assert from "node:assert/strict";
import test from "node:test";
import {
  NEW_YEAR_WISHES,
  createWishDeck,
  parseCustomWishes,
} from "./newyear-wishes.ts";

test("new year wishes keep more than a thousand unique lines", () => {
  assert.ok(NEW_YEAR_WISHES.length >= 1000);
  assert.equal(new Set(NEW_YEAR_WISHES).size, NEW_YEAR_WISHES.length);
  for (const wish of NEW_YEAR_WISHES) {
    assert.ok(wish.length >= 8 && wish.length <= 42, wish);
    assert.ok(wish.endsWith("길"), wish);
  }
});

test("wish deck uses every line before repeating", () => {
  const nextWish = createWishDeck(NEW_YEAR_WISHES, () => 0.3);
  const seen = new Set<string>();
  for (let index = 0; index < NEW_YEAR_WISHES.length; index += 1) {
    seen.add(nextWish());
  }
  assert.equal(seen.size, NEW_YEAR_WISHES.length);
});

test("default wishes stay general instead of family-only", () => {
  const family = /가족|엄마|아빠|동생|언니|누나|형제|제사|세배|부모님|아이들|할머니|할아버지|조카|조부모/;
  for (const wish of NEW_YEAR_WISHES) {
    assert.equal(family.test(wish), false, wish);
  }
});

test("custom wishes keep unique trimmed lines", () => {
  assert.deepEqual(
    parseCustomWishes("  올해는 웃길  \n\n올해는 웃길\n올해는 건강하길\n"),
    ["올해는 웃길", "올해는 건강하길"],
  );
  const nextWish = createWishDeck(["올해는 웃길", "올해는 건강하길"], () => 0.2);
  const seen = new Set([nextWish(), nextWish()]);
  assert.deepEqual(seen, new Set(["올해는 웃길", "올해는 건강하길"]));
});
