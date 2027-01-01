import { Suspense } from "react";
import { connection } from "next/server";
import { HomeMenu } from "@/components/HomeMenu";
import PasswordGate from "@/components/PasswordGate";
import { getSessionOwner } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomePage />
    </Suspense>
  );
}

function HomeFallback() {
  return (
    <main className="page">
      <h1 className="text-3xl font-semibold">오늘 한 장</h1>
      <p className="mt-3 text-[var(--muted)]">화면을 여는 중이에요.</p>
    </main>
  );
}

async function HomePage() {
  await connection();
  const ownerId = await getSessionOwner();
  if (!ownerId) return <PasswordGate />;
  return <HomeMenu ownerId={ownerId} />;
}
