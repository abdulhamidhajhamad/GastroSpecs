"use client";

import { useState } from "react";

/** Copies `text` to the clipboard and says so for a moment. For WeChat IDs, file paths and the like. */
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label}: ${text}`}
      className="shrink-0 border border-ink/15 px-2 py-0.5 text-xs text-smoke transition-colors hover:border-ink hover:text-ink"
    >
      {copied ? "Copied" : label}
    </button>
  );
}
