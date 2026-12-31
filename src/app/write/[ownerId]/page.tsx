import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { WriteForm } from "@/components/WriteForm";
import { isOccasion, type Occasion } from "@/lib/content";
import { loadDayBrief } from "@/lib/day-brief";
import { normalizeCalendarId } from "@/lib/family";
import { paperAccountExists } from "@/lib/messages";

export default function OwnerWritePage({
  params,
  searchParams,
}: PageProps<"/write/[ownerId]">) {
  return (
    <Suspense fallback={<WriteFallback />}>
      <OwnerWriteForm params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function WriteFallback() {
  return (
    <main className="paper-shell">
      <p className="px-2 text-[var(--muted)]">작성 화면을 여는 중이에요.</p>
    </main>
  );
}

async function OwnerWriteForm({
  params,
  searchParams,
}: {
  params: PageProps<"/write/[ownerId]">["params"];
  searchParams: PageProps<"/write/[ownerId]">["searchParams"];
}) {
  await connection();
  const { ownerId: rawOwnerId } = await params;
  const query = await searchParams;
  const ownerId = normalizeCalendarId(rawOwnerId);
  if (!ownerId || !(await paperAccountExists(ownerId))) notFound();
  const occasionValue = typeof query.occasion === "string" ? query.occasion : "";
  const initialOccasion: Occasion | undefined = isOccasion(occasionValue) ? occasionValue : undefined;
  const brief = await loadDayBrief();
  return (
    <WriteForm
      ownerId={ownerId}
      initialPrompt={query.prompt === "today"}
      initialOccasion={initialOccasion}
      todayPrompt={brief.prompt}
    />
  );
}
