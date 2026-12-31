import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_PROMPTS,
  FAMILY_ACTIVITIES,
  HOLIDAY_PROMPTS,
  PHRASE_PACKS,
  RAIN_PROMPTS,
  SNOW_PROMPTS,
  activitiesForDate,
  activitiesForDay,
  activitiesForTag,
  dayNote,
  isOccasion,
  phrasesFor,
  pickByDate,
  promptForDate,
  promptForDay,
  weekendPlanForDay,
} from "./content.ts";

const clearDay = { holidays: [], weatherKind: null } as const;
const snowDay = { holidays: [], weatherKind: "snow" } as const;
const holiday = { holidays: ["어린이날"], weatherKind: "clear" } as const;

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

test("holiday and weather change the daily question", () => {
  const date = { year: 2026, month: 5, day: 5 };
  assert.equal(HOLIDAY_PROMPTS.includes(promptForDay(date, holiday) as (typeof HOLIDAY_PROMPTS)[number]), true);
  assert.equal(SNOW_PROMPTS.includes(promptForDay(date, snowDay) as (typeof SNOW_PROMPTS)[number]), true);
  assert.equal(
    RAIN_PROMPTS.includes(promptForDay(date, { holidays: [], weatherKind: "rain" }) as (typeof RAIN_PROMPTS)[number]),
    true,
  );
  assert.equal(promptForDay(date, clearDay), promptForDate(date));
});

test("snow and rain keep outdoor-only activities out of the daily picks", () => {
  const date = { year: 2026, month: 12, day: 31 };
  for (const activity of activitiesForDay(date, snowDay, 3)) {
    assert.equal(activity.tags.includes("밖") && !activity.tags.includes("집"), false);
  }
  assert.match(dayNote(12, snowDay, "서울은 눈, 2도예요."), /눈 오는 날/);
  assert.notEqual(weekendPlanForDay(date, snowDay), weekendPlanForDay(date, clearDay));
});
