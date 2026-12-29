"use client";

import { useMemo, useState } from "react";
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
import type { CalendarOccurrence, FamilyEvent, FamilyMember } from "@/lib/types";

function occurrenceDday(item: CalendarOccurrence, today: ReturnType<typeof todayInSeoul>): string {
  return formatDday(daysBetween(today, occurrenceDate(item)));
}

export default function FamilyCalendarApp({
  initialMembers,
  initialEvents,
}: {
  initialMembers: FamilyMember[];
  initialEvents: FamilyEvent[];
}) {
  const today = todayInSeoul();
  const [year, setYear] = useState(today.year);
  const [month, setMonth] = useState(today.month);
  const [selectedDay, setSelectedDay] = useState(today.day);
  const [showCalendar, setShowCalendar] = useState(false);
  const members = initialMembers;
  const events = initialEvents;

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

  return (
    <main className="page">
      <header className="mb-8">
        <p className="kicker">{formatSolarLabel(today)}</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">우리 가족</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          가족 생일과 기념일, 만 나이와 남은 날을 보여 줍니다.
        </p>
      </header>

      <section className="mb-10">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="m-0 text-xl font-semibold">다음 일정</h2>
          <span className="text-sm text-[var(--muted)]">
            {nextItemsWithinMonth ? `30일 안 · ${nextItems.length}건` : `${nextItems.length}건`}
          </span>
        </div>
        {nextItems.length === 0 ? (
          <p className="m-0 text-[18px] leading-7">
            {members.length === 0 && events.length === 0
              ? "아직 적어 둔 생일이나 기념일이 없습니다."
              : `${today.year}년과 ${today.year + 1}년에 다가오는 날이 없습니다.`}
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
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-10">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="m-0 text-xl font-semibold">다가오는 날</h2>
          <span className="text-sm text-[var(--muted)]">
            {today.year}·{today.year + 1} · {upcoming.length}건
          </span>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">표시할 일정이 없습니다.</p>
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

      <section className="mb-10">
        <h2 className="mb-2 text-xl font-semibold">가족</h2>
        {members.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">등록된 가족이 없습니다.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {members.map((member) => {
              const age = currentManAge(member, today);
              return (
                <li key={member.id} className="row">
                  <div className="pt-1 text-sm text-[var(--muted)]">
                    {member.kind === "dog" ? "강아지" : "사람"}
                  </div>
                  <div>
                    <div className="text-[18px] font-medium">{member.name}</div>
                    <div className="mt-1 text-[15px]">
                      {age === null ? "나이 계산 불가" : `만 ${age}세`}
                      {" · "}
                      {member.calendarType === "lunar" ? "음력" : "양력"}
                      {member.isLeapMonth ? " 윤달" : ""} {member.birthYear}년 {member.birthMonth}월{" "}
                      {member.birthDay}일
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {events.length > 0 ? (
        <section className="mb-10">
          <h2 className="mb-2 text-xl font-semibold">기념일</h2>
          <ul className="m-0 list-none p-0">
            {events.map((item) => (
              <li key={item.id} className="row">
                <div className="pt-1 text-sm text-[var(--muted)]">기념일</div>
                <div>
                  <div className="text-[18px] font-medium">{item.title}</div>
                  <div className="mt-1 text-[15px]">
                    {item.calendarType === "lunar" ? "음력" : "양력"}
                    {item.isLeapMonth ? " 윤달" : ""} {item.eventMonth}월 {item.eventDay}일
                    {item.eventYear ? ` · ${item.eventYear}년부터` : ""}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <button type="button" className="plain-btn" onClick={() => setShowCalendar((value) => !value)}>
          {showCalendar ? "달력 접기" : "달력으로 보기"}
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
                <p className="text-sm text-[var(--muted)]">이 날에는 등록된 기념일이 없습니다.</p>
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
    </main>
  );
}
