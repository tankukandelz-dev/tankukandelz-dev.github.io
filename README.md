# DD株式会社 corporate website

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide icons.
The homepage is finished in English (`/`) and Japanese (`/ja`). Each restaurant brand has its own page at `/restaurants/<name>`. The other five pages are prepared but not built.

## Run it on your computer

1. Install Node.js 22 or newer from https://nodejs.org
2. Open a terminal in this folder and run:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000. The page updates when you save a file.

## Change the website

**With the editor.** Open `/edit/` on the website and sign in with the owner's email and password from the restaurant daily book. Then press **Edit website**. Tap any part of the page, or choose it from the list. You can change text and photos, write news, add services, projects, brands, branches and whole new sections, change the order of the page, or hide a section. Visitors see your changes after you press **Save**.

Anything marked "This is only a sample" is hidden from visitors.

**In the files.** All content is in `content/site.json`, in English (`en`) and Japanese (`ja`). `content/site.ts` explains each part. Photos go in `public/images`.

| To change | Edit |
| --- | --- |
| Colors and fonts | `app/globals.css`, at the top |
| Styles for restaurant brands | `lib/brand-looks.ts` |
| Layout of the brand pages | `components/pages/RestaurantPage.tsx` |
| What the editor can change | `components/editor/schema.ts` |
| Language shown first | `defaultLocale` in `lib/i18n.ts` |

**Where edits are kept.** In the same Supabase project as the daily book. `supabase/website.sql` creates the storage and its rules: everyone can read, only the owner can change. The address and public key are in `lib/backend.ts`. Edits saved there take the place of what is in `content/site.json`.

## Put it online

The website is served by GitHub Pages from the `main` branch of `tankukandelz-dev.github.io`. This project is on the `source` branch.

1. Change the project, then run `NEXT_PUBLIC_SITE_URL=https://tankukandelz-dev.github.io npm run build:static`.
2. Replace the files on `main` with the contents of the `out` folder, and keep the empty `.nojekyll` file there.

## Add the remaining pages

The header, footer, menu, language switcher and sitemap already know about all five pages. For each one, for example About Us:

1. Create `components/pages/AboutPage.tsx`:

```tsx
"use client";
import type { Locale } from "@/lib/i18n";
import { PageShell } from "../layout/PageShell";
import { SectionHeading } from "../ui/SectionHeading";
import { useContent } from "@/lib/content";

export function AboutPage({ lang }: { lang: Locale }) {
  const { about } = useContent();
  return (
    <PageShell lang={lang} current="about">
      <section className="section-y">
        <div className="shell">
          <SectionHeading title={about.title} lang={lang} />
          <p className="mt-8 max-w-[38rem] text-lead">{about.text[lang]}</p>
        </div>
      </section>
    </PageShell>
  );
}
```

2. Create `app/(default)/about/page.tsx` (the default language):

```tsx
import { AboutPage } from "@/components/pages/AboutPage";
import { defaultContent } from "@/content/site";
import { defaultLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ lang: defaultLocale, path: "/about", title: defaultContent.about.title, description: defaultContent.about.text });
export default function Page() {
  return <AboutPage lang={defaultLocale} />;
}
```

3. Create `app/[lang]/about/page.tsx` (the other language):

```tsx
import { AboutPage } from "@/components/pages/AboutPage";
import { defaultContent } from "@/content/site";
import type { Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  return pageMetadata({ lang: (await params).lang as Locale, path: "/about", title: defaultContent.about.title, description: defaultContent.about.text });
}
export default async function Page({ params }: Props) {
  return <AboutPage lang={(await params).lang as Locale} />;
}
```

4. In `content/site.ts`, set `ready: true` for `about` under `pages`. Every menu item and button for that page now opens it.

The other addresses are `/news`, `/services`, `/work`, `/branches` and `/contact`.

## Folders

```
content/site.json      all text, photos and contact details
app/                   page addresses, colors, fonts, sitemap
components/layout/     header, footer, logo, language switcher
components/sections/   the homepage sections
components/editor/     the "Edit website" panel
components/ui/         buttons, headings, dialogs, patterns
components/pages/      one file per page
lib/                   languages, links, arch shape, map shapes
public/images/         photos
```

## Credits

- The images in `public/images` are computer-made illustrations created for this site, not photographs of the company.
- Map: Global Map Japan, Geospatial Information Authority of Japan, via jpn-atlas (BSD-3-Clause).
- Fonts: Marcellus, Shippori Mincho B1, Josefin Sans, Rozha One, Zen Kaku Gothic New (SIL Open Font License).
