import { pages, type PageKey } from "@/content/site";
import { localePath, type Locale } from "./i18n";

/** Where a menu item goes: its own page once ready, otherwise the homepage section. */
export function navHref(page: PageKey, lang: Locale, onHome: boolean) {
  const p = pages[page];
  if (p.ready && !(page === "home" && onHome)) return localePath(lang, p.path);
  return onHome ? `#${p.anchor}` : `${localePath(lang)}#${p.anchor}`;
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Only ordinary web, email, phone and same-page links are allowed in links typed by a person. */
export const safeUrl = (url: string) => (/^(https:\/\/|mailto:|tel:|#[\w-]+$)/i.test(url.trim()) ? url.trim() : "");
