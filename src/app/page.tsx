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
    <main className="calendar-shell">
      <section className="paper-card p-6">
        <h1 className="text-3xl" style={{ fontFamily: "var(--font-serif), serif" }}>
          우리 가족 기념일 달력
        </h1>
        <p className="mt-3 text-[var(--ink-soft)]">가족 달력을 불러오는 중입니다.</p>
      </section>
    </main>
  );
}

async function CalendarPage() {
  await connection();
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") {
    return (
      <main className="calendar-shell">
        <section className="paper-card p-6">
          <h1 className="text-3xl" style={{ fontFamily: "var(--font-serif), serif" }}>
            우리 가족 기념일 달력
          </h1>
          <p className="mt-3 text-[var(--ink-soft)]">로그인한 뒤에 가족 달력을 볼 수 있습니다.</p>
        </section>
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
