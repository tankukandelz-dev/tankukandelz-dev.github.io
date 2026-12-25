"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { pages, ui, type PageKey } from "@/content/site";
import { useContent } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { navHref } from "@/lib/links";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { buttonClass } from "../ui/Button";

const allItems: PageKey[] = ["home", "about", "news", "services", "work", "branches"];

/**
 * `current` is the page being shown and `path` its address without the language prefix
 * (only needed for pages that are not in `pages`, such as restaurant pages).
 * `overHero` makes the bar see-through until the visitor scrolls.
 */
export function Header({ lang, current, path, overHero = false }: { lang: Locale; current?: PageKey; path?: string; overHero?: boolean }) {
  const { menu: names, layout, news } = useContent();
  const items = allItems.filter((k) => !layout.find((s) => s.id === pages[k].anchor)?.hidden && (k !== "news" || news.items.length > 0));
  const onHome = current === "home";
  const here = path ?? (current ? pages[current].path : "/");
  const [solid, setSolid] = useState(!overHero);
  const [section, setSection] = useState<string>("top");
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!overHero) return;
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overHero]);

  useEffect(() => {
    if (!onHome) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSection(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [onHome]);

  // Leaving the mobile layout with the menu open would trap the page behind it.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1100px)");
    const close = () => mq.matches && menu.current?.close();
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  const isActive = (k: PageKey) => (onHome ? pages[k].anchor === section : k === current);

  return (
    <header data-edit="menu" className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${solid ? "bg-cream text-charcoal shadow-[0_1px_0_rgb(37_37_37/0.12)]" : "text-cream"}`}>
      <div className="shell flex h-[4.75rem] items-center justify-between gap-6">
        <a href={onHome ? "#top" : localePath(lang)} className="shrink-0"><Logo /></a>

        <div className="hidden items-center gap-5 min-[1100px]:flex">
          <nav aria-label={ui.mainNav[lang]}>
            <ul className="flex items-center gap-5 xl:gap-7">
              {items.map((k) => (
                <li key={k}>
                  <a
                    href={navHref(k, lang, onHome)}
                    aria-current={isActive(k) ? (onHome ? "location" : "page") : undefined}
                    className={`relative block whitespace-nowrap py-3 text-[0.9375rem] font-medium after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 ${isActive(k) ? "after:scale-x-100" : "after:scale-x-0"}`}
                  >
                    {names[k][lang]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSwitcher lang={lang} path={here} section={onHome ? section : undefined} />
          <a href={navHref("contact", lang, onHome)} className={buttonClass("gold", `min-h-11! px-6! py-2! ${solid ? "hover:bg-burgundy! hover:text-white" : ""}`)}>{names.contact[lang]}</a>
        </div>

        <button type="button" aria-label={ui.menu[lang]} aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="-mr-2.5 grid size-12 place-items-center min-[1100px]:hidden">
          <Menu aria-hidden className="size-6" />
        </button>
      </div>

      <dialog ref={menu} aria-label={ui.mainNav[lang]} className="m-0 h-dvh max-h-none w-full max-w-none bg-burgundy text-cream">
        <div className="shell flex min-h-full flex-col pb-10">
          <div className="flex h-[4.75rem] shrink-0 items-center justify-between">
            <Logo />
            <button type="button" aria-label={ui.close[lang]} onClick={() => menu.current?.close()} className="-mr-2.5 grid size-12 place-items-center">
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <nav aria-label={ui.mainNav[lang]} className="my-auto py-6">
            <ul>
              {([...items, "contact"] as PageKey[]).map((k) => (
                <li key={k} className="border-b border-gold/30">
                  <a href={navHref(k, lang, onHome)} onClick={() => menu.current?.close()} className="block py-4 font-display text-[1.625rem] leading-snug">{names[k][lang]}</a>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSwitcher lang={lang} path={here} section={onHome ? section : undefined} />
        </div>
      </dialog>
    </header>
  );
}
