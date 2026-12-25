import { RestaurantView } from "@/components/pages/RestaurantView";
import { defaultLocale } from "@/lib/i18n";

export const metadata = { title: "Restaurant", robots: { index: false } };
export default function Page() {
  return <RestaurantView lang={defaultLocale} />;
}
