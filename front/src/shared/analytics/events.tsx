"use client";

import { type ComponentProps, useEffect, useRef } from "react";
import { track } from "./meta-pixel";

/** Sends ViewContent once when a product page opens. Only the product and category names, nothing personal. */
export function TrackViewContent({ name, category }: { name: string; category: string }) {
  // Remembers the last product sent, so effects that run twice (React dev mode) don't send it twice.
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (sent.current === name) return;
    sent.current = name;
    track("ViewContent", { content_name: name, content_category: category });
  }, [name, category]);
  return null;
}

/** The sales email link. A click sends the Contact event (no address or other data in the event). */
export function EmailLink(props: ComponentProps<"a">) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track("Contact");
        props.onClick?.(e);
      }}
    />
  );
}
