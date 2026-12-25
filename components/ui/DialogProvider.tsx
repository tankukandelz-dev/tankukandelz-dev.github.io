"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X, Phone, MapPin } from "lucide-react";
import { pages, ui, type PageKey } from "@/content/site";
import { useContent } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { telHref } from "@/lib/links";
import { Button, buttonClass } from "./Button";

type View = { type: "contact" } | { type: "soon" } | { type: "branch"; id: string };
const Ctx = createContext<(view: View) => void>(() => {});
export const useDialog = () => useContext(Ctx);

export function DialogProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  const { branches, company } = useContent();
  const ref = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View | null>(null);
  const open = useCallback((v: View) => setView(v), []);
  useEffect(() => {
    if (view && !ref.current?.open) ref.current?.showModal();
  }, [view]);

  const branch = view?.type === "branch" ? branches.items.find((b) => b.id === view.id) : undefined;
  const title = branch ? branch.name[lang] : view?.type === "soon" ? ui.soonTitle[lang] : company.name[lang];
  const phone = branch?.phone ?? company.contact.phone;
  const rows: [string, string][] = branch
    ? [[ui.address[lang], branch.address[lang]], [ui.phone[lang], branch.phone], [ui.hours[lang], branch.hours[lang]]]
    : [
        [ui.phone[lang], company.contact.phone || ui.tba[lang]],
        ...(view?.type === "contact"
          ? ([[ui.email[lang], company.contact.email || ui.tba[lang]], [ui.address[lang], company.contact.address[lang] || ui.tba[lang]]] as [string, string][])
          : []),
      ];

  return (
    <Ctx.Provider value={open}>
      {children}
      <dialog
        ref={ref}
        aria-labelledby="dialog-title"
        onClose={() => setView(null)}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(34rem,calc(100vw-2.5rem))] bg-white p-0 text-charcoal"
      >
        <div className="border-t-4 border-gold p-7 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <h2 id="dialog-title" className="text-2xl text-burgundy">{title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label={ui.close[lang]} className="-mr-3 -mt-2 grid size-11 shrink-0 place-items-center hover:text-burgundy">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          {view?.type === "soon" && <p className="mt-4">{ui.soonText[lang]}</p>}
          <dl className="mt-6 divide-y divide-charcoal/15 border-y border-charcoal/15">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-x-6 py-3 sm:grid-cols-[6rem_1fr]">
                <dt className="text-sm text-charcoal/70">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            {phone && (
              <Button variant="burgundy" href={telHref(phone)}><Phone aria-hidden className="size-4" />{ui.call[lang]}</Button>
            )}
            {branch && (
              <a
                className="inline-flex min-h-12 items-center gap-2.5 border border-burgundy px-6 text-[0.9375rem] font-bold text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapQuery)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin aria-hidden className="size-4" />{ui.openMap[lang]}
              </a>
            )}
          </div>
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

/**
 * Button that belongs to one of the site's pages.
 * Page ready -> opens it. Not ready yet -> short notice (or contact details for "contact").
 */
export function PageButton({ page, lang, variant = "gold", className, label, children }: {
  page: PageKey; lang: Locale; variant?: "gold" | "outline" | "burgundy" | "text"; className?: string; label?: string; children: ReactNode;
}) {
  const open = useDialog();
  if (pages[page].ready) {
    return <a href={localePath(lang, pages[page].path)} aria-label={label} className={buttonClass(variant, className)}>{children}</a>;
  }
  return (
    <Button variant={variant} className={className} aria-label={label} aria-haspopup="dialog" onClick={() => open({ type: page === "contact" ? "contact" : "soon" })}>
      {children}
    </Button>
  );
}
export function BranchButton({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const open = useDialog();
  return <Button variant="text" className="text-burgundy" aria-label={label} aria-haspopup="dialog" onClick={() => open({ type: "branch", id })}>{children}</Button>;
}
