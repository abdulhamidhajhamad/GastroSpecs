import { ContactCta } from "@/shared/sections/ContactCta";
import { Audience } from "./components/Audience";
import { Categories } from "./components/Categories";
import { Hero } from "./components/Hero";
import { OrganizationJsonLd } from "./components/OrganizationJsonLd";
import { Traders } from "./components/Traders";
import { Why } from "./components/Why";

/** Hero, three ways in, the categories, why us and how we work, a dealers teaser, then the closing call to action. */
export function HomePage() {
  return (
    <>
      <OrganizationJsonLd />
      <Hero />
      <Audience />
      <Categories />
      <Why />
      <Traders />
      <ContactCta />
    </>
  );
}
