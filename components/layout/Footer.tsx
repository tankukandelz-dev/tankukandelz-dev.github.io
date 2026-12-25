"use client";
import { FaFacebookF, FaInstagram, FaLine, FaXTwitter } from "react-icons/fa6";
import { pages, ui, type PageKey } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { navHref, safeUrl, telHref } from "@/lib/links";
import { Logo } from "./Logo";
import type { ReactNode } from "react";

const socials = [
  ["instagram", "Instagram", FaInstagram],
  ["facebook", "Facebook", FaFacebookF],
  ["line", "LINE", FaLine],
  ["x", "X", FaXTwitter],
] as const;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-lg text-gold">{title}</h2>
      <ul className="mt-3 text-[0.9375rem] leading-relaxed text-cream/85">{children}</ul>
    </div>
  );
}

export function Footer({ lang, onHome = false }: { lang: Locale; onHome?: boolean }) {
  const { branches, company, services, menu, news, layout } = useContent();
  const { phone, email, address } = company.contact;
  const link = "block py-1.5 hover:text-gold";
  return (
    <footer data-edit="company" className="bg-charcoal text-cream">
      <div className="shell grid gap-x-10 gap-y-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_.8fr_1fr_1.5fr_1.4fr] lg:py-20">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-[0.9375rem] text-cream/85">{company.intro[lang]}</p>
          <ul className="mt-6 flex gap-2.5">
            {socials.map(([key, name, Icon]) => {
              const url = safeUrl(company.social[key]);
              const box = "grid size-11 place-items-center border";
              return (
                <li key={key}>
                  {url ? (
                    <a href={url} aria-label={name} target="_blank" rel="noreferrer" className={`${box} border-gold/60 hover:bg-gold hover:text-charcoal`}><Icon aria-hidden /></a>
                  ) : (
                    <span role="img" aria-label={`${name}: ${ui.tba[lang]}`} title={`${name}: ${ui.tba[lang]}`} className={`${box} border-cream/20 text-cream/50`}><Icon aria-hidden /></span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <Column title={ui.quickLinks[lang]}>
          {(Object.keys(pages) as PageKey[]).filter((k) => !layout.find((s) => s.id === pages[k].anchor)?.hidden && (k !== "news" || news.items.length > 0)).map((k) => (
            <li key={k}><a className={link} href={navHref(k, lang, onHome)}>{menu[k][lang]}</a></li>
          ))}
        </Column>
        <Column title={menu.services[lang]}>
          {services.items.map((s, i) => (
            <li key={i}><a className={link} href={navHref("services", lang, onHome)}>{s.title[lang]}</a></li>
          ))}
        </Column>
        <Column title={menu.branches[lang]}>
          {branches.items.map((b) => (
            <li key={b.id}><a className={link} href={navHref("branches", lang, onHome)}>{b.name[lang]}</a></li>
          ))}
        </Column>
        <Column title={ui.contactInfo[lang]}>
          <li className="py-1.5">{address[lang] || ui.tba[lang]}</li>
          <li className="py-1.5">{ui.phone[lang]}: {phone ? <a className="hover:text-gold" href={telHref(phone)}>{phone}</a> : ui.tba[lang]}</li>
          <li className="py-1.5">{ui.email[lang]}: {email ? <a className="hover:text-gold" href={`mailto:${email}`}>{email}</a> : ui.tba[lang]}</li>
        </Column>
      </div>
      <div className="border-t border-cream/15">
        <p lang="en" className="shell py-6 text-sm text-cream/75">{company.copyright}</p>
      </div>
    </footer>
  );
}
