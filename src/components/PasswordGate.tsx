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
      if (!response.ok) throw new Error(data?.error ?? "들어가지 못했습니다.");
      router.push("/");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "들어가지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <header className="mb-8">
        <p className="kicker">우리 가족</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">
          {mode === "register" ? "새 아이디 만들기" : "아이디로 들어가기"}
        </h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          {mode === "register"
            ? "새 아이디를 만들면 그 아이디만의 캘린더와 롤링페이퍼가 생깁니다. 입력한 비밀번호가 그 아이디의 비밀번호가 되고, 이미 있는 아이디는 만들 수 없습니다."
            : "아이디와 그 아이디의 비밀번호를 입력하면 그 아이디의 캘린더와 롤링페이퍼가 보입니다."}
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
          들어가기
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
          새 아이디 만들기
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
            placeholder="영문, 숫자, 밑줄"
          />
        </label>
        <label className="block text-sm text-[var(--muted)]">
          비밀번호
          <input
            className="field"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="m-0 text-sm text-[var(--mark)]">{error}</p> : null}
        <button type="submit" disabled={saving} className="plain-btn" data-active="true">
          {mode === "register" ? "아이디 만들기" : "들어가기"}
        </button>
      </form>
      <p className="mt-8 mb-0">
        <Link href="/security" className="text-sm text-[var(--muted)]">
          보안 점검 보기
        </Link>
      </p>
    </main>
  );
}
