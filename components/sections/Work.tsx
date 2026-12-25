"use client";
import { ui } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { PageButton } from "../ui/DialogProvider";
import { SampleTag, SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

/* Two interlocking pairs: large-small, then small-large. */
const layout = [
  ["lg:col-span-7", "aspect-[3/2] lg:aspect-auto lg:h-[31rem]", "(min-width: 1024px) 56vw, 100vw"],
  ["lg:col-span-5", "aspect-[3/2] lg:aspect-auto lg:h-[31rem]", "(min-width: 1024px) 40vw, 100vw"],
  ["lg:col-span-5", "aspect-[3/2] lg:aspect-auto lg:h-[31rem]", "(min-width: 1024px) 40vw, 100vw"],
  ["lg:col-span-7", "aspect-[3/2] lg:aspect-auto lg:h-[31rem]", "(min-width: 1024px) 56vw, 100vw"],
];

export function Work({ lang }: { lang: Locale }) {
  const { work } = useContent();
  return (
    <section id="work" data-edit="work" aria-labelledby="work-title" className="section-y bg-charcoal text-cream">
      <div className="shell">
        <div className="grid items-end gap-6 lg:grid-cols-2">
          <SectionHeading id="work-title" title={work.title} lang={lang} tone="dark" />
          <p className="max-w-md text-lead text-cream/90 lg:justify-self-end">{work.intro[lang]}</p>
        </div>
        <ul className="mt-12 grid gap-x-6 gap-y-10 lg:mt-16 lg:grid-cols-12 lg:gap-y-14">
          {work.items.map((w, i) => {
            const [span, frame, sizes] = layout[i % layout.length];
            return (
              <li key={i} data-edit-item={i} className={span}>
                <SettlingImage src={w.image} alt={w.alt[lang]} sizes={sizes} className={frame} />
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-card">{w.title[lang]}</h3>
                    <p className="mt-1 text-cream/80">{w.text[lang]}</p>
                  </div>
                  {w.placeholder && <SampleTag tone="dark">{ui.sample[lang]}</SampleTag>}
                </div>
              </li>
            );
          })}
        </ul>
        <PageButton page="work" lang={lang} className="mt-14">{work.button[lang]}</PageButton>
      </div>
    </section>
  );
}
