import type { ReactNode } from "react";

export default function FamilyLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <meta property="og:title" content="오늘 한 장" />
      <meta property="og:description" content="생일과 받은 메시지를 한곳에서 봐요." />
      <meta property="og:image" content="/og.jpg" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="오늘 한 장" />
      <meta name="twitter:image" content="/og.jpg" />
      {children}
    </>
  );
}
