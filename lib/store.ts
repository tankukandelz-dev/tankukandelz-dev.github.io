import { openSupabase } from "./supabase-store";

/**
 * Where edits are kept: Claude's own storage in the Claude preview, Supabase on the real website.
 * With neither available the site simply shows content/site.json.
 */
export type Saved = { value: unknown; before?: unknown };
export type Store = {
  canEdit: boolean;
  watch: (next: (docs: Record<string, Saved>, sure: boolean) => void, fail: (message: string) => void) => () => void;
  save: (key: string, value: unknown, before: unknown) => Promise<void>;
  upload: ((photo: Blob) => Promise<string>) | null;
  signOut?: () => Promise<void>;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type Claude = { use: (name: string) => Promise<any> };
const messages: Record<string, string> = {
  quota_exceeded: "The website's storage is full. Remove some content and try again.",
  quota_or_state: "Photo storage is full. Remove some photos and try again.",
  too_large: "This photo is too large. Please choose a smaller one.",
  unsupported_type: "This type of file cannot be used. Please choose a JPEG or PNG photo.",
  invalid_argument: "This could not be saved. You may not have permission to edit, or the section is too long.",
  rate_limited: "Too many changes at once. Wait a moment and try again.",
  resource_exhausted: "Too many changes at once. Wait a moment and try again.",
};
const explain = (e: any) => new Error(messages[e?.code] ?? "This could not be saved. Check your connection and try again.");
const temporary = (e: any) => e?.code === "unavailable" || e?.code === "store_unavailable";
async function twice<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run().catch(async (e) => {
      if (!temporary(e)) throw e;
      await new Promise((r) => setTimeout(r, 600 + Math.random() * 600));
      return run();
    });
  } catch (e) {
    throw explain(e);
  }
}

export async function openStore(): Promise<Store | null> {
  const claude = (window as { claude?: Claude }).claude;
  if (!claude?.use) return openSupabase();
  const db = await claude.use("db").catch(() => null);
  if (!db) return null;
  const [user, assets] = await Promise.all([claude.use("user").catch(() => null), claude.use("assets").catch(() => null)]);
  const canEdit: boolean = (await user?.canEdit()) ?? false;
  return {
    canEdit,
    watch: (next, fail) =>
      db.collection("site").onSnapshot(
        (snap: any) => {
          const docs: Record<string, Saved> = {};
          for (const d of snap.docs) {
            try {
              const { json, before } = d.data();
              docs[d.id] = { value: JSON.parse(json), before: before ? JSON.parse(before) : undefined };
            } catch {}
          }
          next(docs, !snap.metadata.fromCache);
        },
        () => fail("Saved changes cannot be loaded right now. Please reload the page."),
      ),
    save: (key, value, before) => {
      const json = JSON.stringify(value);
      const old = JSON.stringify(before);
      // A record can hold 256 KB; the previous version is kept only when both fit.
      const body = json.length + old.length < 60000 ? { json, before: old } : { json };
      return twice(() => db.doc(`site/${key}`).set({ ...body, savedAt: new Date().toISOString() }));
    },
    upload: assets ? async (photo) => `/_blob/${(await twice<any>(() => assets.upload(photo))).id}` : null,
  };
}
