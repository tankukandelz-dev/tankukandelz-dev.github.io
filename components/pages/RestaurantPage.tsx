"use client";
import Image from "next/image";
import { ArrowLeft, Clock, MapPin, Phone } from "lucide-react";
import { siteUrl, ui } from "@/content/site";
import { brandLooks } from "@/lib/brand-looks";
import { brandBranches, brandHref, brandPath, findBrand } from "@/lib/brands";
import { useContent } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { telHref } from "@/lib/links";
import { LogoMark } from "../layout/Logo";
import { PageShell } from "../layout/PageShell";
import { BrandCard } from "../sections/Brands";
import { BrandName } from "../ui/BrandName";
import { Button } from "../ui/Button";
import { Lattice } from "../ui/Lattice";
import { SampleTag, SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

/**
 * One page for every restaurant brand, filled from the website content.
 * Sections: opening photo, introduction, menu, photos, locations, parent company.
 */
export function RestaurantPage({ slug, lang }: { slug: string; lang: Locale }) {
  const { brands, branches, company } = useContent();
  const brand = findBrand(brands, slug);
  if (!brand) {
    return (
      <PageShell lang={lang} path={brandPath(slug)}>
        <section className="shell section-y min-h-[60svh]">
          <h1 className="text-title text-burgundy">{ui.notFound[lang]}</h1>
          <Button variant="burgundy" className="mt-8" href={`${localePath(lang)}#restaurants`}>{brands.back[lang]}</Button>
        </section>
      </PageShell>
    );
  }
  const item = brands.items.indexOf(brand);
  const look = brandLooks[brand.look] ?? brandLooks.classic;
  const places = brandBranches(branches, brand);
  const [main, second, ...more] = brand.photos;
  const others = brands.items.filter((b) => b.slug !== brand.slug);
  const structured = places.map((p) => ({
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: p.name[lang],
    url: siteUrl + brandHref(brand.slug, lang),
    telephone: p.phone,
    address: p.address[lang],
    parentOrganization: { "@type": "Organization", name: company.name.en, url: siteUrl },
  }));

  return (
    <PageShell lang={lang} path={brandPath(brand.slug)} overHero>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />

      {/* Opening */}
      <section data-edit="brands" data-edit-item={item} className={`relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden ${look.panel}`}>
        {main && <Image src={main.src} alt="" fill preload fetchPriority="high" quality={85} sizes="(min-width: 900px) 100vw, 160vh" className="-z-20 object-cover" />}
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-charcoal via-charcoal/50 to-charcoal/35" />
        <div className="shell pb-14 pt-36 lg:pb-20">
          <a href={`${localePath(lang)}#restaurants`} className="mb-8 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] hover:text-gold"><ArrowLeft aria-hidden className="size-4" />{brands.back[lang]}</a>
          <BrandName brand={brand} lang={lang} size="page" as="h1" />
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button href="#locations">{brands.viewLocations[lang]}</Button>
            <p className="flex items-center gap-2.5 text-[0.9375rem]"><LogoMark className="size-6 text-gold" />{brands.operatedBy[lang]}</p>
            {brand.samplePhotos && <SampleTag tone="dark">{ui.sample[lang]}</SampleTag>}
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section data-edit="brands" data-edit-item={item} className={`relative isolate overflow-hidden ${look.panel}`}>
        <div className="absolute inset-0 -z-10 text-gold opacity-15 [mask-image:linear-gradient(to_right,black,transparent_45%)]"><Lattice kind={look.pattern} size={80} /></div>
        <div className="shell section-y grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <p className="max-w-[34rem] font-display text-[clamp(1.4rem,1.1rem+1.2vw,2rem)] leading-relaxed">{brand.text[lang]}</p>
          {second && (
            <div className="relative">
              <SettlingImage src={second.src} alt={second.alt[lang]} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3]" />
              {brand.samplePhotos && <span className="absolute left-3 top-3 bg-charcoal/80 leading-none"><SampleTag tone="dark">{ui.sample[lang]}</SampleTag></span>}
            </div>
          )}
        </div>
      </section>

      {/* Menu */}
      <section id="menu" data-edit="brands" data-edit-item={item} aria-labelledby="menu-title" className="section-y bg-white">
        <div className="shell">
          <SectionHeading id="menu-title" title={brands.menu} lang={lang} />
          {brand.menu.length === 0 ? (
            <p className="mt-10 max-w-2xl border-l-2 border-gold py-2 pl-6 text-lead">{brands.menuSoon[lang]}</p>
          ) : (
            <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-2">
              {brand.menu.map((group, g) => (
                <div key={g}>
                  <h3 className="border-b border-burgundy/25 pb-3 text-2xl text-burgundy">{group.title[lang]}</h3>
                  <ul>
                    {group.dishes.map((d, n) => (
                      <li key={n} className="flex items-baseline justify-between gap-6 border-b border-charcoal/10 py-4">
                        <div><p className="font-bold">{d.name[lang]}</p>{d.text && <p className="text-[0.9375rem] text-charcoal/75">{d.text[lang]}</p>}</div>
                        {d.price && <p className="shrink-0 tabular-nums">{d.price}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* More photos: appears once a brand has three or more */}
      {more.length > 0 && (
        <section aria-labelledby="photos-title" className="section-y bg-charcoal text-cream">
          <div className="shell">
            <SectionHeading id="photos-title" title={brands.photos} lang={lang} tone="dark" />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p, n) => <li key={n}><SettlingImage src={p.src} alt={p.alt[lang]} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3]" /></li>)}
            </ul>
          </div>
        </section>
      )}

      {/* Locations */}
      <section id="locations" data-edit="branches" aria-labelledby="locations-title" className="section-y bg-cream">
        <div className="shell">
          <SectionHeading id="locations-title" title={brands.locations} lang={lang} />
          <ul className={`mt-12 grid grid-cols-[minmax(0,1fr)] gap-6 ${places.length > 1 ? "lg:grid-cols-2" : "max-w-3xl"}`}>
            {places.map((p) => (
              <li key={p.id} data-edit-item={branches.items.indexOf(p)} className="flex flex-col bg-white p-7 sm:p-10">
                <h3 className="text-2xl text-burgundy">{p.name[lang]}</h3>
                <dl className="my-6 flex flex-col gap-3">
                  {([[MapPin, ui.address, p.address[lang]], [Phone, ui.phone, p.phone], [Clock, ui.hours, p.hours[lang]]] as const).map(([Icon, label, value]) => (
                    <div key={label.en} className="flex items-start gap-3">
                      <dt><Icon aria-hidden className="mt-1.5 size-4 text-burgundy" /><span className="sr-only">{label[lang]}</span></dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3">
                  <Button variant="burgundy" href={telHref(p.phone)}>{ui.call[lang]}</Button>
                  <Button variant="text" className="text-burgundy" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery)}`}>{ui.openMap[lang]}</Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Parent company */}
      <section aria-label={company.name[lang]} className="bg-white py-16 lg:py-20">
        <div className="shell flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
          <LogoMark className="size-16 shrink-0 text-burgundy" />
          <p className="max-w-2xl grow">{brands.parentText[lang]}</p>
          <Button variant="burgundy" className="shrink-0" href={localePath(lang)}>{company.name[lang]}</Button>
        </div>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="others-title" className="bg-white pb-[clamp(4.5rem,9vw,8.5rem)]">
          <div className="shell">
            <h2 id="others-title" className="text-3xl text-burgundy">{brands.others[lang]}</h2>
            <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8">
              {others.slice(0, 2).map((b) => <li key={b.slug}><BrandCard brand={b} lang={lang} wide /></li>)}
            </ul>
          </div>
        </section>
      )}
    </PageShell>
  );
}
