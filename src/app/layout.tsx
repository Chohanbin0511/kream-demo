import type { Metadata } from "next";
import { Gowun_Dodum, Nanum_Myeongjo, Nanum_Pen_Script, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const sans = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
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
  title: "롤링페이퍼",
  description: "링크로 마음을 남기고, 도착한 편지를 모아 보는 롤링페이퍼",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <meta property="og:title" content="롤링페이퍼" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className={`${sans.variable} ${serif.variable} ${hand.variable} ${round.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
