import type { Metadata } from "next";
import { defaultContent, siteUrl } from "@/content/site";
import { defaultLocale, localePath, locales, type Locale, type Text } from "./i18n";

/** Search and sharing details for one page in one language. */
export function pageMetadata({ lang, path = "/", title, description, image = "/images/og.jpg" }: { image?: string; lang: Locale; path?: string; title: Text; description: Text }): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: title[lang],
    description: description[lang],
    alternates: {
      canonical: localePath(lang, path),
      languages: { ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])), "x-default": localePath(defaultLocale, path) },
    },
    openGraph: {
      type: "website",
      siteName: defaultContent.company.name[lang],
      title: title[lang],
      description: description[lang],
      url: localePath(lang, path),
      locale: lang === "ja" ? "ja_JP" : "en_US",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image" },
  };
}
