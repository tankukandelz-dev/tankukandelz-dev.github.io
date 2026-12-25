"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { ui } from "@/content/site";
import { useContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { navHref } from "@/lib/links";
import { ARCH, archPath } from "@/lib/arch";
import { Button } from "../ui/Button";
import { Lattice } from "../ui/Lattice";

/** Burgundy screen over the photograph with one cusped window left open. */
function Screen({ id, x, y, width, height, crop = ARCH.height, className }: { crop?: number; id: string; x: string; y: string; width: string; height: string; className: string }) {
  const box = { x, y, width, height, viewBox: `0 0 ${ARCH.width} ${crop}`, preserveAspectRatio: "xMidYMax meet" };
  return (
    <svg aria-hidden className={`absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <mask id={id}>
          <rect width="100%" height="100%" fill="#fff" />
          <svg {...box}><path d={archPath()} fill="#000" /></svg>
        </mask>
        <linearGradient id={`${id}-g`} x1="0" x2="1">
          <stop offset="0" stopColor="#3a1019" stopOpacity=".95" />
          <stop offset=".5" stopColor="#3a1019" stopOpacity=".86" />
          <stop offset="1" stopColor="#3a1019" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-g)`} mask={`url(#${id})`} />
      <svg {...box} fill="none" stroke="#c9a45c">
        <motion.path d={archPath({ close: false })} strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: [0.4, 0, 0.2, 1] }} />
        <motion.path d={archPath({ inset: 12, close: false })} strokeWidth=".9" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, delay: 0.25, ease: [0.4, 0, 0.2, 1] }} />
      </svg>
    </svg>
  );
}

export function Hero({ lang }: { lang: Locale }) {
  const { hero } = useContent();
  return (
    <section id="top" data-edit="hero" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-burgundy-deep text-cream">
      <div className="relative h-[42svh] min-h-72 sm:h-[52svh] shrink-0 lg:absolute lg:inset-0 lg:h-auto">
        {/* On small screens the photograph is wider than its frame, so the summit sits in the window. */}
        <motion.div className="absolute inset-y-0 -left-[78%] w-[178%] lg:left-0 lg:w-full" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}>
          <Image src={hero.image} alt="" fill preload fetchPriority="high" quality={85} sizes="(min-width: 1024px) 100vw, 178vw" className="object-cover object-[50%_10%] lg:object-[70%_50%]" />
        </motion.div>
        <Screen id="hero-m" className="lg:hidden" crop={350} x="5%" y="22%" width="90%" height="78%" />
        <Screen id="hero-d" className="hidden lg:block" x="57%" y="14%" width="37%" height="86%" />
        <div className="absolute inset-0 hidden text-gold opacity-[0.13] [mask-image:linear-gradient(to_right,black,transparent_52%)] lg:block"><Lattice size={96} /></div>
      </div>

      <div className="shell relative flex grow flex-col justify-center pb-10 pt-8 lg:min-h-svh lg:pb-24 lg:pt-32">
        <div className="lg:w-[54%] lg:pr-8">
          <h1 className={`whitespace-pre-line text-hero ${lang === "ja" ? "text-[clamp(1.75rem,1rem+2.3vw,3.05rem)]!" : ""}`}>{hero.title[lang]}</h1>
          <p className="mt-5 max-w-xl text-lead text-cream/90 lg:mt-7">{hero.text[lang]}</p>
          <div className="mt-7 flex flex-wrap gap-3.5 lg:mt-10">
            <Button href={navHref("about", lang, true)}>{hero.primary[lang]}</Button>
            <Button variant="outline" href={navHref("services", lang, true)}>{hero.secondary[lang]}</Button>
          </div>
        </div>
        <a href="#about" className="absolute bottom-0 left-[clamp(1.25rem,4vw,3.5rem)] hidden items-end gap-3 text-sm lg:flex">
          <span aria-hidden className="block h-16 w-px overflow-hidden bg-cream/25"><span className="scroll-cue-line block h-full bg-gold" /></span>
          <span className="pb-3">{ui.scroll[lang]}</span>
        </a>
      </div>
    </section>
  );
}
