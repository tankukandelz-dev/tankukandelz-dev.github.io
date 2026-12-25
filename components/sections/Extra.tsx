"use client";
import type { Background, Extra } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { safeUrl } from "@/lib/links";
import { Button } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

const grounds: Record<Background, [section: string, dark: boolean]> = {
  cream: ["bg-cream", false],
  white: ["bg-white", false],
  burgundy: ["bg-burgundy text-cream", true],
  charcoal: ["bg-charcoal text-cream", true],
};

/** A section the owner added: heading, text, and optionally a photo and a button. */
export function ExtraSection({ extra, lang }: { extra: Extra; lang: Locale }) {
  const { extras } = useContent();
  const [ground, dark] = grounds[extra.background] ?? grounds.white;
  const url = safeUrl(extra.button.url);
  return (
    <section id={extra.id} data-edit="extras" data-edit-item={extras.findIndex((x) => x.id === extra.id)} className={`section-y ${ground}`}>
      <div className={`shell grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:gap-20 ${extra.image ? "lg:grid-cols-2" : ""}`}>
        {extra.image && <SettlingImage src={extra.image} alt="" sizes="(min-width: 1024px) 46vw, 100vw" className={`aspect-[4/3] ${extra.imageSide === "right" ? "lg:order-2" : ""}`} />}
        <div>
          <SectionHeading title={extra.title} lang={lang} tone={dark ? "dark" : "light"} />
          <p className="mt-8 max-w-[42rem] text-lead">{extra.text[lang]}</p>
          {url && extra.button.label[lang] && (
            <Button variant={dark ? "gold" : "burgundy"} className="mt-9" href={url} {...(url.startsWith("https:") ? { target: "_blank", rel: "noreferrer" } : {})}>{extra.button.label[lang]}</Button>
          )}
        </div>
      </div>
    </section>
  );
}
