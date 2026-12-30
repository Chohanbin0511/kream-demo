"use client";

import Link from "next/link";

const choices = [
  { href: "/calendar", title: "캘린더", detail: "생일과 기념일, 만 나이와 남은 날을 봅니다." },
  { href: "/rolling", title: "롤링페이퍼", detail: "받은 메시지를 보고, 작성 링크를 공유합니다." },
  { href: "/today", title: "오늘 해볼 것", detail: "오늘의 질문, 가까운 일정, 짧은 활동을 봅니다." },
  { href: "/play", title: "같이 놀기", detail: "메시지 뽑기, 가족 퀴즈, 오늘의 미션을 합니다." },
  { href: "/ideas", title: "해볼 거리", detail: "활동, 주말 코스, 밤 문장을 모아 봅니다." },
] as const;

export function HomeMenu({ ownerId }: { ownerId: string }) {
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <main className="page">
      <header className="mb-8">
        <div className="mb-2 flex items-start justify-between gap-3">
          <p className="kicker m-0">우리 가족</p>
          <button type="button" className="plain-btn" onClick={() => void logout()}>
            나가기
          </button>
        </div>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">어디로 갈까요</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {ownerId} 아이디로 들어왔습니다. 캘린더와 롤링페이퍼뿐 아니라 오늘 해볼 콘텐츠도 골라 볼 수 있습니다.
        </p>
      </header>
      <div className="grid gap-3">
        {choices.map((choice) => (
          <Link key={choice.href} href={choice.href} className="menu-choice">
            <strong>{choice.title}</strong>
            <span>{choice.detail}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
