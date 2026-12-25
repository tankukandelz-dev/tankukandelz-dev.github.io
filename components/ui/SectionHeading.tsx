import type { Locale, Text } from "@/lib/i18n";

/** Section title in the chosen language, with the other language set quietly beneath it. */
export function SectionHeading({ title, lang, tone = "light", id }: { title: Text; lang: Locale; tone?: "light" | "dark"; id?: string }) {
  const other: Locale = lang === "en" ? "ja" : "en";
  return (
    <div>
      <h2 id={id} className={`text-title ${tone === "dark" ? "text-cream" : "text-burgundy"}`}>{title[lang]}</h2>
      <p lang={other} className={`mt-3 font-display text-lg ${tone === "dark" ? "text-gold" : "text-charcoal/75"}`}>{title[other]}</p>
    </div>
  );
}
export function SampleTag({ children, tone = "light" }: { children: string; tone?: "light" | "dark" }) {
  return (
    <span className={`inline-block shrink-0 border px-2 py-0.5 text-xs leading-normal ${tone === "dark" ? "border-cream/35 text-cream/80" : "border-charcoal/25 text-charcoal/70"}`}>
      {children}
    </span>
  );
}
