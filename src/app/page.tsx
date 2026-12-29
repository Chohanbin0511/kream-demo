import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import FamilyCalendarApp from "@/components/FamilyCalendarApp";
import { listEvents, listMembers } from "@/lib/records";
import { getIdentity } from "../../cursor/identity";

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
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") {
    return (
      <main className="page">
        <h1 className="text-3xl font-semibold">우리 가족</h1>
        <p className="mt-3 text-[var(--muted)]">로그인한 뒤에 가족 기록을 볼 수 있습니다.</p>
      </main>
    );
  }

  const [members, events] = await Promise.all([
    listMembers(identity.sub, identity.stage),
    listEvents(identity.sub, identity.stage),
  ]);

  return (
    <FamilyCalendarApp
      initialMembers={members}
      initialEvents={events}
      viewerName={identity.name}
      simulated={identity.simulated}
    />
  );
}
