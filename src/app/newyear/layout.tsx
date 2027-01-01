import type { ReactNode } from "react";
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function NewYearLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <meta property="og:title" content="새해 덕담" />
      <meta property="og:description" content="누르면 폭죽과 함께 새해 덕담이 나와요." />
      <meta name="twitter:title" content="새해 덕담" />
      <meta property="og:image" content="/og-newyear.jpg" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content="/og-newyear.jpg" />
      {children}
    </>
  );
}
