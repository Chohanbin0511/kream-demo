import { sql } from "./db";
import type { CalendarType, FamilyEvent, FamilyMember, MemberKind } from "./types";

type MemberRow = {
  id: string;
  name: string;
  kind: MemberKind;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  calendar_type: CalendarType;
  is_leap_month: boolean;
};

type EventRow = {
  id: string;
  title: string;
  event_year: number | null;
  event_month: number;
  event_day: number;
  calendar_type: CalendarType;
  is_leap_month: boolean;
};

function mapMember(row: MemberRow): FamilyMember {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    birthYear: Number(row.birth_year),
    birthMonth: Number(row.birth_month),
    birthDay: Number(row.birth_day),
    calendarType: row.calendar_type,
    isLeapMonth: Boolean(row.is_leap_month),
  };
}

function mapEvent(row: EventRow): FamilyEvent {
  return {
    id: row.id,
    title: row.title,
    eventYear: row.event_year === null ? null : Number(row.event_year),
    eventMonth: Number(row.event_month),
    eventDay: Number(row.event_day),
    calendarType: row.calendar_type,
    isLeapMonth: Boolean(row.is_leap_month),
  };
}

export async function listMembers(ownerSub: string, stage: string): Promise<FamilyMember[]> {
  const rows = await sql<MemberRow>(
    `select id, name, kind, birth_year, birth_month, birth_day, calendar_type, is_leap_month
     from family_members
     where owner_sub = $1 and stage = $2
     order by name asc, created_at asc`,
    [ownerSub, stage],
  );
  return rows.map(mapMember);
}

export async function listEvents(ownerSub: string, stage: string): Promise<FamilyEvent[]> {
  const rows = await sql<EventRow>(
    `select id, title, event_year, event_month, event_day, calendar_type, is_leap_month
     from family_events
     where owner_sub = $1 and stage = $2
     order by title asc, created_at asc`,
    [ownerSub, stage],
  );
  return rows.map(mapEvent);
}
