import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { Photo } from "@/shared/ui/Photo";

/** Chips shown before "+N more", so long lists (Central kitchen) stay tidy. */
const MAX_CHIPS = 3;

type TileProps = {
  href: ComponentProps<typeof Link>["href"];
  title: string;
  imageUrl: string | null;
  /** Shown in the image area until an image is uploaded. */
  placeholder: string;
  /** Short tags under the title (e.g. the equipment a business needs). At most three are shown. */
  chips?: string[];
  /** Label for the chips left out, e.g. "+11 more". Needed when there can be more than three chips. */
  moreLabel?: (count: number) => string;
  size?: "large" | "small";
};

/**
 * The catalog card: image, title, then up to three chips and "+N more". The whole card is one link.
 * Used by every catalog grid and the home page, so they all match.
 */
export function Tile({ href, title, imageUrl, placeholder, chips = [], moreLabel, size = "large" }: TileProps) {
  const large = size === "large";
  const shown = chips.slice(0, MAX_CHIPS);
  const hidden = chips.length - shown.length;

  return (
    <li>
      <Link href={href} className="group flex h-full flex-col border border-ink/10 bg-paper transition-colors hover:border-ink">
        <div className={cn("relative w-full overflow-hidden bg-mist", large ? "aspect-[4/3]" : "aspect-square")}>
          {imageUrl ? (
            <Photo
              src={imageUrl}
              alt=""
              fill
              sizes={large ? "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" : "(min-width: 1024px) 18vw, 45vw"}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-sm text-smoke">{placeholder}</span>
          )}
        </div>

        <div className={cn("flex flex-1 flex-col gap-3", large ? "p-card-sm sm:p-card" : "p-4")}>
          <div className="flex items-start justify-between gap-3">
            <h3 className={cn("font-semibold [font-stretch:100%]", large ? "text-lg leading-snug" : "text-base leading-snug")}>
              {title}
            </h3>
            <ArrowIcon className="mt-1 shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </div>

          {shown.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {shown.map((chip) => (
                <li key={chip} className="bg-mist px-2.5 py-1 text-sm text-smoke">
                  {chip}
                </li>
              ))}
              {hidden > 0 && moreLabel && <li className="px-1 py-1 text-sm text-smoke">{moreLabel(hidden)}</li>}
            </ul>
          )}
        </div>
      </Link>
    </li>
  );
}

/** Responsive grid of tiles. `dense` fits more, smaller tiles per row. */
export function TileGrid({ dense = false, children }: { dense?: boolean; children: ReactNode }) {
  return (
    <ul className={cn("grid gap-4 sm:gap-6", dense ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3")}>
      {children}
    </ul>
  );
}

/** A card photo for a group that has none of its own: the first of its items that has one. */
export function firstImage(items: { imageUrl: string | null }[]): string | null {
  return items.find((item) => item.imageUrl)?.imageUrl ?? null;
}
