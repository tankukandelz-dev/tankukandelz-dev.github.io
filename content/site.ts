/* ==================================================================
   WEBSITE CONTENT
   All text, photos and contact details are in site.json, in English ("en")
   and Japanese ("ja"). They can be changed on the page with the
   "Edit website" button, or by editing site.json directly.
   This file describes the shape of that content for the code.
================================================================== */
import type { Text } from "@/lib/i18n";
import json from "./site.json";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export type PageKey = "home" | "about" | "news" | "services" | "work" | "branches" | "contact";
export type BrandLook = "bar" | "heritage" | "classic"; // see lib/brand-looks.ts
export type Photo = { src: string; alt: Text };
export type Dish = { name: Text; text?: Text; price?: string };
export type Brand = {
  slug: string; // web address: /restaurants/<slug>
  look: BrandLook;
  logo: string;
  lettering: { main: string; sub?: string };
  name: Text;
  text: Text;
  photos: Photo[];
  samplePhotos?: boolean;
  menu: { title: Text; dishes: Dish[] }[];
};
export type Branch = {
  id: string;
  brand?: string; // slug of the restaurant brand it belongs to
  name: Text;
  city: Text;
  address: Text;
  phone: string;
  hours: Text;
  mapQuery: string;
  image: string;
  /** Position on the Osaka map, and how far from it the name sits. */
  pin?: { x: number; y: number; label: Text; labelX: number; labelY: number } | null;
};
export type Background = "cream" | "white" | "burgundy" | "charcoal";
/** A section added by the owner. */
export type Extra = { id: string; title: Text; text: Text; image: string; imageSide: "left" | "right"; background: Background; button: { label: Text; url: string } };

export type NewsItem = { id: string; date: string; title: Text; text: Text; image: string; link: string; placeholder?: boolean };

export type Content = {
  company: {
    logo: string;
    name: Text;
    intro: Text;
    contact: { phone: string; email: string; address: Text };
    social: { instagram: string; facebook: string; line: string; x: string };
    copyright: string;
  };
  menu: Record<PageKey, Text>;
  hero: { image: string; title: Text; text: Text; primary: Text; secondary: Text };
  about: { title: Text; image: string; imageAlt: Text; text: Text; button: Text };
  news: { title: Text; intro: Text; items: NewsItem[] };
  services: { title: Text; intro: Text; link: Text; items: { title: Text; text: Text; image?: string; placeholder?: boolean; section?: string }[] };
  brands: {
    title: Text; intro: Text; button: Text; operatedBy: Text; locations: Text; menu: Text; menuSoon: Text;
    photos: Text; viewLocations: Text; back: Text; others: Text; parentText: Text; items: Brand[];
  };
  work: { title: Text; intro: Text; button: Text; items: { title: Text; text: Text; image: string; alt: Text; placeholder?: boolean }[] };
  branches: { title: Text; intro: Text; button: Text; items: Branch[] };
  reasons: { title: Text; items: { icon: "culture" | "quality" | "care" | "growth"; title: Text; text: Text }[] };
  cta: { title: Text; text: Text; button: Text };
  extras: Extra[];
  /** Order of the homepage sections below the opening. Extra sections use their own id. */
  layout: { id: string; hidden?: boolean }[];
  seo: { title: Text; description: Text };
};
export type ContentKey = keyof Content;

export const defaultContent = json as Content;

/* ---------- Pages ----------
   When you build a page, change `ready` to true. Every menu item and
   button that belongs to it then opens the page by itself. Until then,
   the menu scrolls to the matching homepage section (`anchor`).      */
export const pages: Record<PageKey, { path: string; anchor: string; ready: boolean }> = {
  home: { path: "/", anchor: "top", ready: true },
  about: { path: "/about", anchor: "about", ready: false },
  news: { path: "/news", anchor: "news", ready: false },
  services: { path: "/services", anchor: "services", ready: false },
  work: { path: "/work", anchor: "work", ready: false },
  branches: { path: "/branches", anchor: "branches", ready: false },
  contact: { path: "/contact", anchor: "contact", ready: false },
};

/* ---------- Small interface words ---------- */
export const ui = {
  skip: { en: "Skip to main content", ja: "本文へ移動" },
  menu: { en: "Open menu", ja: "メニューを開く" },
  close: { en: "Close", ja: "閉じる" },
  mainNav: { en: "Main", ja: "メイン" },
  language: { en: "Language", ja: "言語" },
  scroll: { en: "Scroll", ja: "スクロール" },
  sample: { en: "Sample", ja: "サンプル" },
  photoSoon: { en: "Photo to be added", ja: "写真は後日掲載" },
  tba: { en: "To be added", ja: "後日掲載" },
  phone: { en: "Phone", ja: "電話番号" },
  email: { en: "Email", ja: "メール" },
  address: { en: "Address", ja: "所在地" },
  hours: { en: "Hours", ja: "営業時間" },
  openMap: { en: "Open in Google Maps", ja: "Googleマップで開く" },
  call: { en: "Call", ja: "電話する" },
  quickLinks: { en: "Quick links", ja: "ページ一覧" },
  contactInfo: { en: "Contact", ja: "お問い合わせ先" },
  osaka: { en: "Osaka", ja: "大阪府" },
  mapLabel: { en: "Map of Japan with Osaka highlighted", ja: "大阪府を強調した日本地図" },
  readMore: { en: "Read more", ja: "続きを読む" },
  readLess: { en: "Show less", ja: "閉じる" },
  olderNews: { en: "Show older news", ja: "過去のお知らせを見る" },
  newsLink: { en: "Open link", ja: "リンクを開く" },
  notFound: { en: "This restaurant is no longer listed.", ja: "このレストランは現在掲載されていません。" },
  soonTitle: { en: "This page is on its way", ja: "このページは準備中です" },
  soonText: {
    en: "We are still preparing it. In the meantime, please call us and we will gladly help.",
    ja: "現在ページを準備しております。お急ぎの方はお電話にてお問い合わせください。",
  },
} satisfies Record<string, Text>;
