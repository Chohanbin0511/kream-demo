"use client";

import Link from "next/link";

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
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">메뉴를 골라 주세요</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {ownerId} 아이디로 들어왔습니다. 캘린더와 롤링페이퍼 중에서 볼 화면을 고르면 됩니다.
        </p>
      </header>
      <div className="grid gap-3">
        <Link href="/calendar" className="menu-choice">
          <strong>캘린더</strong>
          <span>생일과 기념일, 만 나이와 남은 날을 봅니다.</span>
        </Link>
        <Link href="/rolling" className="menu-choice">
          <strong>롤링페이퍼</strong>
          <span>도착한 편지를 모아 보고, 작성 링크를 공유합니다.</span>
        </Link>
      </div>
    </main>
  );
}
