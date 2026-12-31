"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type GateMode = "login" | "register";

export default function PasswordGate() {
  const router = useRouter();
  const [mode, setMode] = useState<GateMode>("login");
  const [calendarId, setCalendarId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ calendarId, password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "들어가지 못했어요. 다시 시도해 주세요.");
      router.push("/");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "들어가지 못했어요. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <header className="mb-8">
        <p className="kicker">오늘 한 장</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">
          {mode === "register" ? "처음이면 여기서 시작해요" : "오늘 한 장 들어와요"}
        </h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {mode === "register"
            ? "아이디를 만들면 나만의 캘린더와 롤링페이퍼가 생겨요. 비밀번호는 만들 때 정한 걸로 들어오면 돼요."
            : "아이디와 비밀번호만 넣으면 캘린더와 받은 메시지가 열려요."}
        </p>
      </header>
      <div className="mb-5 flex gap-2">
        <button
          type="button"
          className="plain-btn"
          data-active={mode === "login"}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          로그인
        </button>
        <button
          type="button"
          className="plain-btn"
          data-active={mode === "register"}
          onClick={() => {
            setMode("register");
            setError("");
          }}
        >
          처음이에요
        </button>
      </div>
      <form className="panel space-y-4 p-5" onSubmit={submit}>
        <label className="block text-sm text-[var(--muted)]">
          아이디
          <input
            className="field"
            autoComplete="username"
            value={calendarId}
            onChange={(event) => setCalendarId(event.target.value)}
            placeholder="아이디를 적어 주세요"
          />
          <span className="mt-2 block text-sm">영문, 숫자, 밑줄로 3자 이상이면 돼요.</span>
        </label>
        <label className="block text-sm text-[var(--muted)]">
          비밀번호
          <input
            className="field"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={mode === "register" ? "4자 이상 적어 주세요" : "비밀번호를 적어 주세요"}
          />
        </label>
        {error ? <p className="m-0 text-sm text-[var(--mark)]">{error}</p> : null}
        <button type="submit" disabled={saving} className="primary-btn w-full py-3">
          {saving
            ? mode === "register"
              ? "만드는 중..."
              : "들어가는 중..."
            : mode === "register"
              ? "시작하기"
              : "로그인하기"}
        </button>
      </form>
      <p className="mt-8 mb-0">
        <Link href="/security" className="text-sm text-[var(--muted)]">
          기록이 어떻게 잠기는지 보기
        </Link>
        {" · "}
        <Link href="/newyear" className="text-sm text-[var(--muted)]">
          새해 덕담
        </Link>
      </p>
    </main>
  );
}
