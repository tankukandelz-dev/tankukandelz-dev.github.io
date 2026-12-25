"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultContent, type Content, type ContentKey } from "@/content/site";
import { openStore, type Saved, type Store } from "./store";

type Draft = Partial<Content>;
type Editing = {
  store: Store | null;
  /** True once the saved version has arrived, so an edit can never overwrite something unseen. */
  loaded: boolean;
  saved: Partial<Record<ContentKey, Saved>>;
  draft: Draft;
  current: Content; // exactly as stored, before empty languages are filled in
  change: <K extends ContentKey>(key: K, value: Content[K]) => void;
  save: () => Promise<void>;
  discard: () => void;
  problem: string;
};

const ContentContext = createContext<Content>(defaultContent);
const EditingContext = createContext<Editing | null>(null);
export const useContent = () => useContext(ContentContext);
export const useEditing = () => useContext(EditingContext)!;

const remember = (box: "localStorage" | "sessionStorage", key: string, value?: unknown) => {
  try {
    if (value === undefined) return JSON.parse(window[box].getItem(key) ?? "null");
    window[box].setItem(key, JSON.stringify(value));
  } catch {}
  return null;
};

/** If only one language was written, show it in both. */
function fillLanguages<T>(value: T): T {
  if (Array.isArray(value)) return value.map(fillLanguages) as T;
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    if (typeof v.en === "string" && typeof v.ja === "string") return { ...v, en: v.en || v.ja, ja: v.ja || v.en } as T;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillLanguages(x)])) as T;
  }
  return value;
}

/** Visitors never see samples. A section with nothing real in it stays hidden until it has. */
function withoutSamples(c: Content): Content {
  const real = <T extends { placeholder?: boolean }>(items: T[]) => items.filter((i) => !i.placeholder);
  const services = real(c.services.items), work = real(c.work.items), news = real(c.news.items);
  const empty = [!services.length && "services", !work.length && "work", !news.length && "news"];
  return {
    ...c,
    services: { ...c.services, items: services }, work: { ...c.work, items: work }, news: { ...c.news, items: news },
    layout: c.layout.map((s) => (empty.includes(s.id) ? { ...s, hidden: true } : s)),
  };
}
const isKey = (k: string): k is ContentKey => k in defaultContent;

export function ContentProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<Partial<Record<ContentKey, Saved>>>({});
  const [draft, setDraft] = useState<Draft>({});
  const [problem, setProblem] = useState("");
  const draftRef = useRef<Draft>({});
  const put = useCallback((d: Draft) => {
    draftRef.current = d;
    setDraft(d);
    remember("sessionStorage", "dd-draft", d);
  }, []);

  useEffect(() => {
    // Last version seen on this device first, so returning visitors see no flicker.
    const cached = remember("localStorage", "dd-site");
    if (cached) setSaved(cached);
    let stop: (() => void) | undefined;
    let gone = false;
    const slow = setTimeout(() => setProblem("Your saved changes are taking a while to load. Please check your connection."), 12000);
    openStore().then((s) => {
      if (gone) return;
      if (!s) return clearTimeout(slow);
      if (s.canEdit) {
        const hot = (window as { claude?: { hot?: { data?: { draft?: Draft }; snapshot?: (f: () => unknown) => void } } }).claude?.hot;
        const waiting = hot?.data?.draft ?? remember("sessionStorage", "dd-draft");
        if (waiting && Object.keys(waiting).length) put(waiting);
        hot?.snapshot?.(() => ({ draft: draftRef.current }));
      }
      setStore(s);
      stop = s.watch(
        (docs, sure) => {
          const known = Object.fromEntries(Object.entries(docs).filter(([k]) => isKey(k)));
          setSaved(known);
          if (sure) {
            clearTimeout(slow);
            setProblem("");
            setLoaded(true);
            remember("localStorage", "dd-site", known);
          }
        },
        (message) => { clearTimeout(slow); setProblem(message); },
      );
    });
    return () => { gone = true; clearTimeout(slow); stop?.(); };
  }, [put]);

  const current = useMemo(() => {
    const c = { ...defaultContent } as Content;
    for (const [k, s] of Object.entries(saved)) if (isKey(k)) Object.assign(c, { [k]: s!.value });
    Object.assign(c, draft);
    // Sections added to the website later still get a place in an order saved earlier.
    const missing = defaultContent.layout.filter((s) => !c.layout.some((x) => x.id === s.id));
    if (missing.length) {
      const at = c.layout.findIndex((s) => s.id === "contact");
      c.layout = [...c.layout.slice(0, at < 0 ? undefined : at), ...missing, ...(at < 0 ? [] : c.layout.slice(at))];
    }
    c.menu = { ...defaultContent.menu, ...c.menu };
    return c;
  }, [saved, draft]);
  const shown = useMemo(() => fillLanguages(store?.canEdit ? current : withoutSamples(current)), [current, store]);

  const editing: Editing = {
    store, loaded, saved, draft, current, problem,
    change: (key, value) => put({ ...draftRef.current, [key]: value }),
    discard: () => put({}),
    save: async () => {
      if (!store) return;
      for (const key of Object.keys(draftRef.current) as ContentKey[]) {
        const value = draftRef.current[key];
        const before = saved[key]?.value ?? defaultContent[key];
        await store.save(key, value, before);
        setSaved((s) => ({ ...s, [key]: { value, before } }));
        // Keep anything typed while this section was being saved.
        if (draftRef.current[key] === value) {
          const rest = { ...draftRef.current };
          delete rest[key];
          put(rest);
        }
      }
    },
  };
  return (
    <EditingContext.Provider value={editing}>
      <ContentContext.Provider value={shown}>{children}</ContentContext.Provider>
    </EditingContext.Provider>
  );
}
