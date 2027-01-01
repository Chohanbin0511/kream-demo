import { Suspense } from "react";
import type { Metadata } from "next";
import FireworksShow from "@/components/FireworksShow";
import {
  DEFAULT_NEWYEAR_TITLE,
  cleanHeadingPart,
  greetingTitle,
  shareHeading,
} from "@/lib/newyear-heading";

const SHARE_DESCRIPTION = "누르면 폭죽과 함께 새해 덕담이 나와요.";

type NewYearSearch = {
  n?: string | string[];
  t?: string | string[];
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<NewYearSearch>;
}): Promise<Metadata> {
  const params = await searchParams;
  const title = shareHeading(cleanHeadingPart(params.n), greetingTitle(params.t));
  return {
    title,
    description: SHARE_DESCRIPTION,
    openGraph: {
      title,
      description: SHARE_DESCRIPTION,
    },
    twitter: {
      card: "summary_large_image",
      title,
    },
  };
}

export default function NewYearPage({
  searchParams,
}: {
  searchParams: Promise<NewYearSearch>;
}) {
  return (
    <Suspense fallback={<NewYearFallback />}>
      <NewYearGreeting searchParams={searchParams} />
    </Suspense>
  );
}

function NewYearFallback() {
  return (
    <main className="fireworks-page">
      <div className="fireworks-copy">
        <h1>{DEFAULT_NEWYEAR_TITLE}</h1>
      </div>
    </main>
  );
}

async function NewYearGreeting({
  searchParams,
}: {
  searchParams: Promise<NewYearSearch>;
}) {
  const params = await searchParams;
  const name = cleanHeadingPart(params.n);
  const title = params.t === undefined ? DEFAULT_NEWYEAR_TITLE : greetingTitle(params.t);
  const shareTitle = shareHeading(name, title);
  return (
    <>
      <meta property="og:title" content={shareTitle} />
      <meta property="og:description" content={SHARE_DESCRIPTION} />
      <meta name="twitter:title" content={shareTitle} />
      <FireworksShow
        name={name}
        title={title}
        nameFromLink={params.n !== undefined}
        titleFromLink={params.t !== undefined}
      />
    </>
  );
}
