"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { MessageCard } from "@/components/MessageCard";
import { MessageModal } from "@/components/MessageModal";
import { ShareWriteLink } from "@/components/ShareWriteLink";
import { RELATIONSHIPS, type PaperMessage, type PaperReaction, type Relationship } from "@/lib/paper";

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
  const [filter, setFilter] = useState<Relationship | "전체">("전체");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const visibleMessages = filter === "전체" ? messages : messages.filter((message) => message.relationship === filter);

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

  async function removeMessage(id: number) {
    if (!window.confirm("이 메시지를 지울까요?")) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (!response.ok) {
        setError("메시지를 지우지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      setMessages((current) => current.filter((message) => message.id !== id));
      setSelected(null);
      setError("");
    } catch {
      setError("메시지를 지우지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setDeleting(false);
    }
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
          <p className="kicker m-0">롤링페이퍼</p>
          <button type="button" onClick={() => void logout()} className="ghost-btn">
            나가기
          </button>
        </div>
        <h1 className="mt-2 mb-0 text-[34px] font-semibold tracking-[-0.04em]">받은 메시지</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[var(--muted)]">
          {ownerId} 아이디의 롤링페이퍼입니다. 링크를 공유하면 친구가 로그인 없이 메시지를 남길 수 있어요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ShareWriteLink ownerId={ownerId} />
          <Link href={`/write/${ownerId}`} className="ghost-btn">
            작성 화면 열기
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
          <span className="mr-2 text-sm text-[var(--muted)]">메시지 {messages.length}개</span>
          {reactions.map((reaction) => (
            <button key={reaction.emoji} type="button" onClick={() => void react(reaction.emoji)} className="chip">
              {reaction.emoji} {reaction.count}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <p className="px-2 text-[var(--muted)]">메시지를 불러오는 중이에요.</p>
      ) : error ? (
        <p className="px-2 text-[var(--danger)]">{error}</p>
      ) : messages.length === 0 ? (
        <section className="paper-card px-6 py-16 text-center">
          <h2 className="m-0 text-3xl font-semibold tracking-[-0.04em]">아직 메시지가 없어요</h2>
          <p className="mt-3 text-[var(--muted)]">링크를 보내면 첫 메시지가 여기에 모입니다.</p>
        </section>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <button type="button" className="chip" data-active={filter === "전체"} onClick={() => setFilter("전체")}>
              전체
            </button>
            {RELATIONSHIPS.map((item) => (
              <button key={item} type="button" className="chip" data-active={filter === item} onClick={() => setFilter(item)}>
                {item}
              </button>
            ))}
            <button
              type="button"
              className="chip"
              onClick={() => {
                const pool = visibleMessages.length > 0 ? visibleMessages : messages;
                setSelected(pool[Math.floor(Math.random() * pool.length)] ?? null);
              }}
            >
              한 장 뽑기
            </button>
          </div>
          {visibleMessages.length === 0 ? (
            <section className="paper-card px-6 py-12 text-center">
              <p className="m-0 text-[var(--muted)]">이 관계로 남긴 메시지가 아직 없어요.</p>
            </section>
          ) : (
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleMessages.map((message) => (
                <MessageCard key={message.id} message={message} onOpen={setSelected} />
              ))}
            </section>
          )}
        </>
      )}

      <MessageModal
        message={selected}
        onClose={() => setSelected(null)}
        onDelete={(id) => void removeMessage(id)}
        deleting={deleting}
      />
    </main>
  );
}
