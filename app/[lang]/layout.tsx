import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { RootDocument } from "@/components/layout/RootDocument";
import { isLocale, otherLocales } from "@/lib/i18n";

export const dynamicParams = false;
export const generateStaticParams = () => otherLocales.map((lang) => ({ lang }));

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <RootDocument lang={lang}>{children}</RootDocument>;
}
