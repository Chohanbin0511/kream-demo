import { sql } from "./db";
import {
  decryptRecord,
  encryptRecord,
  ensureEncryptedRecords,
  ownerLookupKey,
} from "./record-crypto";
import type { CalendarType, FamilyEvent, FamilyMember, MemberKind } from "./types";

type MemberSecret = {
  name: string;
  kind: MemberKind;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

type EventSecret = {
  title: string;
  eventYear: number | null;
  eventMonth: number;
  eventDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

type MemberRow = {
  id: string;
  secret: string | null;
};

type EventRow = {
  id: string;
  secret: string | null;
};

async function mapMember(row: MemberRow): Promise<FamilyMember> {
  if (!row.secret) throw new Error("family member is missing encrypted data");
  const secret = await decryptRecord<MemberSecret>(`member:${row.id}`, row.secret);
  return { id: row.id, ...secret };
}

async function mapEvent(row: EventRow): Promise<FamilyEvent> {
  if (!row.secret) throw new Error("family event is missing encrypted data");
  const secret = await decryptRecord<EventSecret>(`event:${row.id}`, row.secret);
  return { id: row.id, ...secret };
}

export async function listMembers(ownerSub: string, stage: string): Promise<FamilyMember[]> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<MemberRow>(
    `select id, secret
     from family_members
     where owner_sub = $1 and stage = $2
     order by created_at asc`,
    [ownerKey, stage],
  );
  const members = await Promise.all(rows.map(mapMember));
  return members.sort((left, right) => left.name.localeCompare(right.name, "ko"));
}

export async function countMembers(ownerSub: string, stage: string): Promise<number> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from family_members where owner_sub = $1 and stage = $2`,
    [ownerKey, stage],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function insertMember(
  ownerSub: string,
  stage: string,
  member: Omit<FamilyMember, "id">,
): Promise<FamilyMember> {
  await ensureEncryptedRecords();
  const id = crypto.randomUUID();
  const ownerKey = await ownerLookupKey(ownerSub);
  const secret = await encryptRecord(`member:${id}`, member);
  const rows = await sql<MemberRow>(
    `insert into family_members (
       id, owner_sub, stage, name, kind, birth_year, birth_month, birth_day,
       calendar_type, is_leap_month, secret
     ) values ($1,$2,$3,'','encrypted',0,0,0,'encrypted',false,$4)
     returning id, secret`,
    [id, ownerKey, stage, secret],
  );
  return mapMember(rows[0]);
}

export async function updateMember(
  ownerSub: string,
  stage: string,
  id: string,
  member: Omit<FamilyMember, "id">,
): Promise<FamilyMember | null> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const secret = await encryptRecord(`member:${id}`, member);
  const rows = await sql<MemberRow>(
    `update family_members
     set secret = $4, name = '', kind = 'encrypted', birth_year = 0, birth_month = 0,
         birth_day = 0, calendar_type = 'encrypted', is_leap_month = false
     where id = $1 and owner_sub = $2 and stage = $3
     returning id, secret`,
    [id, ownerKey, stage, secret],
  );
  return rows[0] ? mapMember(rows[0]) : null;
}

export async function deleteMember(ownerSub: string, stage: string, id: string): Promise<boolean> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<{ id: string }>(
    `delete from family_members where id = $1 and owner_sub = $2 and stage = $3 returning id`,
    [id, ownerKey, stage],
  );
  return rows.length > 0;
}

export async function listEvents(ownerSub: string, stage: string): Promise<FamilyEvent[]> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<EventRow>(
    `select id, secret
     from family_events
     where owner_sub = $1 and stage = $2
     order by created_at asc`,
    [ownerKey, stage],
  );
  const events = await Promise.all(rows.map(mapEvent));
  return events.sort((left, right) => left.title.localeCompare(right.title, "ko"));
}

export async function countEvents(ownerSub: string, stage: string): Promise<number> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from family_events where owner_sub = $1 and stage = $2`,
    [ownerKey, stage],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function insertEvent(
  ownerSub: string,
  stage: string,
  event: Omit<FamilyEvent, "id">,
): Promise<FamilyEvent> {
  await ensureEncryptedRecords();
  const id = crypto.randomUUID();
  const ownerKey = await ownerLookupKey(ownerSub);
  const secret = await encryptRecord(`event:${id}`, event);
  const rows = await sql<EventRow>(
    `insert into family_events (
       id, owner_sub, stage, title, event_year, event_month, event_day,
       calendar_type, is_leap_month, secret
     ) values ($1,$2,$3,'',null,0,0,'encrypted',false,$4)
     returning id, secret`,
    [id, ownerKey, stage, secret],
  );
  return mapEvent(rows[0]);
}

export async function updateEvent(
  ownerSub: string,
  stage: string,
  id: string,
  event: Omit<FamilyEvent, "id">,
): Promise<FamilyEvent | null> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const secret = await encryptRecord(`event:${id}`, event);
  const rows = await sql<EventRow>(
    `update family_events
     set secret = $4, title = '', event_year = null, event_month = 0, event_day = 0,
         calendar_type = 'encrypted', is_leap_month = false
     where id = $1 and owner_sub = $2 and stage = $3
     returning id, secret`,
    [id, ownerKey, stage, secret],
  );
  return rows[0] ? mapEvent(rows[0]) : null;
}

export async function deleteEvent(ownerSub: string, stage: string, id: string): Promise<boolean> {
  await ensureEncryptedRecords();
  const ownerKey = await ownerLookupKey(ownerSub);
  const rows = await sql<{ id: string }>(
    `delete from family_events where id = $1 and owner_sub = $2 and stage = $3 returning id`,
    [id, ownerKey, stage],
  );
  return rows.length > 0;
}
