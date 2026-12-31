import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import PasswordGate from "@/components/PasswordGate";
import { TodayBoard } from "@/components/TodayBoard";
import { getSessionOwner } from "@/lib/auth";
import { todayInSeoul, upcomingOccurrences } from "@/lib/calendar";
import { loadDayBrief } from "@/lib/day-brief";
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
      <h1 className="text-3xl font-semibold">오늘 뭐 하지</h1>
      <p className="mt-3 text-[var(--muted)]">오늘 할 일을 여는 중이에요.</p>
    </main>
  );
}

async function TodayPage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;

  const [members, events, brief] = await Promise.all([
    listMembers(ownerId, FAMILY_STAGE),
    listEvents(ownerId, FAMILY_STAGE),
    loadDayBrief(),
  ]);

  return (
    <TodayBoard ownerId={ownerId} upcoming={upcomingOccurrences(members, events, todayInSeoul())} brief={brief} />
  );
}
