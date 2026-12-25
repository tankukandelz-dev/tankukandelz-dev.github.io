import type { MetadataRoute } from "next";
import { defaultContent, pages, siteUrl } from "@/content/site";
import { localePath, locales } from "@/lib/i18n";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.values(pages).filter((p) => p.ready).map((p) => p.path),
    ...defaultContent.brands.items.map((b) => `/restaurants/${b.slug}`),
  ];
  return paths.flatMap((path) => locales.map((l) => ({ url: siteUrl + localePath(l, path) })));
}
