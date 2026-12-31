import { Suspense } from "react";
import FireworksShow from "@/components/FireworksShow";

function greetingName(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").replace(/\s+/g, " ").trim().slice(0, 24);
}

export default function NewYearPage({
  searchParams,
}: {
  searchParams: Promise<{ n?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<NewYearFallback />}>
      <NewYearGreeting searchParams={searchParams} />
    </Suspense>
  );
}

function NewYearFallback() {
  return (
    <main className="fireworks-page">
      <div className="fireworks-copy">
        <p className="fireworks-kicker">새해 인사</p>
        <h1>새해 복 많이 받으세요</h1>
      </div>
    </main>
  );
}

async function NewYearGreeting({
  searchParams,
}: {
  searchParams: Promise<{ n?: string | string[] }>;
}) {
  const params = await searchParams;
  return <FireworksShow name={greetingName(params.n)} />;
}
