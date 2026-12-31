"use client";

import Link from "next/link";

const choices = [
  { href: "/calendar", title: "캘린더", detail: "다가오는 생일과 기념일을 먼저 봐요." },
  { href: "/rolling", title: "롤링페이퍼", detail: "받은 말을 다시 읽고, 링크를 보내요." },
  { href: "/today", title: "오늘 해볼 것", detail: "오늘의 질문과 가까운 일정을 같이 봐요." },
  { href: "/play", title: "같이 놀기", detail: "메시지 한 장, 생일 퀴즈, 짧은 미션." },
  { href: "/ideas", title: "해볼 거리", detail: "집에서, 밖에서, 밤에 할 거리를 골라요." },
  { href: "/newyear", title: "새해 덕담", detail: "폭죽이 터질 때마다 덕담이 나와요." },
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
          <p className="kicker m-0">오늘 한 장</p>
          <button type="button" className="plain-btn" onClick={() => void logout()}>
            로그아웃
          </button>
        </div>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">오늘은 뭐부터 할까요</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {ownerId}로 들어왔어요. 캘린더, 받은 메시지, 오늘 할 일 중에 골라 보세요.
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
