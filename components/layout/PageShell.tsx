import type { ReactNode } from "react";
import type { PageKey } from "@/content/site";
import type { Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Header + content + footer. Wrap every page in this. */
export function PageShell({ lang, current, path, overHero, children }: { lang: Locale; current?: PageKey; path?: string; overHero?: boolean; children: ReactNode }) {
  return (
    <>
      <Header lang={lang} current={current} path={path} overHero={overHero} />
      <main id="main" tabIndex={-1} className={`outline-none ${overHero ? "" : "pt-[4.75rem]"}`}>{children}</main>
      <Footer lang={lang} onHome={current === "home"} />
    </>
  );
}
