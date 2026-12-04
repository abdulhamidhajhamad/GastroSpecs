"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { ensurePixel, META_PIXEL_ID, PIXEL_SCRIPT_URL, track, useConsent } from "./meta-pixel";

/**
 * Meta Pixel. Nothing is loaded until the visitor accepts cookies in the banner; with no pixel ID set,
 * nothing is loaded at all. `ensurePixel` sends `init` and the first PageView, route changes send the rest.
 */
export function MetaPixel() {
  const consent = useConsent();
  if (!META_PIXEL_ID || consent !== "granted") return null;

  return (
    <>
      <Script src={PIXEL_SCRIPT_URL} strategy="afterInteractive" />
      {/* useSearchParams needs a Suspense boundary so static pages can still be prerendered. */}
      <Suspense fallback={null}>
        <PageViews />
      </Suspense>
    </>
  );
}

/** Starts the pixel (first PageView), then sends a PageView for every client-side route change (path or query). */
function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastUrl = useRef<string | null>(null);

  useEffect(() => {
    const url = `${pathname}?${searchParams}`;
    if (lastUrl.current === null) ensurePixel(); // first render: ensurePixel sends this page's PageView
    else if (lastUrl.current !== url) track("PageView");
    lastUrl.current = url;
  }, [pathname, searchParams]);

  return null;
}
