"use client";

import { useEffect } from "react";
import {
  colorStyle,
  fontFamily,
  formatPaperDate,
  relationshipTone,
  type PaperMessage,
} from "@/lib/paper";

type MessageModalProps = {
  message: PaperMessage | null;
  onClose: () => void;
};

export function MessageModal({ message, onClose }: MessageModalProps) {
  useEffect(() => {
    if (!message) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [message, onClose]);

  if (!message) return null;
  const colors = colorStyle(message.color);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3d2f24]/45 p-4"
      onClick={onClose}
      role="presentation"
    >
      <article
        className="max-h-[86vh] w-full max-w-lg overflow-auto rounded-[28px] p-6 shadow-2xl"
        style={{ background: colors.bg, color: colors.ink }}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="message-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/70 text-3xl">
              {message.avatar}
            </span>
            <div>
              <h2 id="message-title" className="text-xl font-bold">
                From. {message.sender}
              </h2>
              <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${relationshipTone(message.relationship)}`}>
                {message.relationship}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full bg-white/70 px-3 py-1 text-sm"
            onClick={onClose}
          >
            닫기
          </button>
        </div>
        <p
          className="mt-6 whitespace-pre-wrap text-lg leading-8"
          style={{ fontFamily: fontFamily(message.font) }}
        >
          {message.content}
        </p>
        <p className="mt-6 text-sm opacity-70">{formatPaperDate(message.createdAt)}</p>
      </article>
    </div>
  );
}
