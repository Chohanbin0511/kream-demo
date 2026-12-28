import type { Metadata } from "next";
import { Noto_Sans_KR, Song_Myung } from "next/font/google";
import "./globals.css";

const sans = Noto_Sans_KR({
  variable: "--font-sans",
  weight: ["400", "500", "700"],
  display: "swap",
});

const serif = Song_Myung({
  variable: "--font-serif",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "우리 가족 기념일 달력",
  description: "사람과 강아지 생일을 양력과 음력으로 기록하는 가족 기념일 달력",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
