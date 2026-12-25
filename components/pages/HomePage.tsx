"use client";
import type { ComponentType } from "react";
import { siteUrl } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { PageShell } from "../layout/PageShell";
import { About } from "../sections/About";
import { Branches } from "../sections/Branches";
import { Brands } from "../sections/Brands";
import { CallToAction } from "../sections/CallToAction";
import { ExtraSection } from "../sections/Extra";
import { Hero } from "../sections/Hero";
import { News } from "../sections/News";
import { Reasons } from "../sections/Reasons";
import { Services } from "../sections/Services";
import { Work } from "../sections/Work";

const sections: Record<string, ComponentType<{ lang: Locale }>> = {
  about: About, news: News, services: Services, restaurants: Brands, work: Work, branches: Branches, reasons: Reasons, contact: CallToAction,
};

export function HomePage({ lang }: { lang: Locale }) {
  const { company, layout, extras } = useContent();
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name.en,
    alternateName: company.name.ja,
    url: siteUrl,
    ...(company.contact.phone && { telephone: company.contact.phone }),
    ...(company.contact.address.ja && { address: company.contact.address[lang] }),
  };
  return (
    <PageShell lang={lang} current="home" overHero>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <Hero lang={lang} />
      {layout.filter((s) => !s.hidden).map(({ id }) => {
        const Section = sections[id];
        if (Section) return <Section key={id} lang={lang} />;
        const extra = extras.find((x) => x.id === id);
        return extra && <ExtraSection key={id} extra={extra} lang={lang} />;
      })}
    </PageShell>
  );
}
