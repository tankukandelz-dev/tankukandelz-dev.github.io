import { RestaurantView } from "@/components/pages/RestaurantView";
import type { Locale } from "@/lib/i18n";

export const metadata = { title: "Restaurant", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <RestaurantView lang={(await params).lang as Locale} />;
}
