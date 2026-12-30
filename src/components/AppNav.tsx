"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "메뉴" },
  { href: "/calendar", label: "캘린더" },
  { href: "/rolling", label: "롤링페이퍼" },
  { href: "/today", label: "오늘" },
  { href: "/play", label: "놀이" },
  { href: "/ideas", label: "해볼 거리" },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="app-nav" aria-label="화면 이동">
      {items.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <Link key={item.href} href={item.href} className="app-nav-link" data-active={active}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function isActive(href: (typeof items)[number]["href"], pathname: string): boolean {
  switch (href) {
    case "/":
      return pathname === "/";
    case "/calendar":
      return pathname === "/calendar" || pathname.startsWith("/security");
    case "/rolling":
      return pathname === "/rolling";
    case "/today":
      return pathname === "/today";
    case "/play":
      return pathname === "/play";
    case "/ideas":
      return pathname === "/ideas";
    default: {
      const exhaustive: never = href;
      return exhaustive;
    }
  }
}
