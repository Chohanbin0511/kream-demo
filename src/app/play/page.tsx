import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import PasswordGate from "@/components/PasswordGate";
import { PlayBoard } from "@/components/PlayBoard";
import { getSessionOwner } from "@/lib/auth";
import { loadDayBrief } from "@/lib/day-brief";
import { FAMILY_STAGE } from "@/lib/family";
import { listMessages } from "@/lib/messages";
import { listMembers } from "@/lib/records";

export default function PlayRoute() {
  return (
    <Suspense fallback={<PlayFallback />}>
      <PlayPage />
    </Suspense>
  );
}

function PlayFallback() {
  return (
    <main className="page">
      <AppNav />
      <h1 className="text-3xl font-semibold">오늘은 가볍게</h1>
      <p className="mt-3 text-[var(--muted)]">놀이 화면을 여는 중이에요.</p>
    </main>
  );
}

async function PlayPage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;

  const [members, messages, brief] = await Promise.all([
    listMembers(ownerId, FAMILY_STAGE),
    listMessages(ownerId),
    loadDayBrief(),
  ]);

  return <PlayBoard members={members} messages={messages} brief={brief} />;
}
