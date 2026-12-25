import { HomePage } from "@/components/pages/HomePage";
import { defaultContent } from "@/content/site";
import type { Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata({ lang: (await params).lang as Locale, ...defaultContent.seo });
}

export default async function Page({ params }: Props) {
  return <HomePage lang={(await params).lang as Locale} />;
}
