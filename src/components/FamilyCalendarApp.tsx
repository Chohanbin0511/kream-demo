"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import {
  buildOccurrences,
  currentManAge,
  daysBetween,
  formatDday,
  formatSolarLabel,
  monthGrid,
  occurrenceDate,
  nextScheduleOccurrences,
  occurrencesWithinDays,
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
  return data?.error ?? "요청을 처리하지 못했어요.";
}

function occurrenceDday(item: CalendarOccurrence, today: ReturnType<typeof todayInSeoul>): string {
  return formatDday(daysBetween(today, occurrenceDate(item)));
}

export default function FamilyCalendarApp({
  ownerId,
  initialMembers,
  initialEvents,
}: {
  ownerId: string;
  initialMembers: FamilyMember[];
  initialEvents: FamilyEvent[];
}) {
  const today = todayInSeoul();
  const [year, setYear] = useState(today.year);
  const [month, setMonth] = useState(today.month);
  const [selectedDay, setSelectedDay] = useState(today.day);
  const [members, setMembers] = useState<FamilyMember[]>(initialMembers);
  const [events, setEvents] = useState<FamilyEvent[]>(initialEvents);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showForms, setShowForms] = useState(initialMembers.length === 0);
  const [error, setError] = useState("");
  const [memberForm, setMemberForm] = useState<MemberFormState>(emptyMemberForm);
  const [eventForm, setEventForm] = useState<EventFormState>(emptyEventForm);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadCalendar() {
    try {
      const response = await fetch("/api/calendar", { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const data = (await response.json()) as CalendarPayload;
      setMembers(data.members);
      setEvents(data.events);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "기록을 불러오지 못했어요.");
    }
  }

  const occurrences = useMemo(
    () => buildOccurrences(members, events, year),
    [members, events, year],
  );
  const upcoming = useMemo(
    () => upcomingOccurrences(members, events, today),
    [members, events, today],
  );
  const nextItems = useMemo(
    () => nextScheduleOccurrences(upcoming, today, 30),
    [upcoming, today],
  );
  const nextItemsWithinMonth = occurrencesWithinDays(upcoming, today, 30).length > 0;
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
    try {
      const response = await fetch(
        editingMemberId ? `/api/members/${editingMemberId}` : "/api/members",
        {
          method: editingMemberId ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: memberForm.name,
            kind: memberForm.kind,
            birthYear: Number(memberForm.birthYear),
            birthMonth: Number(memberForm.birthMonth),
            birthDay: Number(memberForm.birthDay),
            calendarType: memberForm.calendarType,
            isLeapMonth: memberForm.isLeapMonth,
          }),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      setMemberForm(emptyMemberForm());
      setEditingMemberId(null);
      await loadCalendar();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "가족 정보를 저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  }

  async function submitEvent(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(editingEventId ? `/api/events/${editingEventId}` : "/api/events", {
        method: editingEventId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: eventForm.title,
          eventYear: eventForm.eventYear.trim() === "" ? null : Number(eventForm.eventYear),
          eventMonth: Number(eventForm.eventMonth),
          eventDay: Number(eventForm.eventDay),
          calendarType: eventForm.calendarType,
          isLeapMonth: eventForm.isLeapMonth,
        }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setEventForm(emptyEventForm());
      setEditingEventId(null);
      await loadCalendar();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "기념일을 저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMember(id: string) {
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

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  function startEditMember(member: FamilyMember) {
    setShowForms(true);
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
    setShowForms(true);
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
    <main className="page">
      <AppNav />
      <header className="mb-8">
        <div className="mb-2 flex items-start justify-between gap-3">
          <p className="kicker m-0">{formatSolarLabel(today)}</p>
          <button type="button" className="plain-btn" onClick={() => void logout()}>
            로그아웃
          </button>
        </div>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">생일과 기념일</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          생일과 기념일, 남은 날을 한눈에 봐요.
        </p>
      </header>

      {error ? <p className="mb-4 text-sm text-[var(--mark)]">{error}</p> : null}

      <section className="panel mb-4 p-5">
        <p className="kicker">오늘</p>
        <h2 className="mt-1 mb-2 text-xl font-semibold">오늘 해볼 것</h2>
        <p className="mt-0 mb-4 text-[15px] leading-6 text-[var(--muted)]">
          가까운 날이 있으면 오늘 화면에서 질문이랑 짧은 활동을 같이 볼 수 있어요.
        </p>
        <Link href="/today" className="ghost-btn">
          오늘 할 일 보기
        </Link>
      </section>

      <section className="panel mb-4 p-5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="m-0 text-xl font-semibold">다음 일정</h2>
          <span className="text-sm text-[var(--muted)]">
            {nextItemsWithinMonth ? `30일 안 · ${nextItems.length}건` : `${nextItems.length}건`}
          </span>
        </div>
        {nextItems.length === 0 ? (
          <p className="m-0 text-[18px] leading-7">
            {members.length === 0 && events.length === 0
              ? "아직 적어 둔 날이 없어요. 아래에서 가족을 추가해 보세요."
              : `${today.year}년과 ${today.year + 1}년에 다가오는 날이 없어요.`}
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {nextItems.map((item) => (
              <li key={item.id} className="row">
                <div className="dday pt-1 text-lg">{occurrenceDday(item, today)}</div>
                <div>
                  <div className="text-[18px] font-medium">{item.title}</div>
                  <div className="mt-1 text-[15px] leading-6">
                    {formatSolarLabel(occurrenceDate(item))}
                    {item.kind === "birthday" && item.manAge !== undefined
                      ? ` · 만 ${item.manAge}세`
                      : ""}
                  </div>
                  <div className="text-sm text-[var(--muted)]">{item.subtitle}</div>
                  {item.kind === "birthday" && daysBetween(today, occurrenceDate(item)) <= 14 ? (
                    <Link
                      href={`/write/${ownerId}?occasion=${encodeURIComponent("생일")}`}
                      className="plain-btn mt-2 inline-block no-underline"
                    >
                      생일 축하 쓰기
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel mb-4 p-5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="m-0 text-xl font-semibold">다가오는 날</h2>
          <span className="text-sm text-[var(--muted)]">
            {today.year}·{today.year + 1} · {upcoming.length}건
          </span>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">아직 보여 줄 날이 없어요.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {upcoming.map((item) => (
              <li key={item.id} className="row">
                <div className="dday pt-1 text-lg">{occurrenceDday(item, today)}</div>
                <div>
                  <div className="text-[18px] font-medium">{item.title}</div>
                  <div className="mt-1 text-[15px] leading-6">
                    {formatSolarLabel(occurrenceDate(item))}
                    {item.kind === "birthday" && item.manAge !== undefined
                      ? ` · 만 ${item.manAge}세`
                      : ""}
                  </div>
                  <div className="text-sm text-[var(--muted)]">{item.subtitle}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel mb-4 p-5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="m-0 text-xl font-semibold">가족</h2>
          <button type="button" className="plain-btn" onClick={() => setShowForms((value) => !value)}>
            {showForms ? "닫기" : "가족 추가하기"}
          </button>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">아직 가족이 없어요.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {members.map((member) => {
              const age = currentManAge(member, today);
              return (
                <li key={member.id} className="row">
                  <div className="pt-1 text-sm text-[var(--muted)]">
                    {member.kind === "dog" ? "강아지" : "사람"}
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[18px] font-medium">{member.name}</div>
                      <div className="mt-1 text-[15px]">
                        {age === null ? "나이 모름" : `만 ${age}세`}
                        {" · "}
                        {member.calendarType === "lunar" ? "음력" : "양력"}
                        {member.isLeapMonth ? " 윤달" : ""} {member.birthYear}년 {member.birthMonth}월{" "}
                        {member.birthDay}일
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-3 whitespace-nowrap text-sm">
                      <button type="button" onClick={() => startEditMember(member)}>
                        고치기
                      </button>
                      <button type="button" onClick={() => void removeMember(member.id)}>
                        지우기
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {events.length > 0 ? (
        <section className="panel mb-4 p-5">
          <h2 className="mb-2 text-xl font-semibold">기념일</h2>
          <ul className="m-0 list-none p-0">
            {events.map((item) => (
              <li key={item.id} className="row">
                <div className="pt-1 text-sm text-[var(--muted)]">기념일</div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[18px] font-medium">{item.title}</div>
                    <div className="mt-1 text-[15px]">
                      {item.calendarType === "lunar" ? "음력" : "양력"}
                      {item.isLeapMonth ? " 윤달" : ""} {item.eventMonth}월 {item.eventDay}일
                      {item.eventYear ? ` · ${item.eventYear}년부터` : ""}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-3 whitespace-nowrap text-sm">
                    <button type="button" onClick={() => startEditEvent(item)}>
                      고치기
                    </button>
                    <button type="button" onClick={() => void removeEvent(item.id)}>
                      지우기
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showForms ? (
        <section className="panel mb-4 p-5">
          <h2 className="mb-4 text-xl font-semibold">
            {editingMemberId ? "가족 정보 고치기" : "가족 추가하기"}
          </h2>
          <form className="space-y-4" onSubmit={submitMember}>
            <label className="block text-sm text-[var(--muted)]">
              이름
              <input
                className="field"
                value={memberForm.name}
                onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })}
                placeholder="예: 엄마, 초코"
              />
            </label>
            <div className="flex flex-wrap gap-2">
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
            <div className="grid grid-cols-3 gap-3">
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
              <button type="submit" disabled={saving} className="plain-btn" data-active="true">
                {editingMemberId ? "저장하기" : "가족 추가하기"}
              </button>
              {editingMemberId ? (
                <button
                  type="button"
                  className="plain-btn"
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

          <h2 className="mt-10 mb-4 text-xl font-semibold">
            {editingEventId ? "기념일 고치기" : "기념일 추가하기"}
          </h2>
          <form className="space-y-4" onSubmit={submitEvent}>
            <label className="block text-sm text-[var(--muted)]">
              기념일 이름
              <input
                className="field"
                value={eventForm.title}
                onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })}
                placeholder="예: 결혼기념일, 처음 만난 날"
              />
            </label>
            <div className="flex flex-wrap gap-2">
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
            <div className="grid grid-cols-3 gap-3">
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
              <button type="submit" disabled={saving} className="plain-btn" data-active="true">
                {editingEventId ? "저장하기" : "기념일 추가하기"}
              </button>
              {editingEventId ? (
                <button
                  type="button"
                  className="plain-btn"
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
        </section>
      ) : null}

      <section className="panel p-5">
        <button type="button" className="plain-btn" onClick={() => setShowCalendar((value) => !value)}>
          {showCalendar ? "달력 접기" : "달력 펼치기"}
        </button>
        {showCalendar ? (
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <button type="button" className="plain-btn" onClick={() => shiftMonth(-1)}>
                이전 달
              </button>
              <h2 className="m-0 text-lg font-semibold">
                {year}년 {month}월
              </h2>
              <button type="button" className="plain-btn" onClick={() => shiftMonth(1)}>
                다음 달
              </button>
            </div>
            <div className="grid grid-cols-7 text-center text-xs text-[var(--muted)]">
              {weekdayLabels().map((label) => (
                <div key={label} className="py-1">
                  {label}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((cell, index) => {
                if (!cell) return <div key={`empty-${index}`} className="min-h-[42px]" />;
                const dayItems = occurrences.filter(
                  (item) => item.solarMonth === cell.month && item.solarDay === cell.day,
                );
                return (
                  <button
                    key={solarKey(cell.year, cell.month, cell.day)}
                    type="button"
                    className="cal-cell"
                    data-today={
                      cell.year === today.year && cell.month === today.month && cell.day === today.day
                    }
                    data-selected={cell.day === selectedDay}
                    onClick={() => setSelectedDay(cell.day)}
                    aria-label={`${cell.year}년 ${cell.month}월 ${cell.day}일`}
                  >
                    <div className="text-sm">{cell.day}</div>
                    {dayItems.length > 0 ? (
                      <div className="text-[11px] text-[var(--mark)]">{dayItems.length}</div>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div className="mt-4">
              <h3 className="mt-0 mb-2 text-base font-semibold">
                {year}년 {month}월 {selectedDay}일
              </h3>
              {selectedOccurrences.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">이 날에는 적어 둔 기념일이 없어요.</p>
              ) : (
                <ul className="m-0 list-none p-0">
                  {selectedOccurrences.map((item) => (
                    <li key={item.id} className="border-t border-[var(--line)] py-2">
                      <div className="font-medium">{item.title}</div>
                      <div className="text-sm text-[var(--muted)]">{item.subtitle}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </section>
      <p className="mt-8 mb-0">
        <Link href="/security" className="text-sm text-[var(--muted)]">
          보안 점검 보기
        </Link>
        {" · "}
        <Link href="/newyear" className="text-sm text-[var(--muted)]">
          새해 폭죽
        </Link>
      </p>
    </main>
  );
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
    <button type="button" className="plain-btn" data-active={active} onClick={onClick}>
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
    <label className="block text-sm text-[var(--muted)]">
      {label}
      <input
        className="field"
        inputMode="numeric"
        value={value}
        placeholder={optional ? "선택" : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
