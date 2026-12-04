import { getTranslations } from "next-intl/server";
import { QUOTE_HASH } from "@/shared/config/site";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { ButtonLink } from "@/shared/ui/ButtonLink";
import { Section } from "@/shared/ui/Section";

/** Short teaser for dealers and distributors; the full offer is on the services page. */
export async function Traders() {
  const t = await getTranslations("home.traders");

  return (
    <Section id="traders" tone="dark">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-steel">{t("eyebrow")}</p>
          <h2 className="mt-5">{t("title")}</h2>
          <p className="mt-5 text-steel">{t("text")}</p>
        </div>
        <ButtonLink href={`#${QUOTE_HASH}`} variant="outline" className="w-full sm:w-auto">
          {t("cta")}
          <ArrowIcon />
        </ButtonLink>
      </div>
    </Section>
  );
}
