import type { ComponentProps, ReactNode } from "react";

type Variant = "gold" | "outline" | "burgundy" | "text";
const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 text-center text-[0.9375rem] font-bold leading-snug transition-colors duration-200";
const variants: Record<Variant, string> = {
  gold: "bg-gold px-7 py-3 text-charcoal hover:bg-cream",
  outline: "border border-current px-7 py-3 text-cream hover:border-cream hover:bg-cream hover:text-burgundy",
  burgundy: "bg-burgundy px-7 py-3 text-white hover:bg-burgundy-deep",
  text: "min-h-11 justify-start underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-current",
};
export const buttonClass = (variant: Variant = "gold", extra = "") => `${base} ${variants[variant]} ${extra}`;

/** A link that looks like a button. Pass `href` for a link, or `onClick` for an action. */
export function Button({
  variant = "gold",
  className = "",
  children,
  ...rest
}: { variant?: Variant; children: ReactNode } & (ComponentProps<"a"> | ComponentProps<"button">)) {
  if ("href" in rest && rest.href) {
    return <a className={buttonClass(variant, className)} {...(rest as ComponentProps<"a">)}>{children}</a>;
  }
  return <button type="button" className={buttonClass(variant, className)} {...(rest as ComponentProps<"button">)}>{children}</button>;
}
