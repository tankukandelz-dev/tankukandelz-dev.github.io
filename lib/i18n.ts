export const locales = ["en", "ja"] as const;
export type Locale = (typeof locales)[number];

/** The language shown at "/". The other one lives under its own prefix ("/ja"). */
export const defaultLocale: Locale = "en";
export const otherLocales = locales.filter((l) => l !== defaultLocale);

/** A piece of text in both languages. */
export type Text = Record<Locale, string>;

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** Adds the language prefix: localePath("ja", "/about") -> "/ja/about" */
export function localePath(lang: Locale, path = "/") {
  const prefix = lang === defaultLocale ? "" : `/${lang}`;
  return `${prefix}${path === "/" ? "" : path}` || "/";
}
