import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { WriteForm } from "@/components/WriteForm";
import { normalizeCalendarId } from "@/lib/family";
import { paperAccountExists } from "@/lib/messages";

export default function OwnerWritePage({ params }: PageProps<"/write/[ownerId]">) {
  return (
    <Suspense fallback={<WriteFallback />}>
      <OwnerWriteForm params={params} />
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

async function OwnerWriteForm({ params }: { params: PageProps<"/write/[ownerId]">["params"] }) {
  await connection();
  const { ownerId: rawOwnerId } = await params;
  const ownerId = normalizeCalendarId(rawOwnerId);
  if (!ownerId || !(await paperAccountExists(ownerId))) notFound();
  return <WriteForm ownerId={ownerId} />;
}
