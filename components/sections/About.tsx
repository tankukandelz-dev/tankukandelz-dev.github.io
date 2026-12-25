"use client";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { PageButton } from "../ui/DialogProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

export function About({ lang }: { lang: Locale }) {
  const { about } = useContent();
  return (
    <section id="about" data-edit="about" aria-labelledby="about-title" className="section-y bg-cream">
      <div className="shell grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <SettlingImage src={about.image} alt={about.imageAlt[lang]} sizes="(min-width: 1024px) 46vw, 100vw" className="aspect-[4/5] max-h-[46rem] w-full" />
        <div>
          <SectionHeading id="about-title" title={about.title} lang={lang} />
          <p className="mt-8 max-w-[38rem] text-lead">{about.text[lang]}</p>
          <PageButton page="about" lang={lang} variant="burgundy" className="mt-9">{about.button[lang]}</PageButton>
        </div>
      </div>
    </section>
  );
}
