"use client";
import Image from "next/image";
import { useContent } from "@/lib/content";

/**
 * Temporary mark: two letter Ds, one inside the other.
 * Add a logo under "Company and contact" in the editor to replace it.
 */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 44 44" className={className} fill="none" stroke="currentColor">
      <path d="M5 4h14a18 18 0 0 1 0 36H5z" strokeWidth="2.4" />
      <path d="M12 12h7a10 10 0 0 1 0 20h-7z" strokeWidth="2.4" />
    </svg>
  );
}
export function Logo() {
  const { company } = useContent();
  if (company.logo) return <Image src={company.logo} alt={company.name.ja} width={320} height={96} className="h-12 w-auto object-contain" />;
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="size-10 shrink-0 text-gold" />
      <span className="font-display leading-tight">
        <span lang="ja" className="block text-xl font-medium">{company.name.ja}</span>
        <span lang="en" className="block text-[0.8125rem] opacity-80">{company.name.en}</span>
      </span>
    </span>
  );
}
