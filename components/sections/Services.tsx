"use client";
import { ui } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { Button } from "../ui/Button";
import { PageButton } from "../ui/DialogProvider";
import { Rosette } from "../ui/Lattice";
import { SettlingImage } from "../ui/SettlingImage";
import { SampleTag, SectionHeading } from "../ui/SectionHeading";

export function Services({ lang }: { lang: Locale }) {
  const { services } = useContent();
  return (
    <section id="services" data-edit="services" aria-labelledby="services-title" className="section-y bg-white">
      <div className="shell">
        <div className="grid items-end gap-6 lg:grid-cols-2">
          <SectionHeading id="services-title" title={services.title} lang={lang} />
          <p className="max-w-md text-lead lg:justify-self-end">{services.intro[lang]}</p>
        </div>
        {/* One frame divided into panes, like the panes of a lattice window */}
        <ul className={`mt-12 grid gap-px border border-burgundy/20 bg-burgundy/20 lg:mt-16 ${services.items.length === 1 ? "" : services.items.length % 3 === 0 || services.items.length > 4 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
          {services.items.map((s, i) => (
            <li key={i} data-edit-item={i} className="group flex flex-col bg-white p-7 transition-colors duration-300 hover:bg-burgundy hover:text-cream sm:p-9">
              <div className="flex items-start justify-between gap-4">
                {s.image ? <SettlingImage src={s.image} alt="" sizes="(min-width: 1024px) 28vw, 100vw" className="aspect-[3/2] w-full" /> : <Rosette index={i} className="size-20 text-burgundy transition-colors duration-300 group-hover:text-gold" />}
                {s.placeholder && <span className="group-hover:invert"><SampleTag>{ui.sample[lang]}</SampleTag></span>}
              </div>
              <h3 className="mt-8 text-card">{s.title[lang]}</h3>
              <p className="mb-6 mt-3">{s.text[lang]}</p>
              {s.section ? (
                <Button href={`#${s.section}`} variant="text" className="mt-auto self-start" aria-label={`${services.link[lang]}: ${s.title[lang]}`}>{services.link[lang]}</Button>
              ) : (
              <PageButton page="services" lang={lang} variant="text" className="mt-auto self-start" label={`${services.link[lang]}: ${s.title[lang]}`}>{services.link[lang]}</PageButton>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
