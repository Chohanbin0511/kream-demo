import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import { IdeasBoard } from "@/components/IdeasBoard";
import PasswordGate from "@/components/PasswordGate";
import { getSessionOwner } from "@/lib/auth";
import { loadDayBrief } from "@/lib/day-brief";

export default function IdeasRoute() {
  return (
    <Suspense fallback={<IdeasFallback />}>
      <IdeasPage />
    </Suspense>
  );
}

function IdeasFallback() {
  return (
    <main className="page">
      <AppNav />
      <h1 className="text-3xl font-semibold">오늘은 이거 어때요</h1>
      <p className="mt-3 text-[var(--muted)]">할 거리를 여는 중이에요.</p>
    </main>
  );
}

async function IdeasPage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;
  return <IdeasBoard brief={await loadDayBrief()} />;
}
