import Image from "next/image";
import type { Brand } from "@/content/site";
import type { Locale } from "@/lib/i18n";
import { brandLooks } from "@/lib/brand-looks";

/** A brand's logo, or its name in the brand's own lettering until a logo is added. */
export function BrandName({ brand, lang, size = "card", as: Tag = "h3" }: { brand: Brand; lang: Locale; size?: "card" | "page"; as?: "h1" | "h3" }) {
  const look = brandLooks[brand.look] ?? brandLooks.classic;
  const { main, sub } = brand.lettering;
  if (brand.logo) {
    return (
      <Tag>
        <Image src={brand.logo} alt={brand.name[lang]} width={480} height={200} className={`w-auto object-contain object-left ${size === "page" ? "h-36" : "h-24"}`} />
      </Tag>
    );
  }
  return (
    <Tag className="leading-none! tracking-normal!">
      <span lang="en" aria-hidden={lang === "ja"} className={`block ${look.lettering} ${look.accent} ${size === "page" ? "text-[clamp(3rem,1.6rem+5.4vw,6.25rem)]" : "text-[clamp(2.25rem,1.6rem+2vw,3.25rem)]"} leading-[1.02]`}>{main}</span>
      {sub && <span lang="en" aria-hidden={lang === "ja"} className={`block font-display ${size === "page" ? "mt-3 text-2xl sm:text-3xl" : "mt-2 text-xl"}`}>{sub}</span>}
      {lang === "ja" && <span className={`block leading-normal ${size === "page" ? "mt-4 text-lg" : "mt-3 text-base"}`}>{brand.name.ja}</span>}
    </Tag>
  );
}
