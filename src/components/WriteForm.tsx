"use client";

import { FormEvent, useMemo, useState } from "react";
import { ShareWriteLink } from "@/components/ShareWriteLink";
import { OCCASIONS, phrasesFor, promptForDate, type Occasion } from "@/lib/content";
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

export function WriteForm({
  ownerId,
  initialPrompt = false,
  initialOccasion,
}: {
  ownerId: string;
  initialPrompt?: boolean;
  initialOccasion?: Occasion;
}) {
  const [sender, setSender] = useState("");
  const [relationship, setRelationship] = useState<Relationship>("친구");
  const [occasion, setOccasion] = useState<Occasion>(initialOccasion ?? "그냥");
  const [font, setFont] = useState<FontId>("sans");
  const [color, setColor] = useState<ColorId>("cream");
  const [avatar, setAvatar] = useState<Avatar>("😊");
  const [content, setContent] = useState(initialPrompt ? promptForDate() : "");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const preview = useMemo(() => colorStyle(color), [color]);
  const prompt = useMemo(() => promptForDate(), []);
  const phrases = phrasesFor(occasion);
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
        <section className="paper-card px-6 py-16 text-center">
          <h1 className="m-0 text-3xl font-semibold tracking-[-0.04em]">메시지를 남겼어요</h1>
          <p className="mt-3 text-[var(--muted)]">이 메시지는 롤링페이퍼 주인만 볼 수 있어요.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="paper-shell">
      <div className="mb-5 flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap gap-2">
          <ShareWriteLink ownerId={ownerId} primaryLabel="이 링크 공유" />
        </div>
      </div>
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form className="paper-card p-6 sm:p-8" onSubmit={(event) => void onSubmit(event)}>
          <p className="kicker">롤링페이퍼</p>
          <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">메시지 남기기</h1>
          <p className="mt-3 text-[15px] leading-7 text-[var(--muted)]">
            이름과 관계를 고른 뒤 하고 싶은 말을 적어 주세요. 아래 문구를 눌러 바로 넣을 수도 있어요.
          </p>

          <label className="mt-8 block text-sm font-medium" htmlFor="sender">
            이름
          </label>
          <input
            id="sender"
            value={sender}
            maxLength={MAX_SENDER}
            onChange={(event) => setSender(event.target.value)}
            placeholder="이름을 입력해 주세요"
            className="input mt-2"
          />

          <p className="mt-6 text-sm font-medium">프로필</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AVATARS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setAvatar(item)}
                className={`flex h-11 w-11 items-center justify-center rounded-full text-xl ${
                  avatar === item ? "bg-[var(--mark-soft)] ring-2 ring-[var(--accent)]" : "bg-[#f5f5f7]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">관계</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {RELATIONSHIPS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRelationship(item)}
                className="chip"
                data-active={relationship === item}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">오늘의 질문</p>
          <button type="button" className="chip mt-2" data-active={content === prompt} onClick={() => setContent(prompt)}>
            {prompt}
          </button>

          <p className="mt-6 text-sm font-medium">상황</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {OCCASIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setOccasion(item)}
                className="chip"
                data-active={occasion === item}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">추천 문구</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {phrases.map((line) => (
              <button
                key={line}
                type="button"
                className="chip"
                data-active={content === line}
                onClick={() => setContent(line)}
              >
                {line}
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
            placeholder="하고 싶은 말을 적어 주세요"
            rows={7}
            className="input mt-2 resize-y"
            style={{ fontFamily: fontFamily(font) }}
          />
          <p className="mt-1 text-right text-xs text-[var(--muted)]">
            {content.length}/{MAX_CONTENT}
          </p>

          <p className="mt-4 text-sm font-medium">글씨체</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {FONTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFont(item.id)}
                className="chip"
                data-active={font === item.id}
                style={{ fontFamily: item.family }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-medium">카드 색</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setColor(item.id)}
                className={`rounded-full px-3 py-2 text-sm ${
                  color === item.id ? "ring-2 ring-[var(--accent)]" : "ring-1 ring-[var(--line)]"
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

          {error ? <p className="mt-4 text-sm text-[var(--danger)]">{error}</p> : null}

          <button type="submit" disabled={!canSubmit} className="primary-btn mt-8 w-full py-3">
            {saving ? "남기는 중..." : "남기기"}
          </button>
        </form>

        <aside className="note-card h-fit" style={{ background: preview.bg, color: preview.ink }}>
          <p className="text-sm opacity-70">미리보기</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-2xl">
              {avatar}
            </span>
            <div>
              <p className="text-lg font-semibold">{sender.trim() || "이름"}</p>
              <p className="text-sm">{relationship}</p>
            </div>
          </div>
          <p className="mt-5 min-h-32 whitespace-pre-wrap text-[17px] leading-7" style={{ fontFamily: fontFamily(font) }}>
            {content.trim() || "여기에 내용이 보여요."}
          </p>
        </aside>
      </section>
    </main>
  );
}
