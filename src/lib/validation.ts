import type { CalendarType, EventInput, MemberInput, MemberKind } from "./types";
import { LUNAR_MAX_YEAR, LUNAR_MIN_YEAR, daysInSolarMonth } from "./calendar";

const NAME_MAX = 40;

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function asInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

function asBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === "on";
}

function parseKind(value: unknown): MemberKind | null {
  return value === "person" || value === "dog" ? value : null;
}

function parseCalendarType(value: unknown): CalendarType | null {
  return value === "solar" || value === "lunar" ? value : null;
}

function validateDate(
  year: number | null,
  month: number | null,
  day: number | null,
  calendarType: CalendarType,
  isLeapMonth: boolean,
  requireYear: boolean,
): string | null {
  if (month === null || day === null) return "월과 일을 입력해 주세요.";
  if (month < 1 || month > 12) return "월은 1부터 12까지입니다.";
  if (day < 1 || day > 31) return "일은 1부터 31까지입니다.";
  if (requireYear && year === null) return "연도를 입력해 주세요.";
  if (year !== null && (year < 1900 || year > 2050)) return "연도는 1900년부터 2050년까지 입력할 수 있습니다.";
  if (calendarType === "solar") {
    if (isLeapMonth) return "양력에는 윤달을 지정할 수 없습니다.";
    if (year !== null && day > daysInSolarMonth(year, month)) return "해당 월에 없는 날짜입니다.";
    if (year === null && month === 2 && day > 29) return "해당 월에 없는 날짜입니다.";
    if (year === null && day > daysInSolarMonth(2024, month)) return "해당 월에 없는 날짜입니다.";
  } else {
    if (year !== null && (year < LUNAR_MIN_YEAR || year > LUNAR_MAX_YEAR)) {
      return "음력 날짜는 지원 범위 안의 연도여야 합니다.";
    }
    if (day > 30) return "음력 일은 1부터 30까지입니다.";
  }
  return null;
}

export function parseMemberInput(body: unknown): { ok: true; value: MemberInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "입력 형식이 올바르지 않습니다." };
  const data = body as Record<string, unknown>;
  const name = asTrimmedString(data.name);
  const kind = parseKind(data.kind);
  const calendarType = parseCalendarType(data.calendarType);
  const birthYear = asInt(data.birthYear);
  const birthMonth = asInt(data.birthMonth);
  const birthDay = asInt(data.birthDay);
  const isLeapMonth = asBoolean(data.isLeapMonth);

  if (!name) return { ok: false, error: "이름을 입력해 주세요." };
  if (name.length > NAME_MAX) return { ok: false, error: `이름은 ${NAME_MAX}자까지 입력할 수 있습니다.` };
  if (!kind) return { ok: false, error: "사람 또는 강아지를 선택해 주세요." };
  if (!calendarType) return { ok: false, error: "양력 또는 음력을 선택해 주세요." };

  const dateError = validateDate(birthYear, birthMonth, birthDay, calendarType, isLeapMonth, true);
  if (dateError) return { ok: false, error: dateError };

  return {
    ok: true,
    value: {
      name,
      kind,
      birthYear: birthYear as number,
      birthMonth: birthMonth as number,
      birthDay: birthDay as number,
      calendarType,
      isLeapMonth: calendarType === "lunar" ? isLeapMonth : false,
    },
  };
}

export function parseEventInput(body: unknown): { ok: true; value: EventInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "입력 형식이 올바르지 않습니다." };
  const data = body as Record<string, unknown>;
  const title = asTrimmedString(data.title);
  const calendarType = parseCalendarType(data.calendarType);
  const eventYearRaw = data.eventYear;
  const eventYear =
    eventYearRaw === null || eventYearRaw === undefined || eventYearRaw === ""
      ? null
      : asInt(eventYearRaw);
  const eventMonth = asInt(data.eventMonth);
  const eventDay = asInt(data.eventDay);
  const isLeapMonth = asBoolean(data.isLeapMonth);

  if (!title) return { ok: false, error: "기념일 이름을 입력해 주세요." };
  if (title.length > NAME_MAX) return { ok: false, error: `기념일 이름은 ${NAME_MAX}자까지 입력할 수 있습니다.` };
  if (!calendarType) return { ok: false, error: "양력 또는 음력을 선택해 주세요." };
  if (eventYearRaw !== null && eventYearRaw !== undefined && eventYearRaw !== "" && eventYear === null) {
    return { ok: false, error: "시작 연도가 올바르지 않습니다." };
  }

  const dateError = validateDate(eventYear, eventMonth, eventDay, calendarType, isLeapMonth, false);
  if (dateError) return { ok: false, error: dateError };

  return {
    ok: true,
    value: {
      title,
      eventYear,
      eventMonth: eventMonth as number,
      eventDay: eventDay as number,
      calendarType,
      isLeapMonth: calendarType === "lunar" ? isLeapMonth : false,
    },
  };
}

export function isRecordId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
