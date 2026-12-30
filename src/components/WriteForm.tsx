"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { ShareWriteLink } from "@/components/ShareWriteLink";
import {
  AVATARS,
  COLORS,
  FONTS,
  MAX_CONTENT,
  MAX_SENDER,
  RELATIONSHIPS,
  colorStyle,
  fontFamily,
  type Avatar,
  type ColorId,
  type FontId,
  type Relationship,
} from "@/lib/paper";

export function WriteForm({ ownerId }: { ownerId: string }) {
  const [sender, setSender] = useState("");
  const [relationship, setRelationship] = useState<Relationship>("친구");
  const [font, setFont] = useState<FontId>("sans");
  const [color, setColor] = useState<ColorId>("cream");
  const [avatar, setAvatar] = useState<Avatar>("😊");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const preview = useMemo(() => colorStyle(color), [color]);
  const canSubmit = sender.trim() !== "" && content.trim() !== "" && !saving;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ownerId,
          sender,
          relationship,
          font,
          color,
          avatar,
          content,
          website,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "메시지를 남기지 못했어요.");
      }
      setSaved(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "메시지를 남기지 못했어요.");
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <main className="paper-shell">
        <AppNav />
        <section className="paper-card px-6 py-16 text-center">
          <p className="hand-title text-4xl">마음을 붙였어요</p>
          <p className="mt-3 text-[var(--muted)]">편지는 이 롤링페이퍼 주인만 볼 수 있어요.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="paper-shell">
      <AppNav />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/rolling" className="text-sm text-[var(--muted)]">
          ← 내 롤링페이퍼
        </Link>
        <div className="flex flex-wrap gap-2">
          <ShareWriteLink ownerId={ownerId} primaryLabel="이 링크 공유" />
        </div>
      </div>
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form className="paper-card p-6 sm:p-8" onSubmit={(event) => void onSubmit(event)}>
          <p className="text-sm tracking-[0.2em] text-[var(--muted)]">WRITE</p>
          <h1 className="hand-title mt-2 text-5xl">마음을 남겨 주세요</h1>
          <p className="mt-3 text-[15px] leading-7 text-[var(--muted)]">
            이름과 관계, 편지지 느낌을 고른 뒤 하고 싶은 말을 적어 주세요.
          </p>

          <label className="mt-8 block text-sm font-medium" htmlFor="sender">
            From.
          </label>
          <input
            id="sender"
            value={sender}
            maxLength={MAX_SENDER}
            onChange={(event) => setSender(event.target.value)}
            placeholder="이름을 입력해 주세요"
            className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--accent)]"
          />

          <p className="mt-6 text-sm font-medium">프로필</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AVATARS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setAvatar(item)}
                className={`flex h-11 w-11 items-center justify-center rounded-full text-xl ${
                  avatar === item ? "bg-[var(--accent)]/15 ring-2 ring-[var(--accent)]" : "bg-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">상대와의 관계</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {RELATIONSHIPS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRelationship(item)}
                className={`rounded-full px-4 py-2 text-sm ${
                  relationship === item ? "bg-[var(--ink)] text-white" : "bg-white border border-[var(--line)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="mt-6 block text-sm font-medium" htmlFor="content">
            내용
          </label>
          <textarea
            id="content"
            value={content}
            maxLength={MAX_CONTENT}
            onChange={(event) => setContent(event.target.value)}
            placeholder="전하고 싶은 말을 적어 주세요"
            rows={7}
            className="mt-2 w-full resize-y rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none focus:border-[var(--accent)]"
            style={{ fontFamily: fontFamily(font) }}
          />
          <p className="mt-1 text-right text-xs text-[var(--muted)]">
            {content.length}/{MAX_CONTENT}
          </p>

          <p className="mt-4 text-sm font-medium">폰트</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {FONTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFont(item.id)}
                className={`rounded-full px-4 py-2 text-sm ${
                  font === item.id ? "bg-[var(--ink)] text-white" : "bg-white border border-[var(--line)]"
                }`}
                style={{ fontFamily: item.family }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">편지지 색</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setColor(item.id)}
                className={`rounded-full px-4 py-2 text-sm ${
                  color === item.id ? "ring-2 ring-[var(--accent)]" : "border border-[var(--line)]"
                }`}
                style={{ background: item.bg, color: item.ink }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {error ? <p className="mt-4 text-sm text-[var(--accent-dark)]">{error}</p> : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-8 w-full rounded-full bg-[var(--accent)] px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-[#d7c3b6]"
          >
            {saving ? "붙이는 중..." : "롤링페이퍼에 붙이기"}
          </button>
        </form>

        <aside
          className="note-card h-fit"
          style={{ background: preview.bg, color: preview.ink }}
        >
          <p className="text-sm opacity-70">미리보기</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-2xl">
              {avatar}
            </span>
            <div>
              <p className="text-lg font-bold">From. {sender.trim() || "이름"}</p>
              <p className="text-sm">{relationship}</p>
            </div>
          </div>
          <p className="mt-5 min-h-32 whitespace-pre-wrap text-[17px] leading-7" style={{ fontFamily: fontFamily(font) }}>
            {content.trim() || "여기에 마음이 보여요."}
          </p>
        </aside>
      </section>
    </main>
  );
}
