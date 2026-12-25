"use client";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { ARCH, archPath } from "@/lib/arch";
import { PageButton } from "../ui/DialogProvider";
import { Lattice } from "../ui/Lattice";

export function CallToAction({ lang }: { lang: Locale }) {
  const { cta } = useContent();
  return (
    <section id="contact" data-edit="cta" aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-burgundy text-cream">
      <div className="absolute inset-0 -z-10 text-gold opacity-30 [mask-image:linear-gradient(to_right,black,transparent_34%,transparent_66%,black)]"><Lattice size={88} /></div>
      {/* Nested arches: a doorway opening onto another */}
      <svg aria-hidden viewBox={`0 0 ${ARCH.width} ${ARCH.height}`} preserveAspectRatio="xMidYMin meet" className="absolute left-1/2 top-10 -z-10 h-[76rem] w-[47rem] max-w-none -translate-x-1/2" fill="none" stroke="#c9a45c">
        <path d={archPath()} fill="#641e2b" strokeWidth="1.2" />
        <path d={archPath({ inset: 9, close: false })} strokeWidth=".6" />
      </svg>
      <div className="shell flex flex-col items-center pb-28 pt-56 text-center sm:pt-64 lg:pb-32 lg:pt-72">
        <h2 id="cta-title" className={`max-w-[34rem] whitespace-pre-line ${lang === "ja" ? "text-[clamp(1.55rem,1rem+2vw,2.6rem)]" : "text-title"}`}>{cta.title[lang]}</h2>
        <p className="mt-6 max-w-[31rem] text-lead">{cta.text[lang]}</p>
        <PageButton page="contact" lang={lang} className="mt-9">{cta.button[lang]}</PageButton>
      </div>
    </section>
  );
}
