"use client";

import {
  colorStyle,
  fontFamily,
  formatPaperDate,
  relationshipTone,
  type PaperMessage,
} from "@/lib/paper";

type MessageCardProps = {
  message: PaperMessage;
  onOpen: (message: PaperMessage) => void;
};

export function MessageCard({ message, onOpen }: MessageCardProps) {
  const colors = colorStyle(message.color);
  return (
    <button
      type="button"
      className="note-card w-full text-left"
      style={{ background: colors.bg, color: colors.ink }}
      onClick={() => onOpen(message)}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-2xl">
          {message.avatar}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">From. {message.sender}</p>
          <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${relationshipTone(message.relationship)}`}>
            {message.relationship}
          </span>
        </div>
      </div>
      <p
        className="mt-4 line-clamp-4 text-[17px] leading-7"
        style={{ fontFamily: fontFamily(message.font) }}
      >
        {message.content}
      </p>
      <p className="mt-5 text-xs opacity-70">{formatPaperDate(message.createdAt)}</p>
    </button>
  );
}
