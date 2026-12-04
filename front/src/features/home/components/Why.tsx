import { getTranslations } from "next-intl/server";
import { media } from "@/shared/config/media";
import { pad } from "@/shared/lib/format";
import { Photo } from "@/shared/ui/Photo";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { pillars, processSteps } from "../content";

/** Why GastroSpecs and how we work, in one section: what we do differently, then the six steps. */
export async function Why() {
  const [t, tMedia] = await Promise.all([getTranslations("home.why"), getTranslations("media")]);

  return (
    <Section id="about">
      <SectionHeader eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-16">
        <figure className="lg:col-span-7">
          <div className="relative aspect-video overflow-hidden bg-mist">
            <Photo
              src={media.kitchenDesign3d.src}
              alt={tMedia("kitchenDesign3d")}
              fill
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="text-muted mt-3 text-sm">{t("caption")}</figcaption>
        </figure>

        <ul className="border-t border-ink lg:col-span-5">
          {pillars.map((key, i) => (
            <li key={key} className="border-line flex gap-5 border-b py-6">
              <span className="text-muted font-mono text-xs leading-7">{pad(i + 1)}</span>
              <div>
                <h3>{t(`pillars.${key}.title`)}</h3>
                <p className="text-muted mt-2 text-small">{t(`pillars.${key}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-section-sm">{t("stepsTitle")}</h3>
      <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
        {processSteps.map((key, i) => (
          <li key={key} className="border-t border-ink pt-4">
            <span className="text-muted font-mono text-xs">{pad(i + 1)}</span>
            <p className="mt-2 font-semibold">{t(`steps.${key}.title`)}</p>
            <p className="text-muted mt-1 text-small">{t(`steps.${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
