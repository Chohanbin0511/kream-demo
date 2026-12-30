import type { Metadata } from "next";
import { Gowun_Dodum, IBM_Plex_Sans_KR, Nanum_Myeongjo, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans_KR({
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const serif = Nanum_Myeongjo({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-serif",
});

const hand = Nanum_Pen_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hand",
});

const round = Gowun_Dodum({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-round",
});

export const metadata: Metadata = {
  title: "우리 가족",
  description: "가족 캘린더와 롤링페이퍼를 한곳에서 오가며 봅니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable} ${hand.variable} ${round.variable} h-full antialiased`}>
      <head>
        <meta property="og:title" content="우리 가족" />
        <meta property="og:description" content="가족 캘린더와 롤링페이퍼를 한곳에서 오가며 봅니다." />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="우리 가족" />
        <meta name="twitter:image" content="/og.jpg" />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
