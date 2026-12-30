import assert from "node:assert/strict";
import test from "node:test";
import {
  currentManAge,
  daysBetween,
  formatDday,
  manAgeOn,
  occurrencesInSolarYear,
  nextScheduleOccurrences,
  occurrencesWithinDays,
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
  const upcoming = upcomingOccurrences(members, events, { year: 2026, month: 12, day: 28 });
  assert.equal(upcoming[0]?.title, "하늘 생일");
  assert.equal(upcoming[1]?.title, "결혼기념일");
  assert.equal(upcoming[0]?.solarYear, 2026);
  assert.equal(upcoming[0]?.manAge, 36);
  assert.deepEqual(
    upcoming.map((item) => `${item.solarYear}-${item.solarMonth}-${item.solarDay} ${item.title}`),
    [
      "2026-12-28 하늘 생일",
      "2026-12-30 결혼기념일",
      "2027-12-28 하늘 생일",
      "2027-12-30 결혼기념일",
    ],
  );
});

test("upcoming list shows the rest of this year and all of next year", () => {
  const members: FamilyMember[] = [
    {
      id: "m1",
      name: "하늘",
      kind: "person",
      birthYear: 1990,
      birthMonth: 1,
      birthDay: 3,
      calendarType: "solar",
      isLeapMonth: false,
    },
    {
      id: "m2",
      name: "초코",
      kind: "dog",
      birthYear: 2018,
      birthMonth: 5,
      birthDay: 15,
      calendarType: "lunar",
      isLeapMonth: false,
    },
    {
      id: "m3",
      name: "연말",
      kind: "person",
      birthYear: 1991,
      birthMonth: 12,
      birthDay: 31,
      calendarType: "solar",
      isLeapMonth: false,
    },
  ];
  const fromJanuary = upcomingOccurrences(members, [], { year: 2026, month: 1, day: 15 });
  assert.deepEqual(
    fromJanuary.map((item) => `${item.solarYear}-${item.solarMonth}-${item.solarDay} ${item.title}`),
    [
      "2026-6-29 초코 생일",
      "2026-12-31 연말 생일",
      "2027-1-3 하늘 생일",
      "2027-6-19 초코 생일",
      "2027-12-31 연말 생일",
    ],
  );

  const fromDecember = upcomingOccurrences(members, [], { year: 2026, month: 12, day: 29 });
  assert.deepEqual(
    fromDecember.map((item) => `${item.solarYear}-${item.solarMonth}-${item.solarDay} ${item.title}`),
    [
      "2026-12-31 연말 생일",
      "2027-1-3 하늘 생일",
      "2027-6-19 초코 생일",
      "2027-12-31 연말 생일",
    ],
  );
  assert.equal(fromDecember[2]?.manAge, 8);
  assert.equal(
    fromDecember.every((item) => item.solarYear === 2026 || item.solarYear === 2027),
    true,
  );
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

test("next schedule keeps every event within 30 days", () => {
  const members: FamilyMember[] = [
    {
      id: "m1",
      name: "하늘",
      kind: "person",
      birthYear: 1990,
      birthMonth: 1,
      birthDay: 3,
      calendarType: "solar",
      isLeapMonth: false,
    },
    {
      id: "m2",
      name: "한달뒤",
      kind: "person",
      birthYear: 1992,
      birthMonth: 1,
      birthDay: 28,
      calendarType: "solar",
      isLeapMonth: false,
    },
    {
      id: "m3",
      name: "한달넘김",
      kind: "person",
      birthYear: 1993,
      birthMonth: 1,
      birthDay: 29,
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
  const from = { year: 2026, month: 12, day: 29 };
  const soon = occurrencesWithinDays(upcomingOccurrences(members, events, from), from, 30);
  assert.deepEqual(
    soon.map((item) => `${item.solarYear}-${item.solarMonth}-${item.solarDay} ${item.title}`),
    ["2026-12-30 결혼기념일", "2027-1-3 하늘 생일", "2027-1-28 한달뒤 생일"],
  );
});

test("next schedule falls back to the nearest later events", () => {
  const members: FamilyMember[] = [
    {
      id: "m1",
      name: "초코",
      kind: "dog",
      birthYear: 2018,
      birthMonth: 6,
      birthDay: 19,
      calendarType: "solar",
      isLeapMonth: false,
    },
    {
      id: "m2",
      name: "같은날",
      kind: "person",
      birthYear: 1994,
      birthMonth: 6,
      birthDay: 19,
      calendarType: "solar",
      isLeapMonth: false,
    },
    {
      id: "m3",
      name: "그다음",
      kind: "person",
      birthYear: 1995,
      birthMonth: 7,
      birthDay: 1,
      calendarType: "solar",
      isLeapMonth: false,
    },
  ];
  const from = { year: 2026, month: 12, day: 29 };
  const upcoming = upcomingOccurrences(members, [], from);
  assert.deepEqual(
    nextScheduleOccurrences(upcoming, from, 30).map(
      (item) => `${item.solarYear}-${item.solarMonth}-${item.solarDay} ${item.title}`,
    ),
    ["2027-6-19 같은날 생일", "2027-6-19 초코 생일"],
  );
});
