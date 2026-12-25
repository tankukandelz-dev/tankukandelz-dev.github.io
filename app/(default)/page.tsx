import { HomePage } from "@/components/pages/HomePage";
import { defaultContent } from "@/content/site";
import { defaultLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ lang: defaultLocale, ...defaultContent.seo });

export default function Page() {
  return <HomePage lang={defaultLocale} />;
}
