import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_PROMPTS,
  FAMILY_ACTIVITIES,
  PHRASE_PACKS,
  activitiesForDate,
  activitiesForTag,
  isOccasion,
  phrasesFor,
  pickByDate,
  promptForDate,
} from "./content.ts";

test("daily prompt stays the same for the same date", () => {
  const date = { year: 2026, month: 12, day: 31 };
  assert.equal(promptForDate(date), promptForDate(date));
  assert.equal(DAILY_PROMPTS.includes(promptForDate(date) as (typeof DAILY_PROMPTS)[number]), true);
});

test("phrase packs cover every occasion", () => {
  for (const occasion of Object.keys(PHRASE_PACKS) as Array<keyof typeof PHRASE_PACKS>) {
    assert.ok(phrasesFor(occasion).length >= 6);
    assert.equal(isOccasion(occasion), true);
  }
  assert.equal(isOccasion("없는상황"), false);
});

test("activity filters and daily picks stay inside the library", () => {
  assert.equal(activitiesForTag("전체").length, FAMILY_ACTIVITIES.length);
  assert.ok(activitiesForTag("강아지").length > 0);
  assert.equal(activitiesForDate({ year: 2026, month: 1, day: 1 }, 3).length, 3);
  assert.equal(pickByDate(["a", "b"], { year: 2026, month: 1, day: 1 }), pickByDate(["a", "b"], { year: 2026, month: 1, day: 1 }));
});
