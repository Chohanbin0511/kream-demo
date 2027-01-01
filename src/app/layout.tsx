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
  title: "오늘 한 장",
  description: "생일과 받은 메시지를 한곳에서 봐요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable} ${hand.variable} ${round.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
