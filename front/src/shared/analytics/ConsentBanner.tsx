"use client";

import { cn } from "@/shared/lib/cn";
import { Container } from "@/shared/ui/Container";
import { ctaClass } from "@/shared/ui/ButtonLink";
import { META_PIXEL_ID, setConsent, useConsent } from "./meta-pixel";

export type ConsentLabels = { region: string; text: string; accept: string; decline: string };

/**
 * Cookie banner (GDPR): asks once, before any tracking loads. Accept and Decline are equally prominent.
 * Hidden when no pixel ID is set, since there is nothing to ask about.
 */
export function ConsentBanner({ labels }: { labels: ConsentLabels }) {
  const consent = useConsent();
  if (!META_PIXEL_ID || consent !== null) return null;

  const button = ctaClass("outline", "sm", "flex-1 sm:flex-none");

  return (
    <section aria-label={labels.region} className="fixed inset-x-0 bottom-0 z-[55] border-t border-graphite bg-ink text-paper">
      <Container className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <p className="text-small text-steel">{labels.text}</p>
        <div className="flex shrink-0 gap-3">
          <button type="button" onClick={() => setConsent("denied")} className={button}>
            {labels.decline}
          </button>
          <button type="button" onClick={() => setConsent("granted")} className={button}>
            {labels.accept}
          </button>
        </div>
      </Container>
    </section>
  );
}

/** Footer link that forgets the choice, so the banner asks again (consent can be withdrawn at any time). */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  if (!META_PIXEL_ID) return null;
  return (
    <button type="button" onClick={() => setConsent(null)} className={cn("underline-offset-4 hover:underline", className)}>
      {label}
    </button>
  );
}
