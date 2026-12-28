export type MemberKind = "person" | "dog";
export type CalendarType = "solar" | "lunar";

export type FamilyMember = {
  id: string;
  name: string;
  kind: MemberKind;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

export type FamilyEvent = {
  id: string;
  title: string;
  eventYear: number | null;
  eventMonth: number;
  eventDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

export type OccurrenceKind = "birthday" | "anniversary";

export type CalendarOccurrence = {
  id: string;
  sourceId: string;
  kind: OccurrenceKind;
  title: string;
  subtitle: string;
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
  originalMonth: number;
  originalDay: number;
  memberKind?: MemberKind;
  turningAge?: number;
};

export type MemberInput = {
  name: string;
  kind: MemberKind;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

export type EventInput = {
  title: string;
  eventYear: number | null;
  eventMonth: number;
  eventDay: number;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};
