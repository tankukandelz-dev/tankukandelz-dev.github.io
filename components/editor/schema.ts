import type { Branch, Brand, Content, ContentKey, Extra, NewsItem } from "@/content/site";

/* What can be changed in the editor. Each entry becomes a form. */
export type Item = Record<string, unknown>;
export type Field =
  | { t: "pair" | "text" | "image" | "toggle" | "pin" | "brand" | "date"; k: string; label: string; long?: boolean; help?: string; invert?: boolean }
  | { t: "select"; k: string; label: string; options: [string, string][]; help?: string }
  | { t: "list"; k: string; label: string; one: string; fields: Field[]; make: () => Item; name: (item: Item) => string; newFirst?: boolean; help?: string };
export type Panel = { key: ContentKey; label: string; about: string; anchor: string; fields: Field[] };

const both = (en = "", ja = "") => ({ en, ja });
export const newId = () => Math.random().toString(36).slice(2, 8);
/** Today where the editor is, as 2026-12-25 */
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};
const pairName = (k: string, other: string) => (i: Item) => {
  const v = i[k] as { en?: string; ja?: string } | undefined;
  return v?.en || v?.ja || other;
};
const heading: Field[] = [{ t: "pair", k: "title", label: "Heading" }];
const sample = (k: string, label = "This is only a sample"): Field => ({ t: "toggle", k, label, help: k === "placeholder" ? "Visitors cannot see samples. Turn this off when the real content is in." : "Turn this off when the photos are your own." });

export const panels: Panel[] = [
  {
    key: "company", label: "Company and contact", about: "Logo, phone, email, address, social media", anchor: "",
    fields: [
      { t: "image", k: "logo", label: "Company logo", help: "A PNG with a clear background looks best." },
      { t: "pair", k: "name", label: "Company name" },
      { t: "text", k: "contact.phone", label: "Phone" },
      { t: "text", k: "contact.email", label: "Email" },
      { t: "pair", k: "contact.address", label: "Address", long: true },
      { t: "pair", k: "intro", label: "Short introduction at the bottom of the page", long: true },
      { t: "text", k: "social.instagram", label: "Instagram link", help: "Starts with https://" },
      { t: "text", k: "social.facebook", label: "Facebook link" },
      { t: "text", k: "social.line", label: "LINE link" },
      { t: "text", k: "social.x", label: "X link" },
      { t: "text", k: "copyright", label: "Copyright line" },
    ],
  },
  {
    key: "menu", label: "Menu names", about: "The words in the top menu", anchor: "top",
    fields: (["home", "about", "news", "services", "work", "branches", "contact"] as const).map((k) => ({ t: "pair", k, label: { home: "Home", about: "About Us", news: "News", services: "Services", work: "Our Work", branches: "Our Branches", contact: "Contact" }[k] })),
  },
  {
    key: "hero", label: "Top of the page", about: "Main photo, headline and buttons", anchor: "top",
    fields: [
      { t: "image", k: "image", label: "Main photo", help: "Use a wide photo. The part right of the center shows in the arch." },
      { t: "pair", k: "title", label: "Headline", long: true },
      { t: "pair", k: "text", label: "Text", long: true },
      { t: "pair", k: "primary", label: "First button" },
      { t: "pair", k: "secondary", label: "Second button" },
    ],
  },
  {
    key: "about", label: "Who We Are", about: "Company introduction", anchor: "about",
    fields: [...heading, { t: "image", k: "image", label: "Photo" }, { t: "pair", k: "imageAlt", label: "What the photo shows", help: "Read aloud to visitors who cannot see it." }, { t: "pair", k: "text", label: "Text", long: true }, { t: "pair", k: "button", label: "Button" }],
  },
  {
    key: "news", label: "News", about: "New menus, holidays, openings", anchor: "news",
    fields: [
      {
        t: "list", k: "items", label: "News", one: "news item", newFirst: true, help: "The newest date shows first. With no news, visitors do not see this section.",
        name: (i) => `${pairName("title", "New news item")(i)}${i.date ? ` (${i.date})` : ""}`,
        make: () => ({ id: `news-${newId()}`, date: today(), title: both(), text: both(), image: "", link: "" }) satisfies NewsItem as unknown as Item,
        fields: [
          { t: "date", k: "date", label: "Date" }, { t: "pair", k: "title", label: "Title" }, { t: "pair", k: "text", label: "Text", long: true },
          { t: "image", k: "image", label: "Photo", help: "Optional." }, { t: "text", k: "link", label: "Link", help: "Optional. Starts with https://" }, sample("placeholder"),
        ],
      },
      ...heading, { t: "pair", k: "intro", label: "Introduction", long: true },
    ],
  },
  {
    key: "services", label: "What We Do", about: "Your services", anchor: "services",
    fields: [
      ...heading, { t: "pair", k: "intro", label: "Introduction", long: true },
      {
        t: "list", k: "items", label: "Services", one: "service", name: pairName("title", "New service"), make: () => ({ title: both(), text: both() }),
        fields: [{ t: "pair", k: "title", label: "Name" }, { t: "pair", k: "text", label: "Description", long: true }, { t: "image", k: "image", label: "Photo", help: "Optional. Without a photo, a pattern is shown." }, sample("placeholder")],
      },
    ],
  },
  {
    key: "brands", label: "Restaurant brands", about: "Brands, photos, food menus", anchor: "restaurants",
    fields: [
      ...heading, { t: "pair", k: "intro", label: "Introduction", long: true },
      {
        t: "list", k: "items", label: "Brands", one: "brand", name: (i) => (i as Brand).lettering?.main || "New brand",
        make: () => ({ slug: `restaurant-${newId()}`, look: "classic", logo: "", lettering: { main: "New brand", sub: "" }, name: both("New brand"), text: both(), photos: [], menu: [] }) satisfies Brand as unknown as Item,
        fields: [
          { t: "text", k: "lettering.main", label: "Name in large letters" },
          { t: "text", k: "lettering.sub", label: "Small line under it", help: "For example: Asian Dining & Bar" },
          { t: "pair", k: "name", label: "Full name" },
          { t: "image", k: "logo", label: "Logo", help: "Optional. Replaces the large letters." },
          { t: "select", k: "look", label: "Style", options: [["bar", "Modern: charcoal"], ["heritage", "Traditional: burgundy"], ["classic", "Classic: deep burgundy"]] },
          { t: "pair", k: "text", label: "Description", long: true },
          { t: "list", k: "photos", label: "Photos", one: "photo", help: "The first two show on the homepage.", name: pairName("alt", "Photo"), make: () => ({ src: "", alt: both() }), fields: [{ t: "image", k: "src", label: "Photo" }, { t: "pair", k: "alt", label: "What the photo shows" }] },
          sample("samplePhotos", "Show the “Sample” tag on the photos"),
          {
            t: "list", k: "menu", label: "Food menu", one: "menu group", help: "For example Curry, Noodles or Drinks.", name: pairName("title", "New group"), make: () => ({ title: both(), dishes: [] }),
            fields: [
              { t: "pair", k: "title", label: "Group name" },
              { t: "list", k: "dishes", label: "Dishes", one: "dish", name: pairName("name", "New dish"), make: () => ({ name: both(), text: both(), price: "" }), fields: [{ t: "pair", k: "name", label: "Dish" }, { t: "text", k: "price", label: "Price", help: "For example ¥980" }, { t: "pair", k: "text", label: "Description" }] },
            ],
          },
        ],
      },
      { t: "pair", k: "button", label: "Button on each brand" },
    ],
  },
  {
    key: "work", label: "Our Work", about: "Projects and activities", anchor: "work",
    fields: [
      ...heading, { t: "pair", k: "intro", label: "Introduction", long: true },
      {
        t: "list", k: "items", label: "Projects", one: "project", name: pairName("title", "New project"), make: () => ({ title: both(), text: both(), image: "", alt: both() }),
        fields: [{ t: "image", k: "image", label: "Photo" }, { t: "pair", k: "title", label: "Title" }, { t: "pair", k: "text", label: "Description", long: true }, { t: "pair", k: "alt", label: "What the photo shows" }, sample("placeholder")],
      },
      { t: "pair", k: "button", label: "Button" },
    ],
  },
  {
    key: "branches", label: "Our Branches", about: "Addresses, phones, hours, map", anchor: "branches",
    fields: [
      ...heading, { t: "pair", k: "intro", label: "Introduction", long: true },
      {
        t: "list", k: "items", label: "Branches", one: "branch", name: pairName("name", "New branch"),
        make: () => ({ id: `branch-${newId()}`, brand: "", name: both(), city: both(), address: both(), phone: "", hours: both(), mapQuery: "", image: "", pin: null }) satisfies Branch as unknown as Item,
        fields: [
          { t: "pair", k: "name", label: "Branch name" }, { t: "brand", k: "brand", label: "Restaurant brand" }, { t: "pair", k: "city", label: "City or area" },
          { t: "pair", k: "address", label: "Address", long: true }, { t: "text", k: "phone", label: "Phone" }, { t: "pair", k: "hours", label: "Opening hours" },
          { t: "text", k: "mapQuery", label: "Address for Google Maps", help: "The Japanese address works best." }, { t: "image", k: "image", label: "Photo" },
          { t: "pin", k: "pin", label: "Place on the Osaka map" },
        ],
      },
    ],
  },
  {
    key: "reasons", label: "Why Work With Us", about: "Your strengths", anchor: "reasons",
    fields: [
      ...heading,
      {
        t: "list", k: "items", label: "Reasons", one: "reason", name: pairName("title", "New reason"), make: () => ({ icon: "quality", title: both(), text: both() }),
        fields: [{ t: "select", k: "icon", label: "Icon", options: [["culture", "Globe"], ["quality", "Award"], ["care", "Handshake"], ["growth", "Plant"]] }, { t: "pair", k: "title", label: "Title" }, { t: "pair", k: "text", label: "Description", long: true }],
      },
    ],
  },
  {
    key: "cta", label: "Contact banner", about: "The burgundy section with the arch", anchor: "contact",
    fields: [{ t: "pair", k: "title", label: "Heading", long: true }, { t: "pair", k: "text", label: "Text", long: true }, { t: "pair", k: "button", label: "Button" }],
  },
  {
    key: "extras", label: "Your own sections", about: "Recruitment, events, anything new", anchor: "",
    fields: [
      {
        t: "list", k: "", label: "Sections", one: "section", name: pairName("title", "New section"),
        make: () => ({ id: `section-${newId()}`, title: both("New section"), text: both(), image: "", imageSide: "left", background: "white", button: { label: both(), url: "" } }) satisfies Extra as unknown as Item,
        fields: [
          { t: "pair", k: "title", label: "Heading" }, { t: "pair", k: "text", label: "Text", long: true }, { t: "image", k: "image", label: "Photo", help: "Optional." },
          { t: "select", k: "imageSide", label: "Photo side", options: [["left", "Left"], ["right", "Right"]] },
          { t: "select", k: "background", label: "Background", options: [["white", "White"], ["cream", "Cream"], ["burgundy", "Burgundy"], ["charcoal", "Charcoal"]] },
          { t: "pair", k: "button.label", label: "Button words", help: "Optional." }, { t: "text", k: "button.url", label: "Button link", help: "Starts with https://, mailto: or tel:" },
        ],
      },
    ],
  },
];

export const sectionNames: Record<string, string> = Object.fromEntries(panels.filter((p) => p.anchor && p.anchor !== "top").map((p) => [p.anchor, p.label]));

/** Reads and writes "contact.phone"-style names without changing the original. */
export const read = (o: unknown, k: string): unknown => (k ? k.split(".").reduce<unknown>((v, p) => (v as Item | undefined)?.[p], o) : o);
export function write<T>(o: T, k: string, value: unknown): T {
  if (!k) return value as T;
  const [head, ...rest] = k.split(".");
  return { ...(o as Item), [head]: rest.length ? write((o as Item)?.[head] ?? {}, rest.join("."), value) : value } as T;
}
export type { Content };
