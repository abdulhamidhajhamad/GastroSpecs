import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { catalogApi, catalogPaths, firstImage, Tile, TileGrid } from "@/features/catalog";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";

/** The main equipment categories as catalog cards. Hidden when the catalog API is unavailable. */
export async function Categories() {
  const locale = await getLocale();
  const [t, tc, categories] = await Promise.all([
    getTranslations("home.categories"),
    getTranslations("catalog"),
    catalogApi.categories(locale),
  ]);
  if (!categories?.length) return null;

  return (
    <Section id="categories" tone="muted">
      <SectionHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        aside={
          <Link href={catalogPaths.equipmentView} className="inline-flex shrink-0 items-center gap-2 font-medium hover:underline">
            {t("viewAll")}
            <ArrowIcon />
          </Link>
        }
      />
      <div className="mt-10 lg:mt-12">
        <TileGrid dense>
          {categories.map((c) => (
            <Tile
              key={c.slug}
              href={catalogPaths.category(c.slug)}
              title={c.name}
              imageUrl={c.imageUrl ?? firstImage(c.children)}
              placeholder={tc("grid.noImage")}
              chips={c.children.map((child) => child.name)}
              moreLabel={(count) => tc("business.more", { count })}
              size="small"
            />
          ))}
        </TileGrid>
      </div>
    </Section>
  );
}
