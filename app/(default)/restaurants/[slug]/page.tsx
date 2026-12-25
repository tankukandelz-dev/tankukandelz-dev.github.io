import { notFound } from "next/navigation";
import { RestaurantPage } from "@/components/pages/RestaurantPage";
import { defaultContent } from "@/content/site";
import { brandPath, findBrand } from "@/lib/brands";
import { defaultLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => defaultContent.brands.items.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const brand = findBrand(defaultContent.brands, (await params).slug);
  return brand && pageMetadata({ lang: defaultLocale, path: brandPath(brand.slug), title: brand.name, description: brand.text, image: brand.photos[0]?.src });
}

export default async function Page({ params }: Props) {
  const brand = findBrand(defaultContent.brands, (await params).slug);
  if (!brand) notFound();
  return <RestaurantPage slug={brand.slug} lang={defaultLocale} />;
}
