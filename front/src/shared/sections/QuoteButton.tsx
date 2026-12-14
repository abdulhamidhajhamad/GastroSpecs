"use client";

import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { ctaClass } from "@/shared/ui/ButtonLink";
import { type LeadKind, useLeadDialog } from "./LeadDialogs";

type DialogButtonProps = {
  children: ReactNode;
  className?: string;
  /** "text": a plain text link look, for secondary actions next to the red button. */
  variant?: "primary" | "outline" | "outlineDark" | "text";
  size?: "sm" | "md";
  /** Runs before the dialog opens, e.g. to close the mobile menu. */
  onClick?: () => void;
};

type QuoteButtonProps = DialogButtonProps & {
  /** The machine the question is about, shown in the popup and in the email. Leave out for a general request. */
  product?: string;
};

function DialogButton({ kind, product, children, className, variant = "primary", size = "md", onClick }: QuoteButtonProps & { kind: LeadKind }) {
  const open = useLeadDialog(kind, product);
  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        open();
      }}
      className={
        variant === "text"
          ? cn("text-sm underline-offset-4 transition-colors hover:underline", className)
          : ctaClass(variant, size, className)
      }
    >
      {children}
    </button>
  );
}

/** Opens the quote popup in place (no scroll). Works anywhere under <LeadDialogs>. */
export const QuoteButton = (props: QuoteButtonProps) => <DialogButton kind="quote" {...props} />;

/** Opens the "Contact us" popup (name, phone, message). Works anywhere under <LeadDialogs>. */
export const ContactButton = (props: DialogButtonProps) => <DialogButton kind="contact" {...props} />;
