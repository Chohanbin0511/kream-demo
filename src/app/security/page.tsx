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
      <p className="mt-3 text-[var(--muted)]">암호화 상태를 확인하는 중입니다.</p>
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
        <p className="kicker">우리 가족</p>
        <h1 className="m-0 text-[34px] font-semibold tracking-[-0.04em]">보안 점검</h1>
        <p className="mt-2 mb-0 text-[15px] leading-6 text-[var(--muted)]">
          개인정보는 보여 주지 않고, 암호화와 비밀번호 저장이 실제로 적용됐는지만 확인합니다.
        </p>
      </header>
      <p className="mb-6 text-[18px] font-medium">{passed ? "모든 점검을 통과했습니다." : "통과하지 못한 점검이 있습니다."}</p>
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
          캘린더로 돌아가기
        </Link>
      </p>
    </main>
  );
}
