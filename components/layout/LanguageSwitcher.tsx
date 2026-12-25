import { ui } from "@/content/site";
import { localePath, locales, type Locale } from "@/lib/i18n";

const names: Record<Locale, [short: string, full: string]> = { ja: ["日本語", "日本語"], en: ["EN", "English"] };

/** Links to the same page in the other language, keeping the visitor's place on the homepage. */
export function LanguageSwitcher({ lang, path = "/", section }: { lang: Locale; path?: string; section?: string }) {
  return (
    <div role="group" aria-label={ui.language[lang]} className="flex items-center text-sm font-medium">
      {[...locales].reverse().map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className="h-3.5 w-px bg-current opacity-40" />}
          <a
            href={localePath(l, path) + (section && section !== "top" ? `#${section}` : "")}
            hrefLang={l}
            lang={l}
            aria-label={names[l][1]}
            aria-current={l === lang ? "true" : undefined}
            className={`px-2.5 py-3 ${l === lang ? "underline decoration-gold decoration-2 underline-offset-[6px]" : "opacity-80 hover:opacity-100"}`}
          >
            {names[l][0]}
          </a>
        </span>
      ))}
    </div>
  );
}
