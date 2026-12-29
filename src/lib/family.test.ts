import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCalendarId } from "./family.ts";

test("calendar ids are normalized and rejected when invalid", () => {
  assert.equal(normalizeCalendarId(" CHB0511 "), "chb0511");
  assert.equal(normalizeCalendarId("ab"), null);
  assert.equal(normalizeCalendarId("bad-id"), null);
});
