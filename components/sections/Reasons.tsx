"use client";
import { Award, Globe, HeartHandshake, Sprout } from "lucide-react";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { SectionHeading } from "../ui/SectionHeading";

const icons = { culture: Globe, quality: Award, care: HeartHandshake, growth: Sprout };

export function Reasons({ lang }: { lang: Locale }) {
  const { reasons } = useContent();
  return (
    <section id="reasons" data-edit="reasons" aria-labelledby="reasons-title" className="section-y bg-white">
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start"><SectionHeading id="reasons-title" title={reasons.title} lang={lang} /></div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {reasons.items.map((r, i) => {
            const Icon = icons[r.icon] ?? Globe;
            return (
              <li key={i} data-edit-item={i} className="bg-cream p-7 sm:p-9">
                <span className="grid h-16 w-13 place-items-center rounded-t-full bg-burgundy pt-2 text-gold"><Icon aria-hidden strokeWidth={1.5} className="size-6" /></span>
                <h3 className="mt-7 text-card">{r.title[lang]}</h3>
                <p className="mt-3">{r.text[lang]}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
