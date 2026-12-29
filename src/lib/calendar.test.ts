import assert from "node:assert/strict";
import test from "node:test";
import {
  currentManAge,
  daysBetween,
  formatDday,
  manAgeOn,
  occurrencesInSolarYear,
  solarBirthdayInYear,
  upcomingOccurrences,
} from "./calendar.ts";
import type { FamilyEvent, FamilyMember } from "./types.ts";

test("solar leap day falls on Feb 28 in non-leap years", () => {
  assert.deepEqual(solarBirthdayInYear(2025, 2, 29), { year: 2025, month: 2, day: 28 });
  assert.deepEqual(solarBirthdayInYear(2024, 2, 29), { year: 2024, month: 2, day: 29 });
});

test("lunar birthday converts to the matching solar date", () => {
  const dates = occurrencesInSolarYear(1990, 5, 15, "lunar", false);
  assert.deepEqual(dates, [{ year: 1990, month: 6, day: 7 }]);
});

test("a lunar month-day can fall twice in one solar year", () => {
  const dates = occurrencesInSolarYear(2026, 11, 20, "lunar", false);
  assert.deepEqual(dates, [
    { year: 2026, month: 1, day: 8 },
    { year: 2026, month: 12, day: 28 },
  ]);
});

test("upcoming list includes today and sorts by solar date", () => {
  const members: FamilyMember[] = [
    {
      id: "m1",
      name: "하늘",
      kind: "person",
      birthYear: 1990,
      birthMonth: 12,
      birthDay: 28,
      calendarType: "solar",
      isLeapMonth: false,
    },
  ];
  const events: FamilyEvent[] = [
    {
      id: "e1",
      title: "결혼기념일",
      eventYear: 2018,
      eventMonth: 12,
      eventDay: 30,
      calendarType: "solar",
      isLeapMonth: false,
    },
  ];
  const upcoming = upcomingOccurrences(members, events, { year: 2026, month: 12, day: 28 }, 10);
  assert.equal(upcoming[0]?.title, "하늘 생일");
  assert.equal(upcoming[1]?.title, "결혼기념일");
  assert.equal(upcoming[0]?.solarYear, 2026);
  assert.equal(upcoming[0]?.manAge, 36);
});

test("man age increases on the birthday and D-day counts remaining days", () => {
  assert.equal(manAgeOn({ year: 1990, month: 12, day: 28 }, { year: 2026, month: 12, day: 27 }), 35);
  assert.equal(manAgeOn({ year: 1990, month: 12, day: 28 }, { year: 2026, month: 12, day: 28 }), 36);
  assert.equal(
    currentManAge(
      {
        id: "m1",
        name: "하늘",
        kind: "person",
        birthYear: 1990,
        birthMonth: 5,
        birthDay: 15,
        calendarType: "lunar",
        isLeapMonth: false,
      },
      { year: 2026, month: 12, day: 29 },
    ),
    36,
  );
  assert.equal(daysBetween({ year: 2026, month: 12, day: 29 }, { year: 2027, month: 1, day: 3 }), 5);
  assert.equal(formatDday(0), "D-Day");
  assert.equal(formatDday(5), "D-5");
});
