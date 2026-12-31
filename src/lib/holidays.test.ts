import assert from "node:assert/strict";
import test from "node:test";
import { holidayNamesFor } from "./holidays.ts";

test("korean public holidays resolve by seoul calendar date", async () => {
  assert.deepEqual(await holidayNamesFor({ year: 2026, month: 5, day: 5 }), ["어린이날"]);
  assert.deepEqual(await holidayNamesFor({ year: 2026, month: 9, day: 25 }), ["추석"]);
  assert.deepEqual(await holidayNamesFor({ year: 2026, month: 12, day: 31 }), []);
  assert.deepEqual(await holidayNamesFor({ year: 2027, month: 1, day: 1 }), ["1월 1일"]);
});
