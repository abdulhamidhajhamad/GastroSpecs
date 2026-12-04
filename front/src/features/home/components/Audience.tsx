import NextLink from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { media } from "@/shared/config/media";
import { localeHref } from "@/shared/lib/routes";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { Photo } from "@/shared/ui/Photo";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { audienceCards } from "../content";

/** Three ways in, right under the hero: a full kitchen, single machines, or supply for dealers. */
export async function Audience() {
  const [t, locale] = await Promise.all([getTranslations("home.audience"), getLocale()]);

  return (
    <Section id="start">
      <SectionHeader eyebrow={t("eyebrow")} title={t("title")} />

      <ul className="mt-10 grid gap-4 sm:gap-6 md:grid-cols-3 lg:mt-12">
        {audienceCards.map(({ key, href, media: mediaKey }) => (
          <li key={key}>
            <NextLink
              href={localeHref(locale, href)}
              className="group flex h-full flex-col border border-ink/10 bg-paper transition-colors hover:border-ink"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                <Photo
                  src={media[mediaKey].src}
                  alt=""
                  fill
                  cropRatio={4 / 3}
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-card-sm sm:p-card">
                <div className="flex items-start justify-between gap-3">
                  <h3>{t(`items.${key}.title`)}</h3>
                  <ArrowIcon className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </div>
                <p className="text-muted text-small">{t(`items.${key}.text`)}</p>
              </div>
            </NextLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}
