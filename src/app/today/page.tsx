import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import PasswordGate from "@/components/PasswordGate";
import { TodayBoard } from "@/components/TodayBoard";
import { getSessionOwner } from "@/lib/auth";
import { todayInSeoul, upcomingOccurrences } from "@/lib/calendar";
import { FAMILY_STAGE } from "@/lib/family";
import { listEvents, listMembers } from "@/lib/records";

export default function TodayRoute() {
  return (
    <Suspense fallback={<TodayFallback />}>
      <TodayPage />
    </Suspense>
  );
}

function TodayFallback() {
  return (
    <main className="page">
      <AppNav />
      <h1 className="text-3xl font-semibold">오늘 해볼 것</h1>
      <p className="mt-3 text-[var(--muted)]">오늘 콘텐츠를 불러오는 중입니다.</p>
    </main>
  );
}

async function TodayPage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;

  const [members, events] = await Promise.all([
    listMembers(ownerId, FAMILY_STAGE),
    listEvents(ownerId, FAMILY_STAGE),
  ]);

  return <TodayBoard ownerId={ownerId} upcoming={upcomingOccurrences(members, events, todayInSeoul())} />;
}
