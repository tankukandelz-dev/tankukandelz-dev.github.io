"use client";
import Image from "next/image";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { ui } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { japanIslands, japanMain, osakaOnJapan, osakaZoom, osakaZoomLines, prefectureLines } from "@/lib/map-data";
import { BranchButton, useDialog } from "../ui/DialogProvider";
import { Lattice } from "../ui/Lattice";
import { SectionHeading } from "../ui/SectionHeading";

export function Branches({ lang }: { lang: Locale }) {
  const { branches } = useContent();
  const [active, setActive] = useState(branches.items[0]?.id);
  const open = useDialog();
  const pinned = branches.items.filter((b) => b.pin);
  return (
    <section id="branches" data-edit="branches" aria-labelledby="branches-title" className="section-y overflow-hidden bg-cream">
      <div className="shell grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <SectionHeading id="branches-title" title={branches.title} lang={lang} />
          <p className="mt-6 max-w-lg text-lead">{branches.intro[lang]}</p>

          <div className="relative mt-10">
            <svg viewBox="180 0 480 474" role="img" aria-label={ui.mapLabel[lang]} className="w-full">
              <path d={japanMain} fill="#641e2b" fillOpacity=".16" />
              <path d={prefectureLines} fill="none" stroke="#f8f3e9" strokeWidth=".9" />
              <path d={osakaOnJapan} fill="#641e2b" />
              <path d="M356 331L262 252" stroke="#c9a45c" strokeWidth="1.4" />
              <circle cx="358" cy="341" r="17" fill="none" stroke="#c9a45c" strokeWidth="1.8" />
              <g transform="translate(492 62) scale(.64)"><path d={japanIslands} fill="#641e2b" fillOpacity=".3" /></g>
              <path d="M496 462V396L536 364H652" fill="none" stroke="#252525" strokeOpacity=".25" strokeWidth="1" />
            </svg>

            <div className="absolute left-0 top-0 w-[42%]">
              <svg viewBox="-6 -4 226 312" className="w-full overflow-visible" role="group" aria-label={ui.osaka[lang]}>
                <path d={osakaZoom} fill="#641e2b" />
                <path d={osakaZoomLines} fill="none" stroke="#f8f3e9" strokeOpacity=".2" strokeWidth=".8" />
                {pinned.map((b) => {
                  const on = b.id === active;
                  return (
                    <g
                      key={b.id}
                      role="button"
                      tabIndex={0}
                      aria-label={b.name[lang]}
                      transform={`translate(${b.pin!.x} ${b.pin!.y})`}
                      className="cursor-pointer outline-offset-4"
                      onMouseEnter={() => setActive(b.id)}
                      onFocus={() => setActive(b.id)}
                      onClick={() => open({ type: "branch", id: b.id })}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open({ type: "branch", id: b.id }))}
                    >
                      <circle r="11" fill="transparent" />
                      <circle r={on ? 8.5 : 0} fill="none" stroke="#c9a45c" strokeWidth="1.4" className="transition-all duration-300" />
                      <circle r="4.6" fill="#c9a45c" />
                      <g className="hidden sm:block">
                        <path d={`M${b.pin!.labelX < 0 ? -10 : 10} 0L${b.pin!.labelX} ${b.pin!.labelY}`} stroke="#c9a45c" strokeWidth="1" />
                        <text x={b.pin!.labelX + (b.pin!.labelX < 0 ? -5 : 5)} y={b.pin!.labelY + 4} textAnchor={b.pin!.labelX < 0 ? "end" : "start"} fontSize="12.5" fill="#252525" fontWeight={on ? 700 : 500}>{b.pin!.label[lang]}</text>
                      </g>
                    </g>
                  );
                })}
              </svg>
              <p className="font-display text-lg text-burgundy">{ui.osaka[lang]}</p>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-5 self-center">
          {branches.items.map((b, i) => {
            const on = b.id === active;
            return (
              <li
                key={b.id}
                data-edit-item={i}
                onMouseEnter={() => setActive(b.id)}
                onFocus={() => setActive(b.id)}
                className={`grid grid-cols-[6.5rem_1fr] bg-white transition-shadow duration-300 sm:grid-cols-[11rem_1fr] ${on ? "shadow-[inset_0_0_0_2px_var(--color-gold)]" : "shadow-[inset_0_0_0_1px_rgb(100_30_43/0.18)]"}`}
              >
                <div className="relative m-0.5 grid place-items-center overflow-hidden bg-burgundy text-cream">
                  {b.image ? (
                    <Image src={b.image} alt={b.name[lang]} fill sizes="11rem" className="object-cover" />
                  ) : (
                    <>
                      <Lattice size={44} className="text-gold opacity-45" />
                      <span className="relative bg-burgundy px-2 py-1 text-center text-xs leading-snug">{ui.photoSoon[lang]}</span>
                    </>
                  )}
                </div>
                <div className="p-5 sm:p-7">
                  <h3 className="text-xl">{b.name[lang]}</h3>
                  <p className="mt-2 flex items-center gap-2 text-[0.9375rem]"><MapPin aria-hidden className="size-4 shrink-0 text-burgundy" />{b.city[lang]}</p>
                  <div className="mt-1"><BranchButton id={b.id} label={`${branches.button[lang]}: ${b.name[lang]}`}>{branches.button[lang]}</BranchButton></div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
