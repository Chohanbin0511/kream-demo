"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  buildOccurrences,
  formatSolarLabel,
  monthGrid,
  solarKey,
  todayInSeoul,
  upcomingOccurrences,
  weekdayLabels,
} from "@/lib/calendar";
import type {
  CalendarOccurrence,
  CalendarType,
  FamilyEvent,
  FamilyMember,
  MemberKind,
} from "@/lib/types";

type CalendarPayload = {
  members: FamilyMember[];
  events: FamilyEvent[];
  viewerName: string;
  simulated: boolean;
};

type MemberFormState = {
  name: string;
  kind: MemberKind;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

type EventFormState = {
  title: string;
  eventYear: string;
  eventMonth: string;
  eventDay: string;
  calendarType: CalendarType;
  isLeapMonth: boolean;
};

const emptyMemberForm = (): MemberFormState => ({
  name: "",
  kind: "person",
  birthYear: "1990",
  birthMonth: "1",
  birthDay: "1",
  calendarType: "solar",
  isLeapMonth: false,
});

const emptyEventForm = (): EventFormState => ({
  title: "",
  eventYear: "",
  eventMonth: "1",
  eventDay: "1",
  calendarType: "solar",
  isLeapMonth: false,
});

async function readError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  return data?.error ?? "요청을 처리하지 못했습니다.";
}

export default function FamilyCalendarApp({
  initialMembers,
  initialEvents,
  viewerName,
  simulated,
}: {
  initialMembers: FamilyMember[];
  initialEvents: FamilyEvent[];
  viewerName: string;
  simulated: boolean;
}) {
  const today = todayInSeoul();
  const [year, setYear] = useState(today.year);
  const [month, setMonth] = useState(today.month);
  const [selectedDay, setSelectedDay] = useState(today.day);
  const [members, setMembers] = useState<FamilyMember[]>(initialMembers);
  const [events, setEvents] = useState<FamilyEvent[]>(initialEvents);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [memberForm, setMemberForm] = useState<MemberFormState>(emptyMemberForm);
  const [eventForm, setEventForm] = useState<EventFormState>(emptyEventForm);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadCalendar() {
    setLoading(true);
    try {
      const response = await fetch("/api/calendar", { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const data = (await response.json()) as CalendarPayload;
      setMembers(data.members);
      setEvents(data.events);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "달력을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  const occurrences = useMemo(
    () => buildOccurrences(members, events, year),
    [members, events, year],
  );
  const upcoming = useMemo(
    () => upcomingOccurrences(members, events, today, 365),
    [members, events, today],
  );
  const selectedOccurrences = occurrences.filter(
    (item) => item.solarMonth === month && item.solarDay === selectedDay,
  );
  const cells = monthGrid(year, month);

  function shiftMonth(delta: number) {
    const next = new Date(year, month - 1 + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth() + 1;
    if (nextYear < 1900 || nextYear > 2050) return;
    setYear(nextYear);
    setMonth(nextMonth);
    setSelectedDay(1);
  }

  async function submitMember(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: memberForm.name,
      kind: memberForm.kind,
      birthYear: Number(memberForm.birthYear),
      birthMonth: Number(memberForm.birthMonth),
      birthDay: Number(memberForm.birthDay),
      calendarType: memberForm.calendarType,
      isLeapMonth: memberForm.isLeapMonth,
    };
    try {
      const response = await fetch(
        editingMemberId ? `/api/members/${editingMemberId}` : "/api/members",
        {
          method: editingMemberId ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      setMemberForm(emptyMemberForm());
      setEditingMemberId(null);
      await loadCalendar();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "가족 정보를 저장하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function submitEvent(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      title: eventForm.title,
      eventYear: eventForm.eventYear.trim() === "" ? null : Number(eventForm.eventYear),
      eventMonth: Number(eventForm.eventMonth),
      eventDay: Number(eventForm.eventDay),
      calendarType: eventForm.calendarType,
      isLeapMonth: eventForm.isLeapMonth,
    };
    try {
      const response = await fetch(editingEventId ? `/api/events/${editingEventId}` : "/api/events", {
        method: editingEventId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await readError(response));
      setEventForm(emptyEventForm());
      setEditingEventId(null);
      await loadCalendar();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "기념일을 저장하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMember(id: string) {
    setError("");
    const response = await fetch(`/api/members/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    if (editingMemberId === id) {
      setEditingMemberId(null);
      setMemberForm(emptyMemberForm());
    }
    await loadCalendar();
  }

  async function removeEvent(id: string) {
    setError("");
    const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    if (editingEventId === id) {
      setEditingEventId(null);
      setEventForm(emptyEventForm());
    }
    await loadCalendar();
  }

  function startEditMember(member: FamilyMember) {
    setEditingMemberId(member.id);
    setMemberForm({
      name: member.name,
      kind: member.kind,
      birthYear: String(member.birthYear),
      birthMonth: String(member.birthMonth),
      birthDay: String(member.birthDay),
      calendarType: member.calendarType,
      isLeapMonth: member.isLeapMonth,
    });
  }

  function startEditEvent(item: FamilyEvent) {
    setEditingEventId(item.id);
    setEventForm({
      title: item.title,
      eventYear: item.eventYear ? String(item.eventYear) : "",
      eventMonth: String(item.eventMonth),
      eventDay: String(item.eventDay),
      calendarType: item.calendarType,
      isLeapMonth: item.isLeapMonth,
    });
  }

  return (
    <div className="calendar-shell">
      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-sm tracking-[0.18em] text-[var(--ink-soft)]">FAMILY DAYS</p>
          <h1
            className="text-4xl leading-tight md:text-5xl"
            style={{ fontFamily: "var(--font-serif), serif" }}
          >
            우리 가족 기념일 달력
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[var(--ink-soft)]">
            사람과 강아지 생일을 양력 또는 음력으로 적어 두면, 달력이 올해의 양력 날짜로 옮겨
            보여 줍니다. 결혼기념일 같은 다른 기념일도 함께 적을 수 있습니다.
          </p>
        </div>
        <div className="paper-card px-4 py-3 text-sm text-[var(--ink-soft)]">
          <div>오늘은 {formatSolarLabel(today)}</div>
          {viewerName ? <div className="mt-1">기록 주인: {viewerName}</div> : null}
          {simulated ? <div className="mt-1">로컬 미리보기용 임시 사용자입니다.</div> : null}
        </div>
      </header>

      {error ? (
        <div className="mb-4 rounded-2xl border border-[#e2b2a4] bg-[#fff1ec] px-4 py-3 text-sm text-[var(--persimmon-deep)]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.9fr)]">
        <section className="paper-card p-4 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-3 py-2 text-sm"
              onClick={() => shiftMonth(-1)}
            >
              이전 달
            </button>
            <h2 className="text-2xl" style={{ fontFamily: "var(--font-serif), serif" }}>
              {year}년 {month}월
            </h2>
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-3 py-2 text-sm"
              onClick={() => shiftMonth(1)}
            >
              다음 달
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs text-[var(--ink-soft)]">
            {weekdayLabels().map((label) => (
              <div key={label} className="py-1">
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, index) => {
              if (!cell) return <div key={`empty-${index}`} className="min-h-24 rounded-2xl" />;
              const dayItems = occurrences.filter(
                (item) => item.solarMonth === cell.month && item.solarDay === cell.day,
              );
              const isToday =
                cell.year === today.year && cell.month === today.month && cell.day === today.day;
              const isSelected = cell.day === selectedDay;
              return (
                <button
                  key={solarKey(cell.year, cell.month, cell.day)}
                  type="button"
                  onClick={() => setSelectedDay(cell.day)}
                  className={`min-h-24 rounded-2xl border p-2 text-left transition ${
                    isSelected
                      ? "border-[var(--persimmon)] bg-[#fff4ec]"
                      : "border-transparent bg-[#f8f1e6] hover:border-[var(--line)]"
                  }`}
                  style={isToday ? { background: "var(--today)" } : undefined}
                >
                  <div className="mb-1 text-sm font-medium">{cell.day}</div>
                  <div className="flex flex-col gap-1">
                    {dayItems.slice(0, 3).map((item) => (
                      <OccurrenceChip key={item.id} item={item} />
                    ))}
                    {dayItems.length > 3 ? (
                      <span className="text-[11px] text-[var(--ink-soft)]">+{dayItems.length - 3}</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl bg-[#f8f1e6] p-4">
            <h3 className="mb-3 text-lg" style={{ fontFamily: "var(--font-serif), serif" }}>
              {month}월 {selectedDay}일
            </h3>
            {selectedOccurrences.length === 0 ? (
              <p className="text-sm text-[var(--ink-soft)]">이 날에는 등록된 기념일이 없습니다.</p>
            ) : (
              <ul className="space-y-2">
                {selectedOccurrences.map((item) => (
                  <li key={item.id} className="rounded-xl bg-white px-3 py-2">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-[var(--ink-soft)]">{item.subtitle}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="flex flex-col gap-5">
          <section className="paper-card p-4 md:p-5">
            <h2 className="mb-3 text-xl" style={{ fontFamily: "var(--font-serif), serif" }}>
              다가오는 날
            </h2>
            {loading ? (
              <p className="text-sm text-[var(--ink-soft)]">달력을 불러오는 중입니다.</p>
            ) : upcoming.length === 0 ? (
              <p className="text-sm text-[var(--ink-soft)]">
                {members.length === 0 && events.length === 0
                  ? "아직 등록된 생일이나 기념일이 없습니다. 아래에서 가족을 추가해 주세요."
                  : "앞으로 1년 안에 다가오는 기념일이 없습니다."}
              </p>
            ) : (
              <ul className="space-y-2">
                {upcoming.slice(0, 8).map((item) => (
                  <li key={item.id} className="rounded-xl bg-[#f8f1e6] px-3 py-2">
                    <div className="text-xs text-[var(--ink-soft)]">
                      {item.solarMonth}월 {item.solarDay}일
                    </div>
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-[var(--ink-soft)]">{item.subtitle}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="paper-card p-4 md:p-5">
            <h2 className="mb-3 text-xl" style={{ fontFamily: "var(--font-serif), serif" }}>
              {editingMemberId ? "가족 정보 수정" : "가족 추가"}
            </h2>
            <form className="space-y-3" onSubmit={submitMember}>
              <label className="block text-sm">
                이름
                <input
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2"
                  value={memberForm.name}
                  onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })}
                  placeholder="예: 엄마, 초코"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Choice
                  label="사람"
                  active={memberForm.kind === "person"}
                  onClick={() => setMemberForm({ ...memberForm, kind: "person" })}
                />
                <Choice
                  label="강아지"
                  active={memberForm.kind === "dog"}
                  onClick={() => setMemberForm({ ...memberForm, kind: "dog" })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Choice
                  label="양력 생일"
                  active={memberForm.calendarType === "solar"}
                  onClick={() =>
                    setMemberForm({ ...memberForm, calendarType: "solar", isLeapMonth: false })
                  }
                />
                <Choice
                  label="음력 생일"
                  active={memberForm.calendarType === "lunar"}
                  onClick={() => setMemberForm({ ...memberForm, calendarType: "lunar" })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <NumberField
                  label="년"
                  value={memberForm.birthYear}
                  onChange={(value) => setMemberForm({ ...memberForm, birthYear: value })}
                />
                <NumberField
                  label="월"
                  value={memberForm.birthMonth}
                  onChange={(value) => setMemberForm({ ...memberForm, birthMonth: value })}
                />
                <NumberField
                  label="일"
                  value={memberForm.birthDay}
                  onChange={(value) => setMemberForm({ ...memberForm, birthDay: value })}
                />
              </div>
              {memberForm.calendarType === "lunar" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={memberForm.isLeapMonth}
                    onChange={(event) =>
                      setMemberForm({ ...memberForm, isLeapMonth: event.target.checked })
                    }
                  />
                  윤달 생일
                </label>
              ) : null}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[var(--persimmon)] px-4 py-2 text-white"
                >
                  {editingMemberId ? "수정 저장" : "가족 저장"}
                </button>
                {editingMemberId ? (
                  <button
                    type="button"
                    className="rounded-full border border-[var(--line)] px-4 py-2"
                    onClick={() => {
                      setEditingMemberId(null);
                      setMemberForm(emptyMemberForm());
                    }}
                  >
                    취소
                  </button>
                ) : null}
              </div>
            </form>

            <ul className="mt-4 space-y-2">
              {members.map((member) => (
                <li key={member.id} className="rounded-xl bg-[#f8f1e6] px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">{member.name}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <span className={`chip ${member.kind === "dog" ? "chip-dog" : "chip-person"}`}>
                          {member.kind === "dog" ? "강아지" : "사람"}
                        </span>
                        <span className="chip chip-lunar">
                          {member.calendarType === "lunar" ? "음력" : "양력"}
                          {member.isLeapMonth ? " 윤달" : ""} {member.birthYear}.{member.birthMonth}.
                          {member.birthDay}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 text-sm">
                      <button type="button" onClick={() => startEditMember(member)}>
                        수정
                      </button>
                      <button type="button" onClick={() => void removeMember(member.id)}>
                        삭제
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="paper-card p-4 md:p-5">
            <h2 className="mb-3 text-xl" style={{ fontFamily: "var(--font-serif), serif" }}>
              {editingEventId ? "기념일 수정" : "기념일 추가"}
            </h2>
            <form className="space-y-3" onSubmit={submitEvent}>
              <label className="block text-sm">
                기념일 이름
                <input
                  className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2"
                  value={eventForm.title}
                  onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })}
                  placeholder="예: 결혼기념일, 처음 만난 날"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Choice
                  label="양력"
                  active={eventForm.calendarType === "solar"}
                  onClick={() =>
                    setEventForm({ ...eventForm, calendarType: "solar", isLeapMonth: false })
                  }
                />
                <Choice
                  label="음력"
                  active={eventForm.calendarType === "lunar"}
                  onClick={() => setEventForm({ ...eventForm, calendarType: "lunar" })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <NumberField
                  label="시작 연도"
                  value={eventForm.eventYear}
                  onChange={(value) => setEventForm({ ...eventForm, eventYear: value })}
                  optional
                />
                <NumberField
                  label="월"
                  value={eventForm.eventMonth}
                  onChange={(value) => setEventForm({ ...eventForm, eventMonth: value })}
                />
                <NumberField
                  label="일"
                  value={eventForm.eventDay}
                  onChange={(value) => setEventForm({ ...eventForm, eventDay: value })}
                />
              </div>
              {eventForm.calendarType === "lunar" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={eventForm.isLeapMonth}
                    onChange={(event) =>
                      setEventForm({ ...eventForm, isLeapMonth: event.target.checked })
                    }
                  />
                  윤달 기념일
                </label>
              ) : null}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[var(--ink)] px-4 py-2 text-white"
                >
                  {editingEventId ? "수정 저장" : "기념일 저장"}
                </button>
                {editingEventId ? (
                  <button
                    type="button"
                    className="rounded-full border border-[var(--line)] px-4 py-2"
                    onClick={() => {
                      setEditingEventId(null);
                      setEventForm(emptyEventForm());
                    }}
                  >
                    취소
                  </button>
                ) : null}
              </div>
            </form>
            <ul className="mt-4 space-y-2">
              {events.map((item) => (
                <li key={item.id} className="rounded-xl bg-[#f8f1e6] px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">{item.title}</div>
                      <div className="mt-1">
                        <span className="chip chip-event">
                          {item.calendarType === "lunar" ? "음력" : "양력"}
                          {item.isLeapMonth ? " 윤달" : ""} {item.eventMonth}월 {item.eventDay}일
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 text-sm">
                      <button type="button" onClick={() => startEditEvent(item)}>
                        수정
                      </button>
                      <button type="button" onClick={() => void removeEvent(item.id)}>
                        삭제
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function OccurrenceChip({ item }: { item: CalendarOccurrence }) {
  const className =
    item.kind === "anniversary"
      ? "chip-event"
      : item.memberKind === "dog"
        ? "chip-dog"
        : "chip-person";
  return <span className={`chip ${className} max-w-full truncate`}>{item.title}</span>;
}

function Choice({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-3 py-2 text-sm ${
        active
          ? "border-[var(--persimmon)] bg-[#fff1e8] text-[var(--persimmon-deep)]"
          : "border-[var(--line)] bg-white"
      }`}
    >
      {label}
    </button>
  );
}

function NumberField({
  label,
  value,
  onChange,
  optional = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        className="mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2"
        inputMode="numeric"
        value={value}
        placeholder={optional ? "선택" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
