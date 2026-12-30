import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import { PaperWall } from "@/components/PaperWall";
import PasswordGate from "@/components/PasswordGate";
import { getSessionOwner } from "@/lib/auth";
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
      <p className="px-2 text-[var(--muted)]">메시지를 불러오는 중이에요.</p>
    </main>
  );
}

async function RollingWall() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;

  const [messages, reactions] = await Promise.all([listMessages(ownerId), listReactions(ownerId)]);
  return <PaperWall ownerId={ownerId} initialMessages={messages} initialReactions={reactions} />;
}
