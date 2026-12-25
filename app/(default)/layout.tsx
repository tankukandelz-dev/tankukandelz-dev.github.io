import type { ReactNode } from "react";
import { RootDocument } from "@/components/layout/RootDocument";
import { defaultLocale } from "@/lib/i18n";

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument lang={defaultLocale}>{children}</RootDocument>;
}
