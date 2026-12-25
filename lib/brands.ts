import { defaultContent, type Brand, type Content } from "@/content/site";
import { localePath, type Locale } from "./i18n";

export const findBrand = (brands: Content["brands"], slug: string) => brands.items.find((b) => b.slug === slug);
export const brandBranches = (branches: Content["branches"], brand: Brand) => branches.items.filter((b) => b.brand === brand.slug);

/** Brands in site.json have their own address. One added in the editor uses the shared page until it is saved into site.json. */
export const brandPath = (slug: string) =>
  findBrand(defaultContent.brands, slug) ? `/restaurants/${slug}` : `/restaurants/view#${slug}`;
export const brandHref = (slug: string, lang: Locale) => localePath(lang, brandPath(slug));
