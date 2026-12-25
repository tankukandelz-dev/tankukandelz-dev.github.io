"use client";
import { MapPin } from "lucide-react";
import { ui, type Brand } from "@/content/site";
import { brandLooks } from "@/lib/brand-looks";
import { brandBranches, brandHref } from "@/lib/brands";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { LogoMark } from "../layout/Logo";
import { BrandName } from "../ui/BrandName";
import { Button } from "../ui/Button";
import { Lattice } from "../ui/Lattice";
import { SampleTag, SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

/** One brand: photographs above, the brand's own colored panel below. Reused on brand pages. */
export function BrandCard({ brand, lang, wide = false }: { brand: Brand; lang: Locale; wide?: boolean }) {
  const { brands, branches } = useContent();
  const look = brandLooks[brand.look] ?? brandLooks.classic;
  const [first, second] = brand.photos;
  const places = brandBranches(branches, brand);
  return (
    <article data-edit="brands" data-edit-item={brands.items.indexOf(brand)} className={`flex h-full flex-col ${wide ? "lg:grid lg:grid-cols-[1.3fr_1fr]" : ""}`}>
      <div className={`relative grid grid-cols-[1.9fr_1fr] gap-1 ${wide ? "h-72 sm:h-96 lg:h-full lg:min-h-[30rem]" : "h-64 sm:h-80"}`}>
        {first && <SettlingImage src={first.src} alt={first.alt[lang]} sizes={wide ? "(min-width: 1024px) 38vw, 66vw" : "(min-width: 1024px) 32vw, 66vw"} className={second ? "" : "col-span-2"} />}
        {second && <SettlingImage src={second.src} alt={second.alt[lang]} sizes="(min-width: 1024px) 18vw, 34vw" />}
        {brand.samplePhotos && <span className="absolute left-3 top-3 bg-charcoal/80 leading-none"><SampleTag tone="dark">{ui.sample[lang]}</SampleTag></span>}
      </div>
      <div className={`relative isolate flex grow flex-col overflow-hidden p-7 sm:p-10 ${look.panel}`}>
        <div className="absolute inset-0 -z-10 text-gold opacity-20 [mask-image:linear-gradient(to_bottom_left,black,transparent_45%)]"><Lattice kind={look.pattern} size={54} /></div>
        <BrandName brand={brand} lang={lang} />
        <p className="mt-6 max-w-[34rem]">{brand.text[lang]}</p>
        <ul className="mb-8 mt-6 flex flex-col gap-1.5 text-[0.9375rem]" aria-label={brands.locations[lang]}>
          {places.map((b) => (
            <li key={b.id} className="flex items-start gap-2.5"><MapPin aria-hidden className={`mt-1 size-4 shrink-0 ${look.accent}`} />{b.pin && places.length > 1 ? `${b.pin.label[lang]}${lang === "ja" ? "（" : " ("}${b.city[lang]}${lang === "ja" ? "）" : ")"}` : b.city[lang]}</li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
          <Button href={brandHref(brand.slug, lang)} aria-label={`${brands.button[lang]}: ${brand.name[lang]}`}>{brands.button[lang]}</Button>
          <p className="flex items-center gap-2 text-sm text-cream/85"><LogoMark className="size-5 text-gold" />{brands.operatedBy[lang]}</p>
        </div>
      </div>
    </article>
  );
}

export function Brands({ lang }: { lang: Locale }) {
  const { brands } = useContent();
  const { items } = brands;
  // 1 brand: one wide card. 2 or 4: pairs. 3, 5 and more: up to three across.
  const columns = items.length === 1 ? "" : items.length === 2 || items.length === 4 ? "lg:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3";
  return (
    <section id="restaurants" data-edit="brands" aria-labelledby="brands-title" className="section-y bg-cream">
      <div className="shell">
        <div className="grid items-end gap-6 lg:grid-cols-2">
          <SectionHeading id="brands-title" title={brands.title} lang={lang} />
          <p className="max-w-lg text-lead lg:justify-self-end">{brands.intro[lang]}</p>
        </div>
        <ul className={`mt-12 grid grid-cols-[minmax(0,1fr)] gap-8 lg:mt-16 ${columns}`}>
          {items.map((b) => <li key={b.slug}><BrandCard brand={b} lang={lang} wide={items.length === 1} /></li>)}
        </ul>
      </div>
    </section>
  );
}
