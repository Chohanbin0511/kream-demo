"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "캘린더" },
  { href: "/rolling", label: "롤링페이퍼" },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="app-nav" aria-label="화면 이동">
      {items.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/" || pathname.startsWith("/security")
            : pathname === item.href || pathname.startsWith("/write");
        return (
          <Link key={item.href} href={item.href} className="app-nav-link" data-active={active}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
