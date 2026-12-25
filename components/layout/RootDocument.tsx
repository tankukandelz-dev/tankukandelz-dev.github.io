import "@/app/fonts";
import "@/app/globals.css";
import type { ReactNode } from "react";
import { ui } from "@/content/site";
import { ContentProvider } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { EditorButton } from "../editor/EditorButton";
import { DialogProvider } from "../ui/DialogProvider";
import { MotionProvider } from "../ui/MotionProvider";

/** The <html> document shared by both languages. */
export function RootDocument({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="fixed left-4 top-3 z-50 -translate-y-24 bg-gold px-5 py-3 font-bold text-charcoal focus:translate-y-0">{ui.skip[lang]}</a>
        <MotionProvider>
          <ContentProvider>
            <DialogProvider lang={lang}>{children}</DialogProvider>
            <EditorButton />
          </ContentProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
