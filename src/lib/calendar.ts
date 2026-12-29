import KoreanLunarCalendar from "korean-lunar-calendar";
import type {
  CalendarOccurrence,
  CalendarType,
  FamilyEvent,
  FamilyMember,
} from "./types";

export const LUNAR_MIN_YEAR = 1000;
export const LUNAR_MAX_YEAR = 2050;

export type SolarDate = {
  year: number;
  month: number;
  day: number;
};

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function solarKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function isLeapSolarYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInSolarMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function todayInSeoul(now = new Date()): SolarDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export function compareSolar(a: SolarDate, b: SolarDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function lunarToSolar(
  lunarYear: number,
  lunarMonth: number,
  lunarDay: number,
  isLeapMonth: boolean,
): SolarDate | null {
  if (lunarYear < LUNAR_MIN_YEAR || lunarYear > LUNAR_MAX_YEAR) return null;
  const calendar = new KoreanLunarCalendar();
  for (let day = lunarDay; day >= 1; day -= 1) {
    if (calendar.setLunarDate(lunarYear, lunarMonth, day, isLeapMonth)) {
      const solar = calendar.getSolarCalendar();
      return { year: solar.year, month: solar.month, day: solar.day };
    }
  }
  if (isLeapMonth) {
    return lunarToSolar(lunarYear, lunarMonth, lunarDay, false);
  }
  return null;
}

export function solarBirthdayInYear(
  year: number,
  month: number,
  day: number,
): SolarDate | null {
  if (year < 1) return null;
  if (month === 2 && day === 29 && !isLeapSolarYear(year)) {
    return { year, month: 2, day: 28 };
  }
  const maxDay = daysInSolarMonth(year, month);
  if (month < 1 || month > 12 || day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function occurrencesInSolarYear(
  solarYear: number,
  month: number,
  day: number,
  calendarType: CalendarType,
  isLeapMonth: boolean,
): SolarDate[] {
  if (calendarType === "solar") {
    const solar = solarBirthdayInYear(solarYear, month, day);
    return solar ? [solar] : [];
  }

  const found: SolarDate[] = [];
  for (const lunarYear of [solarYear - 1, solarYear, solarYear + 1]) {
    const solar = lunarToSolar(lunarYear, month, day, isLeapMonth);
    if (solar && solar.year === solarYear) {
      found.push(solar);
    }
  }
  return found;
}

export function daysBetween(from: SolarDate, to: SolarDate): number {
  const start = Date.UTC(from.year, from.month - 1, from.day);
  const end = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((end - start) / 86_400_000);
}

export function formatDday(days: number): string {
  if (days === 0) return "D-Day";
  if (days > 0) return `D-${days}`;
  return `D+${Math.abs(days)}`;
}

export function memberBirthSolar(member: FamilyMember): SolarDate | null {
  if (member.calendarType === "solar") {
    return solarBirthdayInYear(member.birthYear, member.birthMonth, member.birthDay);
  }
  return lunarToSolar(member.birthYear, member.birthMonth, member.birthDay, member.isLeapMonth);
}

export function manAgeOn(birth: SolarDate, on: SolarDate): number {
  let age = on.year - birth.year;
  if (on.month < birth.month || (on.month === birth.month && on.day < birth.day)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function currentManAge(member: FamilyMember, today: SolarDate): number | null {
  const birth = memberBirthSolar(member);
  if (!birth) return null;
  return manAgeOn(birth, today);
}

function manAgeOnOccurrence(member: FamilyMember, occurrence: SolarDate): number {
  const birth = memberBirthSolar(member);
  return birth ? manAgeOn(birth, occurrence) : Math.max(0, occurrence.year - member.birthYear);
}

function birthdaySubtitle(member: FamilyMember, occurrence: SolarDate): string {
  const age = manAgeOnOccurrence(member, occurrence);
  const calendarLabel = member.calendarType === "lunar" ? "음력" : "양력";
  const leap = member.isLeapMonth ? " 윤달" : "";
  const who = member.kind === "dog" ? "강아지" : "사람";
  return `${who} · ${calendarLabel}${leap} ${member.birthMonth}월 ${member.birthDay}일 · 만 ${age}세`;
}

function anniversarySubtitle(event: FamilyEvent, occurrenceYear: number): string {
  const calendarLabel = event.calendarType === "lunar" ? "음력" : "양력";
  const leap = event.isLeapMonth ? " 윤달" : "";
  if (event.eventYear) {
    const years = Math.max(0, occurrenceYear - event.eventYear);
    return `${calendarLabel}${leap} ${event.eventMonth}월 ${event.eventDay}일 · ${years}주년`;
  }
  return `${calendarLabel}${leap} ${event.eventMonth}월 ${event.eventDay}일`;
}

export function buildOccurrences(
  members: FamilyMember[],
  events: FamilyEvent[],
  solarYear: number,
): CalendarOccurrence[] {
  const occurrences: CalendarOccurrence[] = [];

  for (const member of members) {
    const dates = occurrencesInSolarYear(
      solarYear,
      member.birthMonth,
      member.birthDay,
      member.calendarType,
      member.isLeapMonth,
    );
    for (const date of dates) {
      occurrences.push({
        id: `birthday-${member.id}-${solarKey(date.year, date.month, date.day)}`,
        sourceId: member.id,
        kind: "birthday",
        title: `${member.name} 생일`,
        subtitle: birthdaySubtitle(member, date),
        solarYear: date.year,
        solarMonth: date.month,
        solarDay: date.day,
        calendarType: member.calendarType,
        isLeapMonth: member.isLeapMonth,
        originalMonth: member.birthMonth,
        originalDay: member.birthDay,
        memberKind: member.kind,
        manAge: manAgeOnOccurrence(member, date),
      });
    }
  }

  for (const event of events) {
    const dates = occurrencesInSolarYear(
      solarYear,
      event.eventMonth,
      event.eventDay,
      event.calendarType,
      event.isLeapMonth,
    );
    for (const date of dates) {
      occurrences.push({
        id: `anniversary-${event.id}-${solarKey(date.year, date.month, date.day)}`,
        sourceId: event.id,
        kind: "anniversary",
        title: event.title,
        subtitle: anniversarySubtitle(event, date.year),
        solarYear: date.year,
        solarMonth: date.month,
        solarDay: date.day,
        calendarType: event.calendarType,
        isLeapMonth: event.isLeapMonth,
        originalMonth: event.eventMonth,
        originalDay: event.eventDay,
      });
    }
  }

  return occurrences.sort((a, b) => {
    if (a.solarMonth !== b.solarMonth) return a.solarMonth - b.solarMonth;
    if (a.solarDay !== b.solarDay) return a.solarDay - b.solarDay;
    return a.title.localeCompare(b.title, "ko");
  });
}

export function upcomingOccurrences(
  members: FamilyMember[],
  events: FamilyEvent[],
  from: SolarDate,
): CalendarOccurrence[] {
  const years = [from.year, from.year + 1];
  const all = years.flatMap((year) => buildOccurrences(members, events, year));
  return all
    .filter((item) => {
      const date = { year: item.solarYear, month: item.solarMonth, day: item.solarDay };
      return compareSolar(date, from) >= 0 && item.solarYear <= from.year + 1;
    })
    .sort((a, b) =>
      compareSolar(
        { year: a.solarYear, month: a.solarMonth, day: a.solarDay },
        { year: b.solarYear, month: b.solarMonth, day: b.solarDay },
      ),
    );
}

export function occurrencesWithinDays(
  items: CalendarOccurrence[],
  from: SolarDate,
  days: number,
): CalendarOccurrence[] {
  return items.filter((item) => {
    const daysLeft = daysBetween(from, occurrenceDate(item));
    return daysLeft >= 0 && daysLeft <= days;
  });
}

export function nextScheduleOccurrences(
  items: CalendarOccurrence[],
  from: SolarDate,
  days: number,
): CalendarOccurrence[] {
  const soon = occurrencesWithinDays(items, from, days);
  if (soon.length > 0 || items.length === 0) return soon;
  const firstDate = occurrenceDate(items[0]);
  return items.filter((item) => compareSolar(occurrenceDate(item), firstDate) === 0);
}

export function formatSolarLabel(date: SolarDate): string {
  return `${date.year}년 ${date.month}월 ${date.day}일`;
}

export function occurrenceDate(item: { solarYear: number; solarMonth: number; solarDay: number }): SolarDate {
  return { year: item.solarYear, month: item.solarMonth, day: item.solarDay };
}

export function weekdayLabels(): string[] {
  return ["일", "월", "화", "수", "목", "금", "토"];
}

export function monthGrid(year: number, month: number): Array<SolarDate | null> {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const days = daysInSolarMonth(year, month);
  const cells: Array<SolarDate | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= days; day += 1) cells.push({ year, month, day });
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
