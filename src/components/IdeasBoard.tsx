"use client";

import { useState } from "react";
import { AppNav } from "@/components/AppNav";
import {
  ACTIVITY_TAGS,
  IMPROVEMENTS,
  NIGHT_NOTES,
  WEEKEND_PLANS,
  activitiesForTag,
  type ActivityTag,
} from "@/lib/content";

export function IdeasBoard() {
  const [tag, setTag] = useState<ActivityTag>("전체");
  const activities = activitiesForTag(tag);

  return (
    <main className="page">
      <AppNav />
      <header className="mb-6">
        <p className="kicker">콘텐츠</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">해볼 거리</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          가족이 바로 해볼 수 있는 활동, 주말 코스, 밤에 읽기 좋은 문장을 모아 두었습니다.
        </p>
      </header>

      <section className="panel mb-4 p-5">
        <p className="kicker">활동</p>
        <div className="mt-3 mb-4 flex flex-wrap gap-2">
          {ACTIVITY_TAGS.map((item) => (
            <button key={item} type="button" className="chip" data-active={tag === item} onClick={() => setTag(item)}>
              {item}
            </button>
          ))}
        </div>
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
        <p className="kicker">주말 코스</p>
        <ul className="mt-3 mb-0 grid list-none gap-3 p-0">
          {WEEKEND_PLANS.map((plan) => (
            <li key={plan} className="rounded-[18px] bg-[#f5f5f7] px-4 py-3 text-[15px] leading-6">
              {plan}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel mb-4 p-5">
        <p className="kicker">밤 문장</p>
        <ul className="mt-3 mb-0 grid list-none gap-3 p-0">
          {NIGHT_NOTES.map((note) => (
            <li key={note} className="rounded-[18px] bg-[#f5f5f7] px-4 py-3 text-[15px] leading-6">
              {note}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-5">
        <p className="kicker">이번에 보완한 점</p>
        <ul className="mt-3 mb-0 grid list-none gap-3 p-0">
          {IMPROVEMENTS.map((item) => (
            <li key={item} className="text-[15px] leading-6 text-[var(--muted)]">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
