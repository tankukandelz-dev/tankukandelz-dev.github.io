import type { BrandLook } from "@/content/site";

/**
 * The visual identity of each restaurant brand. All looks use the company
 * colors, but each has its own ground color, lettering and lattice pattern.
 * To create a new look: add its name to BrandLook in content/site.ts and an entry here.
 */
export const brandLooks: Record<BrandLook, { panel: string; accent: string; lettering: string; pattern: "jali" | "asanoha" }> = {
  // Evening, modern: charcoal and gold, geometric lettering
  bar: {
    panel: "bg-charcoal text-cream",
    accent: "text-gold",
    lettering: "font-[Josefin_Sans] font-medium tracking-[0.02em]",
    pattern: "asanoha",
  },
  // Warm, traditional: burgundy, strong Indian-style lettering
  heritage: {
    panel: "bg-burgundy text-cream",
    accent: "text-gold",
    lettering: "font-[Rozha_One] tracking-[0.01em]",
    pattern: "jali",
  },
  // Quiet: the company's own lettering on deep burgundy
  classic: {
    panel: "bg-burgundy-deep text-cream",
    accent: "text-gold",
    lettering: "font-display",
    pattern: "jali",
  },
};
