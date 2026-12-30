"use client";

import Link from "next/link";
import { AppNav } from "@/components/AppNav";
import {
  activitiesForDate,
  nightNoteForDate,
  promptForDate,
  seasonNote,
  weekendPlanForDate,
} from "@/lib/content";
import { daysBetween, formatDday, formatSolarLabel, occurrenceDate, todayInSeoul } from "@/lib/calendar";
import type { CalendarOccurrence } from "@/lib/types";

export function TodayBoard({
  ownerId,
  upcoming,
}: {
  ownerId: string;
  upcoming: CalendarOccurrence[];
}) {
  const today = todayInSeoul();
  const next = upcoming[0];
  const activities = activitiesForDate(today, 3);

  return (
    <main className="page">
      <AppNav />
      <header className="mb-6">
        <p className="kicker">{formatSolarLabel(today)}</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">오늘 해볼 것</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {ownerId} 아이디로 오늘 질문, 가까운 일정, 짧은 활동을 모아 두었습니다.
        </p>
      </header>

      <section className="panel mb-4 p-5">
        <p className="kicker">오늘의 질문</p>
        <h2 className="mt-1 mb-0 text-2xl font-semibold tracking-[-0.03em]">{promptForDate(today)}</h2>
        <p className="mt-3 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          작성 화면에서 이 질문에 답하거나, 가족에게 링크를 보내 답을 받아 보세요.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/write/${ownerId}?prompt=today`} className="primary-btn">
            이 질문에 답하기
          </Link>
          <Link href="/rolling" className="ghost-btn">
            받은 메시지 보기
          </Link>
        </div>
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">가까운 일정</p>
        {next ? (
          <>
            <h2 className="mt-1 mb-0 text-2xl font-semibold tracking-[-0.03em]">{next.title}</h2>
            <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
              {formatSolarLabel(occurrenceDate(next))} · {formatDday(daysBetween(today, occurrenceDate(next)))}
            </p>
            <p className="mt-3 mb-0 text-[15px] leading-6">{next.subtitle}</p>
          </>
        ) : (
          <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
            아직 적어 둔 생일이나 기념일이 없습니다. 캘린더에서 가족을 추가해 주세요.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/calendar" className="ghost-btn">
            캘린더 열기
          </Link>
          {next?.kind === "birthday" && daysBetween(today, occurrenceDate(next)) <= 14 ? (
            <Link href={`/write/${ownerId}?occasion=${encodeURIComponent("생일")}`} className="ghost-btn">
              생일 메시지 준비
            </Link>
          ) : null}
        </div>
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">오늘의 활동</p>
        <p className="mt-1 mb-4 text-[15px] leading-6 text-[var(--muted)]">{seasonNote(today.month)}</p>
        <ul className="m-0 grid list-none gap-3 p-0">
          {activities.map((activity) => (
            <li key={activity.title} className="rounded-[18px] bg-[#f5f5f7] px-4 py-3">
              <strong className="block text-[17px]">{activity.title}</strong>
              <span className="mt-1 block text-sm leading-6 text-[var(--muted)]">{activity.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">이번 주말</p>
        <p className="mt-1 mb-0 text-[17px] leading-7">{weekendPlanForDate(today)}</p>
      </section>

      <section className="panel p-5">
        <p className="kicker">밤 인사</p>
        <p className="mt-1 mb-0 text-[17px] leading-7">{nightNoteForDate(today)}</p>
      </section>
    </main>
  );
}
