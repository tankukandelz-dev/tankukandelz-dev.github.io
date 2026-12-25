"use client";
import { useState } from "react";
import { ui, type NewsItem } from "@/content/site";
import { useContent, useEditing } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { safeUrl } from "@/lib/links";
import { Button } from "../ui/Button";
import { SampleTag, SectionHeading } from "../ui/SectionHeading";
import { SettlingImage } from "../ui/SettlingImage";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function showDate(date: string, lang: Locale) {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return "";
  return lang === "ja" ? `${y}年${m}月${d}日` : `${d} ${months[m - 1]} ${y}`;
}

function Entry({ item, index, lang }: { item: NewsItem; index: number; lang: Locale }) {
  const [open, setOpen] = useState(false);
  const url = safeUrl(item.link);
  const text = item.text[lang];
  const more = !!item.image || !!url || text.length > (lang === "ja" ? 90 : 180) || text.includes("\n");
  return (
    <li data-edit-item={index} className="border-b border-burgundy/25 py-8 first:pt-0">
      <article className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="flex flex-wrap items-center gap-3 text-[0.9375rem] text-charcoal/80">
            <time dateTime={item.date}>{showDate(item.date, lang)}</time>
            {item.placeholder && <SampleTag>{ui.sample[lang]}</SampleTag>}
          </p>
          <h3 className="mt-2 text-2xl text-burgundy">{item.title[lang]}</h3>
          <p className={`mt-3 ${open || !more ? "" : "line-clamp-2"}`}>{text}</p>
          {open && url && <Button variant="burgundy" href={url} target="_blank" rel="noreferrer" className="mt-5">{ui.newsLink[lang]}</Button>}
          {more && <div><Button variant="text" className="mt-3 text-burgundy" aria-expanded={open} aria-label={`${ui[open ? "readLess" : "readMore"][lang]}: ${item.title[lang]}`} onClick={() => setOpen(!open)}>{ui[open ? "readLess" : "readMore"][lang]}</Button></div>}
        </div>
        {item.image && !open && <SettlingImage src={item.image} alt="" sizes="(min-width: 640px) 14rem, 100vw" className="aspect-[3/2] w-full sm:w-56" />}
        {item.image && open && <SettlingImage src={item.image} alt="" sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[3/2] w-full sm:col-span-2" />}
      </article>
    </li>
  );
}

export function News({ lang }: { lang: Locale }) {
  const { news } = useContent();
  const { store } = useEditing();
  const [all, setAll] = useState(false);
  const sorted = news.items.map((item, index) => ({ item, index })).sort((a, b) => b.item.date.localeCompare(a.item.date));
  if (!sorted.length && !store?.canEdit) return null;
  return (
    <section id="news" data-edit="news" aria-labelledby="news-title" className="section-y bg-white">
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading id="news-title" title={news.title} lang={lang} />
          <p className="mt-6 max-w-md">{news.intro[lang]}</p>
        </div>
        <div>
          {sorted.length === 0 && <p className="border-l-2 border-gold py-2 pl-6 text-lead">No news yet. Visitors cannot see this section until you add some.</p>}
          <ul>{(all ? sorted : sorted.slice(0, 4)).map(({ item, index }) => <Entry key={item.id} item={item} index={index} lang={lang} />)}</ul>
          {!all && sorted.length > 4 && <Button variant="burgundy" className="mt-9" onClick={() => setAll(true)}>{ui.olderNews[lang]}</Button>}
        </div>
      </div>
    </section>
  );
}
