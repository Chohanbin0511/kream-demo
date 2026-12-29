import { Suspense } from "react";
import { connection } from "next/server";
import FamilyCalendarApp from "@/components/FamilyCalendarApp";
import PasswordGate from "@/components/PasswordGate";
import { hasValidSession } from "@/lib/auth";
import { FAMILY_OWNER, FAMILY_STAGE } from "@/lib/family";
import { listEvents, listMembers } from "@/lib/records";

export default function Home() {
  return (
    <Suspense fallback={<CalendarFallback />}>
      <CalendarPage />
    </Suspense>
  );
}

function CalendarFallback() {
  return (
    <main className="page">
      <h1 className="text-3xl font-semibold">우리 가족</h1>
      <p className="mt-3 text-[var(--muted)]">가족 기록을 불러오는 중입니다.</p>
    </main>
  );
}

async function CalendarPage() {
  await connection();
  if (!(await hasValidSession())) return <PasswordGate />;

  const [members, events] = await Promise.all([
    listMembers(FAMILY_OWNER, FAMILY_STAGE),
    listEvents(FAMILY_OWNER, FAMILY_STAGE),
  ]);

  return <FamilyCalendarApp initialMembers={members} initialEvents={events} />;
}
