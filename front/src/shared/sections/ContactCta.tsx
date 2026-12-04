import { getTranslations } from "next-intl/server";
import { EmailLink } from "@/shared/analytics/events";
import { QUOTE_HASH, siteConfig } from "@/shared/config/site";
import { emailHref } from "@/shared/lib/contact";
import { Section } from "@/shared/ui/Section";
import { ContactButton, QuoteButton } from "./QuoteButton";

/**
 * Closing call to action, used at the end of every page. "Request a quote" opens the booking popup
 * and "Contact us" the message popup (both mounted once in the layout). The email comes from shared/config/site.ts.
 */
export async function ContactCta() {
  const [t, tf] = await Promise.all([getTranslations("contact"), getTranslations("contact.form")]);

  const channels = [
    { key: "email", value: siteConfig.contact.email, href: emailHref() },
  ] as const;

  return (
    <Section id={QUOTE_HASH}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="eyebrow text-muted">{t("eyebrow")}</p>
          <h2 className="mt-5">{t("title")}</h2>
          <p className="text-muted mt-6 max-w-xl">{t("text")}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <QuoteButton className="w-full sm:w-auto">{tf("open")}</QuoteButton>
            <ContactButton variant="outlineDark" className="w-full sm:w-auto">
              {t("message.open")}
            </ContactButton>
          </div>
        </div>

        <dl className="border-t border-ink lg:col-span-5 lg:self-end">
          {channels.map((c) => (
            <div key={c.key} className="border-line flex items-baseline justify-between gap-6 border-b py-5">
              <dt className="text-muted text-small">{t(`channels.${c.key}`)}</dt>
              <dd className="text-end">
                {c.href ? (
                  <EmailLink href={c.href} dir="ltr" className="font-medium underline-offset-4 hover:underline">
                    {c.value}
                  </EmailLink>
                ) : (
                  <span className="text-muted">{t("comingSoon")}</span>
                )}
              </dd>
            </div>
          ))}
          <div className="border-line flex items-baseline justify-between gap-6 border-b py-5">
            <dt className="text-muted text-small">{t("channels.markets")}</dt>
            <dd className="text-end font-medium">{t("marketsValue")}</dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}
