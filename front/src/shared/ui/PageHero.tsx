import type { ReactNode } from "react";
import { Container } from "./Container";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  lead?: string;
  children?: ReactNode;
};

/** Opening block of inner pages (about, services, brand): black panel, page H1, short lead. */
export function PageHero({ eyebrow, title, lead, children }: PageHeroProps) {
  return (
    <section data-tone="dark" className="bg-ink text-paper">
      <Container className="py-section-sm lg:py-section">
        <p className="eyebrow text-steel">{eyebrow}</p>
        <h1 className="mt-6 max-w-4xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-steel">{lead}</p>}
        {children}
      </Container>
    </section>
  );
}
