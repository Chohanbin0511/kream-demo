import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_NEWYEAR_TITLE,
  cleanHeadingPart,
  greetingTitle,
  parseStoredHeading,
  shareHeading,
} from "./newyear-heading.ts";

test("heading parts stay short and trimmed", () => {
  assert.equal(cleanHeadingPart("  테스트   이름  "), "테스트 이름");
  assert.equal(cleanHeadingPart("가".repeat(30)).length, 24);
});

test("empty title falls back to the default greeting title", () => {
  assert.equal(greetingTitle("   "), DEFAULT_NEWYEAR_TITLE);
  assert.equal(greetingTitle("새해 복"), "새해 복");
});

test("share heading joins the name and title", () => {
  assert.equal(shareHeading("테스트", "새해 덕담"), "테스트 새해 덕담");
  assert.equal(shareHeading("", "새해 덕담"), "새해 덕담");
});

test("stored heading ignores broken values", () => {
  assert.equal(parseStoredHeading(""), null);
  assert.equal(parseStoredHeading("{"), null);
  assert.deepEqual(parseStoredHeading('{"name":" 민수 ","title":"새해 복"}'), {
    name: "민수",
    title: "새해 복",
  });
});
