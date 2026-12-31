import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import { runSecurityChecks } from "@/lib/security-check";

export default function SecurityPage() {
  return (
    <Suspense fallback={<SecurityFallback />}>
      <SecurityReport />
    </Suspense>
  );
}

function SecurityFallback() {
  return (
    <main className="page">
      <AppNav />
      <h1 className="text-3xl font-semibold">보안 점검</h1>
      <p className="mt-3 text-[var(--muted)]">잠금 상태를 확인하는 중이에요.</p>
    </main>
  );
}

async function SecurityReport() {
  await connection();
  const checks = await runSecurityChecks();
  const passed = checks.every((check) => check.passed);

  return (
    <main className="page">
      <AppNav />
      <header className="mb-8">
        <p className="kicker">오늘 한 장</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">보안 점검</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          이름이나 날짜는 보여 주지 않고, 잠금이 잘 됐는지만 확인해요.
        </p>
      </header>
      <p className="mb-6 text-[18px] font-medium">{passed ? "전부 통과했어요." : "아직 통과하지 못한 항목이 있어요."}</p>
      <ul className="panel m-0 list-none px-5 py-1">
        {checks.map((check) => (
          <li key={check.id} className="row" style={{ gridTemplateColumns: "72px minmax(0, 1fr)" }}>
            <div className={check.passed ? "pt-1 text-sm" : "dday pt-1 text-sm"}>{check.passed ? "통과" : "실패"}</div>
            <div>
              <div className="text-[18px] font-medium">{check.title}</div>
              <div className="mt-1 text-[15px] leading-6 text-[var(--muted)]">{check.detail}</div>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-8 mb-0">
        <Link href="/calendar" className="plain-btn inline-block no-underline">
          캘린더 보기
        </Link>
      </p>
    </main>
  );
}
