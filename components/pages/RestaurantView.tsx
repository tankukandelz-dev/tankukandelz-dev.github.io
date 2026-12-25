"use client";
import { useEffect, useState } from "react";
import { useContent } from "@/lib/content";
import { findBrand } from "@/lib/brands";
import type { Locale } from "@/lib/i18n";
import { RestaurantPage } from "./RestaurantPage";

/** Shows the brand named after the # in the address. Used for brands added in the editor. */
export function RestaurantView({ lang }: { lang: Locale }) {
  const { brands } = useContent();
  const [asked, setAsked] = useState("");
  useEffect(() => {
    const read = () => {
      const name = decodeURIComponent(location.hash.slice(1));
      // #locations and similar are places on this page, not brands.
      if (name && !document.getElementById(name)) {
        setAsked(name);
        try { sessionStorage.setItem("dd-brand", name); } catch {}
      } else {
        try { setAsked((a) => a || sessionStorage.getItem("dd-brand") || ""); } catch {}
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (!asked) return null;
  return <RestaurantPage key={findBrand(brands, asked) ? asked : "none"} slug={asked} lang={lang} />;
}
