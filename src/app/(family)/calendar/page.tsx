import { Suspense } from "react";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import FamilyCalendarApp from "@/components/FamilyCalendarApp";
import PasswordGate from "@/components/PasswordGate";
import { getSessionOwner } from "@/lib/auth";
import { FAMILY_STAGE } from "@/lib/family";
import { listEvents, listMembers } from "@/lib/records";

export default function CalendarRoute() {
  return (
    <Suspense fallback={<CalendarFallback />}>
      <CalendarPage />
    </Suspense>
  );
}

function CalendarFallback() {
  return (
    <main className="page">
      <AppNav />
      <h1 className="text-3xl font-semibold">생일과 기념일</h1>
      <p className="mt-3 text-[var(--muted)]">가족 기록을 여는 중이에요.</p>
    </main>
  );
}

async function CalendarPage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;

  const [members, events] = await Promise.all([
    listMembers(ownerId, FAMILY_STAGE),
    listEvents(ownerId, FAMILY_STAGE),
  ]);

  return <FamilyCalendarApp ownerId={ownerId} initialMembers={members} initialEvents={events} />;
}
