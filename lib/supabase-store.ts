import type { SupabaseClient } from "@supabase/supabase-js";
import { backend } from "./backend";
import type { Saved, Store } from "./store";

const SESSION = "dd-website-login";
const PHOTOS = "site-photos";
let client: Promise<SupabaseClient> | null = null;

/** The full library is loaded only for someone who signs in, so visitors get a light page. */
export const supabase = () =>
  (client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(backend.url, backend.key, { auth: { storageKey: SESSION, detectSessionInUrl: false } }),
  ));
const mayBeSignedIn = () => {
  try { return !!localStorage.getItem(SESSION); } catch { return false; }
};

type Row = { key: string; value: unknown; before: unknown };
const toDocs = (rows: Row[]) => Object.fromEntries(rows.map((r) => [r.key, { value: r.value, before: r.before ?? undefined } satisfies Saved]));

async function readForVisitor(): Promise<Row[]> {
  const r = await fetch(`${backend.url}/rest/v1/site_content?select=key,value`, { headers: { apikey: backend.key } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function explain(e: { code?: string; status?: number; statusCode?: string | number; message?: string }): Error {
  const status = String(e.statusCode ?? e.status ?? "");
  if (e.code === "42501" || e.code === "PGRST301" || e.code === "PGRST303" || status === "401" || status === "403") return new Error("Your login has ended, or it is not the owner's login. Sign in again. Your changes stay on this device.");
  if (e.code === "PGRST205" || e.code === "42P01") return new Error("The website's storage is not set up yet. Run website.sql in Supabase.");
  if (e.code === "23514") return new Error("This section is too long to save.");
  if (status === "413") return new Error("This photo is too large. Please choose a smaller one.");
  if (status === "415" || /mime/i.test(e.message ?? "")) return new Error("This type of file cannot be used. Please choose a JPEG or PNG photo.");
  return new Error("This could not be saved. Check your connection and try again.");
}

export async function signIn(email: string, password: string): Promise<string> {
  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return "Too many tries. Wait a few minutes.";
    return error.status === 400 ? "The email or password is not right." : "Could not connect. Check your internet and try again.";
  }
  const { data, error: refused } = await sb.rpc("is_owner");
  if (refused) return "Could not check your login. Try again.";
  if (data === true) return "";
  await sb.auth.signOut({ scope: "local" });
  return "This login cannot edit the website. Use the owner's login.";
}

export async function openSupabase(): Promise<Store | null> {
  if (!backend.url || !backend.key) return null;
  let canEdit = false;
  if (mayBeSignedIn()) {
    try {
      const sb = await supabase();
      const { data } = await sb.auth.getSession();
      if (data.session) canEdit = (await sb.rpc("is_owner")).data === true;
    } catch {}
  }
  return {
    canEdit,
    watch: (next, fail) => {
      let stopped = false;
      const load = async () => {
        try {
          let rows: Row[];
          if (canEdit) {
            const { data, error } = await (await supabase()).from("site_content").select("key,value,before");
            if (error) throw explain(error);
            rows = data;
          } else rows = await readForVisitor();
          if (!stopped) next(toDocs(rows), true);
        } catch (e) {
          // Visitors simply keep the built-in content.
          if (!stopped && canEdit) fail(e instanceof Error && /website\.sql|login/.test(e.message) ? e.message : "Saved changes cannot be loaded right now. Please reload the page.");
        }
      };
      load();
      return () => { stopped = true; };
    },
    save: async (key, value, before) => {
      const { error } = await (await supabase()).from("site_content").upsert({ key, value, before, updated_at: new Date().toISOString() }).select("key").single();
      if (error) throw explain(error);
    },
    upload: async (photo) => {
      const kind = { "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg" }[photo.type] ?? "jpg";
      const name = `${crypto.randomUUID()}.${kind}`;
      const box = (await supabase()).storage.from(PHOTOS);
      const { error } = await box.upload(name, photo, { contentType: photo.type, cacheControl: "31536000" });
      if (error) throw explain(error as never);
      return box.getPublicUrl(name).data.publicUrl;
    },
    signOut: async () => {
      await (await supabase()).auth.signOut({ scope: "local" });
    },
  };
}
