import type { DayBrief } from "@/lib/day-brief";

export function DayNote({ brief }: { brief: DayBrief }) {
  return (
    <p className="mt-1 mb-4 text-[15px] leading-6 text-[var(--muted)]">
      {brief.note}
      {brief.weatherCredit ? (
        <>
          {" "}
          <a href={brief.weatherCredit.href} className="underline" rel="noreferrer" target="_blank">
            {brief.weatherCredit.label}
          </a>
        </>
      ) : null}
    </p>
  );
}
