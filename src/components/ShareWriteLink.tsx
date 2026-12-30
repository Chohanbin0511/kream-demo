"use client";

import { useState } from "react";

const SHARE_TITLE = "우리 가족";
const SHARE_TEXT = "롤링페이퍼에 메시지를 남겨 주세요. 로그인 없이 쓸 수 있어요.";

type ShareWriteLinkProps = {
  ownerId: string;
  primaryLabel?: string;
};

export function ShareWriteLink({ ownerId, primaryLabel = "공유하기" }: ShareWriteLinkProps) {
  const [toast, setToast] = useState("");

  function writeUrl() {
    return `${window.location.origin}/write/${ownerId}`;
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  async function copyLink() {
    const url = writeUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast("링크를 복사했어요.");
    } catch {
      showToast(url);
    }
  }

  async function shareLink() {
    const url = writeUrl();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: SHARE_TITLE,
          text: SHARE_TEXT,
          url,
        });
        showToast("공유했어요.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }
    await copyLink();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void shareLink()}
        className="primary-btn"
      >
        {primaryLabel}
      </button>
      <button
        type="button"
        onClick={() => void copyLink()}
        className="ghost-btn"
      >
        링크 복사
      </button>
      {toast ? (
        <div className="toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-sm text-white">
          {toast}
        </div>
      ) : null}
    </>
  );
}
