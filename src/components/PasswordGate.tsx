"use client";

import { FormEvent, useState } from "react";

export default function PasswordGate() {
  const [calendarId, setCalendarId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ calendarId, password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "들어가지 못했습니다.");
      window.location.reload();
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
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">아이디로 들어가기</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          자기 아이디를 입력하면 그 아이디의 캘린더만 보입니다. 처음 쓰는 아이디는 빈 캘린더로 시작합니다.
        </p>
      </header>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm text-[var(--muted)]">
          아이디
          <input
            className="field"
            autoComplete="username"
            value={calendarId}
            onChange={(event) => setCalendarId(event.target.value)}
            placeholder="예: chb0511"
          />
        </label>
        <label className="block text-sm text-[var(--muted)]">
          비밀번호
          <input
            className="field"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="m-0 text-sm text-[var(--mark)]">{error}</p> : null}
        <button type="submit" disabled={saving} className="plain-btn" data-active="true">
          들어가기
        </button>
      </form>
    </main>
  );
}
