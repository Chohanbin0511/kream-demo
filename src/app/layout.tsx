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
      <head>
        <meta property="og:title" content="오늘 한 장" />
        <meta property="og:description" content="생일과 받은 메시지를 한곳에서 봐요." />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="오늘 한 장" />
        <meta name="twitter:image" content="/og.jpg" />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
