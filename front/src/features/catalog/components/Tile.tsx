import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { Photo } from "@/shared/ui/Photo";

/** Items named in the description line before "+N more". The line itself is clamped to two lines. */
const MAX_ITEMS = 5;

type TileProps = {
  href: ComponentProps<typeof Link>["href"];
  title: string;
  /**
   * The card photo. Leave it out for a text-only card. `null` keeps the image area and shows
   * `placeholder` there, so a grid where some photos are still missing stays even.
   */
  imageUrl?: string | null;
  /** Shown in the image area while `imageUrl` is null. */
  placeholder?: string;
  /** What the card leads to (e.g. the equipment a business needs), written as one short line. */
  items?: string[];
  /** Label for the items left out of the line, e.g. "+11 more". */
  moreLabel?: (count: number) => string;
  size?: "large" | "small";
};

/** "Bone saws, mincers, bowl cutters." Names after the first start lower case, unless they start with an acronym. */
function itemsLine(items: string[]): string {
  const lower = (name: string) =>
    name.length > 1 && name[1] === name[1].toLocaleLowerCase() ? name[0].toLocaleLowerCase() + name.slice(1) : name;
  return `${items.map((name, i) => (i === 0 ? name : lower(name))).join(", ")}.`;
}

/**
 * The catalog card: optional image, title, a short line of what's inside with "+N more", and an arrow.
 * The whole card is one link. Used by every catalog grid and the home page, so they all match.
 */
export function Tile({ href, title, imageUrl, placeholder, items = [], moreLabel, size = "large" }: TileProps) {
  const large = size === "large";
  const shown = items.slice(0, MAX_ITEMS);
  const hidden = items.length - shown.length;

  return (
    <li>
      <Link href={href} className="group flex h-full flex-col border border-ink/10 bg-paper transition-colors hover:border-ink">
        {imageUrl !== undefined && (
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
        )}

        <div className={cn("flex flex-1 flex-col", large ? "p-card-sm sm:p-card" : "p-4")}>
          <h3 className={large ? undefined : "text-base font-semibold [font-stretch:100%]"}>{title}</h3>

          {shown.length > 0 && <p className="text-muted mt-2 line-clamp-2 text-small">{itemsLine(shown)}</p>}
          {hidden > 0 && moreLabel && <p className="text-muted mt-1 text-sm">{moreLabel(hidden)}</p>}

          <span className="mt-auto pt-4">
            <ArrowIcon className="size-5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </span>
        </div>
      </Link>
    </li>
  );
}

/** Responsive grid of tiles. `dense` fits more, smaller tiles per row. */
export function TileGrid({ dense = false, children }: { dense?: boolean; children: ReactNode }) {
  return (
    <ul className={cn("grid auto-rows-fr gap-4 sm:gap-6", dense ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3")}>
      {children}
    </ul>
  );
}

/** A card photo for a group that has none of its own: the first of its items that has one. */
export function firstImage(items: { imageUrl: string | null }[]): string | null {
  return items.find((item) => item.imageUrl)?.imageUrl ?? null;
}
