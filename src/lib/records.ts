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

export async function countMembers(ownerSub: string, stage: string): Promise<number> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from family_members where owner_sub = $1 and stage = $2`,
    [ownerSub, stage],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function insertMember(
  ownerSub: string,
  stage: string,
  member: Omit<FamilyMember, "id">,
): Promise<FamilyMember> {
  const id = crypto.randomUUID();
  const rows = await sql<MemberRow>(
    `insert into family_members (
       id, owner_sub, stage, name, kind, birth_year, birth_month, birth_day, calendar_type, is_leap_month
     ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     returning id, name, kind, birth_year, birth_month, birth_day, calendar_type, is_leap_month`,
    [
      id,
      ownerSub,
      stage,
      member.name,
      member.kind,
      member.birthYear,
      member.birthMonth,
      member.birthDay,
      member.calendarType,
      member.isLeapMonth,
    ],
  );
  return mapMember(rows[0]);
}

export async function updateMember(
  ownerSub: string,
  stage: string,
  id: string,
  member: Omit<FamilyMember, "id">,
): Promise<FamilyMember | null> {
  const rows = await sql<MemberRow>(
    `update family_members
     set name = $4, kind = $5, birth_year = $6, birth_month = $7, birth_day = $8,
         calendar_type = $9, is_leap_month = $10
     where id = $1 and owner_sub = $2 and stage = $3
     returning id, name, kind, birth_year, birth_month, birth_day, calendar_type, is_leap_month`,
    [
      id,
      ownerSub,
      stage,
      member.name,
      member.kind,
      member.birthYear,
      member.birthMonth,
      member.birthDay,
      member.calendarType,
      member.isLeapMonth,
    ],
  );
  return rows[0] ? mapMember(rows[0]) : null;
}

export async function deleteMember(ownerSub: string, stage: string, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `delete from family_members where id = $1 and owner_sub = $2 and stage = $3 returning id`,
    [id, ownerSub, stage],
  );
  return rows.length > 0;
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

export async function countEvents(ownerSub: string, stage: string): Promise<number> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from family_events where owner_sub = $1 and stage = $2`,
    [ownerSub, stage],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function insertEvent(
  ownerSub: string,
  stage: string,
  event: Omit<FamilyEvent, "id">,
): Promise<FamilyEvent> {
  const id = crypto.randomUUID();
  const rows = await sql<EventRow>(
    `insert into family_events (
       id, owner_sub, stage, title, event_year, event_month, event_day, calendar_type, is_leap_month
     ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     returning id, title, event_year, event_month, event_day, calendar_type, is_leap_month`,
    [
      id,
      ownerSub,
      stage,
      event.title,
      event.eventYear,
      event.eventMonth,
      event.eventDay,
      event.calendarType,
      event.isLeapMonth,
    ],
  );
  return mapEvent(rows[0]);
}

export async function updateEvent(
  ownerSub: string,
  stage: string,
  id: string,
  event: Omit<FamilyEvent, "id">,
): Promise<FamilyEvent | null> {
  const rows = await sql<EventRow>(
    `update family_events
     set title = $4, event_year = $5, event_month = $6, event_day = $7,
         calendar_type = $8, is_leap_month = $9
     where id = $1 and owner_sub = $2 and stage = $3
     returning id, title, event_year, event_month, event_day, calendar_type, is_leap_month`,
    [
      id,
      ownerSub,
      stage,
      event.title,
      event.eventYear,
      event.eventMonth,
      event.eventDay,
      event.calendarType,
      event.isLeapMonth,
    ],
  );
  return rows[0] ? mapEvent(rows[0]) : null;
}

export async function deleteEvent(ownerSub: string, stage: string, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `delete from family_events where id = $1 and owner_sub = $2 and stage = $3 returning id`,
    [id, ownerSub, stage],
  );
  return rows.length > 0;
}
