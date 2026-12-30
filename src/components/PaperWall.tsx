"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { MessageCard } from "@/components/MessageCard";
import { MessageModal } from "@/components/MessageModal";
import { ShareWriteLink } from "@/components/ShareWriteLink";
import type { PaperMessage, PaperReaction } from "@/lib/paper";

type PaperPayload = {
  messages: PaperMessage[];
  reactions: PaperReaction[];
};

type PaperWallProps = {
  ownerId: string;
  initialMessages: PaperMessage[];
  initialReactions: PaperReaction[];
};

async function fetchPaper(): Promise<PaperPayload> {
  const response = await fetch("/api/messages", { cache: "no-store" });
  if (!response.ok) throw new Error("load failed");
  return (await response.json()) as PaperPayload;
}

export function PaperWall({ ownerId, initialMessages, initialReactions }: PaperWallProps) {
  const [messages, setMessages] = useState<PaperMessage[]>(initialMessages);
  const [reactions, setReactions] = useState<PaperReaction[]>(initialReactions);
  const [selected, setSelected] = useState<PaperMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await fetchPaper();
      setMessages(data.messages);
      setReactions(data.reactions);
      setError("");
    } catch {
      setError("롤링페이퍼를 불러오지 못했어요. 잠시 후 다시 열어 주세요.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchPaper()
      .then((data) => {
        if (cancelled) return;
        setMessages(data.messages);
        setReactions(data.reactions);
      })
      .catch(() => {
        if (!cancelled) setError("롤링페이퍼를 불러오지 못했어요. 잠시 후 다시 열어 주세요.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  async function react(emoji: string) {
    setReactions((current) =>
      current.map((reaction) =>
        reaction.emoji === emoji ? { ...reaction, count: reaction.count + 1 } : reaction,
      ),
    );
    const response = await fetch("/api/reactions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ emoji }),
    });
    if (!response.ok) {
      await load();
      return;
    }
    const data = (await response.json()) as { reactions: PaperReaction[] };
    setReactions(data.reactions);
  }

  return (
    <main className="paper-shell">
      <AppNav />
      <header className="paper-card mb-6 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm tracking-[0.2em] text-[var(--muted)]">ROLLING PAPER</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm"
          >
            나가기
          </button>
        </div>
        <h1 className="hand-title mt-2 text-5xl sm:text-6xl">롤링페이퍼</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[var(--muted)]">
          {ownerId} 아이디의 롤링페이퍼입니다. 링크를 받은 사람이 마음을 남기면, 편지가 여기에 모여요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ShareWriteLink ownerId={ownerId} />
          <Link
            href={`/write/${ownerId}`}
            className="rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-medium"
          >
            나도 마음 남기기
          </Link>
        </div>
        <figure className="share-preview mt-6">
          <figcaption className="mb-2 text-sm text-[var(--muted)]">링크를 보내면 이렇게 보여요</figcaption>
          <img
            src="/og.jpg"
            alt="우리 가족 공유 카드"
            width={1200}
            height={630}
            className="share-preview-image"
          />
        </figure>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm text-[var(--muted)]">메시지 {messages.length}장</span>
          {reactions.map((reaction) => (
            <button
              key={reaction.emoji}
              type="button"
              onClick={() => void react(reaction.emoji)}
              className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-sm"
            >
              {reaction.emoji} {reaction.count}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <p className="px-2 text-[var(--muted)]">편지를 모으는 중이에요.</p>
      ) : error ? (
        <p className="px-2 text-[var(--accent-dark)]">{error}</p>
      ) : messages.length === 0 ? (
        <section className="paper-card px-6 py-16 text-center">
          <p className="hand-title text-4xl">아직 도착한 마음이 없어요</p>
          <p className="mt-3 text-[var(--muted)]">작성 링크를 보내면 첫 편지가 여기에 붙습니다.</p>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {messages.map((message) => (
            <MessageCard key={message.id} message={message} onOpen={setSelected} />
          ))}
        </section>
      )}

      <MessageModal message={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
