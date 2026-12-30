import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import { PaperWall } from "@/components/PaperWall";
import { listMessages, listReactions } from "@/lib/messages";

export default function RollingPage() {
  return (
    <Suspense fallback={<RollingFallback />}>
      <RollingWall />
    </Suspense>
  );
}

function RollingFallback() {
  return (
    <main className="paper-shell">
      <AppNav />
      <p className="px-2 text-[var(--muted)]">편지를 모으는 중이에요.</p>
    </main>
  );
}

async function RollingWall() {
  await connection();
  const [messages, reactions] = await Promise.all([listMessages(), listReactions()]);
  return <PaperWall initialMessages={messages} initialReactions={reactions} />;
}
