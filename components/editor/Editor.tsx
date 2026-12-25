"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronRight, Eye, EyeOff, X } from "lucide-react";
import { defaultContent, type Content, type ContentKey } from "@/content/site";
import { useEditing } from "@/lib/content";
import { Form, tool } from "./fields";
import { newId, panels, sectionNames } from "./schema";

type Place = { key: ContentKey | "home"; item?: number; n?: number };
const show = (id: string) => id && document.getElementById(id)?.scrollIntoView({ block: "start" });

export function Editor({ onClose }: { onClose: () => void }) {
  const { current, saved, draft, change, save, discard, loaded, problem, store } = useEditing();
  const [place, setPlace] = useState<Place>({ key: "home" });
  const [state, setState] = useState<"" | "saving" | "saved">("");
  const [error, setError] = useState("");
  const [asking, setAsking] = useState<"" | "discard" | "restore">("");
  const body = useRef<HTMLDivElement>(null);
  const count = Object.keys(draft).length;
  const panel = panels.find((p) => p.key === place.key);

  const go = (p: Place) => {
    setPlace({ ...p, n: Math.random() });
    setAsking("");
    body.current?.scrollTo(0, 0);
  };

  // Tapping any part of the page opens its form.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.editing = "1";
    const tap = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest("[data-editor], dialog")) return;
      const area = t.closest("[data-edit]");
      if (!area) return;
      const link = t.closest("a[href]");
      // The language switch keeps working while editing.
      if (link?.hasAttribute("hreflang") || t.closest("[aria-haspopup=dialog]")?.closest("header")) return;
      e.preventDefault();
      e.stopPropagation();
      const item = t.closest("[data-edit-item]")?.getAttribute("data-edit-item");
      go({ key: area.getAttribute("data-edit") as ContentKey, item: item ? Number(item) : undefined });
    };
    document.addEventListener("click", tap, true);
    return () => { delete root.dataset.editing; document.removeEventListener("click", tap, true); };
  }, []);

  const saveAll = async () => {
    setState("saving");
    setError("");
    try {
      await save();
      setState("saved");
    } catch (e) {
      setState("");
      setError((e as Error).message);
    }
  };
  useEffect(() => { if (count) setState((s) => (s === "saved" ? "" : s)); }, [count, draft]);

  const update = <K extends ContentKey>(key: K, value: Content[K]) => {
    change(key, value);
    if (key !== "extras") return;
    // A new section also needs a place on the page: just above the contact banner.
    const ids = (value as Content["extras"]).map((x) => x.id);
    const kept = current.layout.filter((s) => s.id in sectionNames || ids.includes(s.id));
    const fresh = ids.filter((id) => !kept.some((s) => s.id === id)).map((id) => ({ id }));
    if (!fresh.length && kept.length === current.layout.length) return;
    const at = kept.findIndex((s) => s.id === "contact");
    const next = [...kept];
    next.splice(at < 0 ? next.length : at, 0, ...fresh);
    change("layout", next);
    if (fresh[0]) setTimeout(() => show(fresh[0].id), 80);
  };
  const move = (i: number, to: number) => {
    const next = [...current.layout];
    next.splice(to, 0, ...next.splice(i, 1));
    change("layout", next);
  };
  const addSection = () => {
    update("extras", [...current.extras, { id: `section-${newId()}`, title: { en: "New section", ja: "" }, text: { en: "", ja: "" }, image: "", imageSide: "left", background: "white", button: { label: { en: "", ja: "" }, url: "" } }]);
    go({ key: "extras", item: current.extras.length });
  };
  const older = panel && (saved[panel.key]?.before ?? (saved[panel.key] ? defaultContent[panel.key] : undefined));

  return (
    <aside data-editor aria-label="Website editor" className="fixed inset-x-0 bottom-0 z-50 flex h-[68dvh] flex-col border-t-4 border-gold bg-cream text-charcoal shadow-[0_0_40px_rgb(37_37_37/0.35)] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[27rem] lg:border-l-4 lg:border-t-0">
      <div className="flex shrink-0 items-center gap-1 bg-burgundy pl-2 pr-1 text-white">
        {panel ? <button type="button" onClick={() => go({ key: "home" })} aria-label="Back to all sections" className="grid size-12 place-items-center"><ArrowLeft aria-hidden className="size-5" /></button> : <span className="w-2" />}
        <h2 className="grow py-3.5 text-lg">{panel ? panel.label : "Edit website"}</h2>
        <button type="button" onClick={onClose} aria-label="Close the editor" className="grid size-12 place-items-center"><X aria-hidden className="size-5" /></button>
      </div>

      <div ref={body} className="grow overflow-y-auto overscroll-contain px-4 py-5">
        {problem && <p role="alert" className="mb-5 bg-burgundy px-3 py-2 text-white">{problem}</p>}
        {!panel && (
          <>
            <p className="mb-5 text-[0.9375rem] leading-normal">Choose a part below, or tap it on the page. Visitors see your changes after you press Save. If you write in one language only, those words show in both.</p>
            <ul className="border border-charcoal/25 bg-white">
              {panels.map((p) => (
                <li key={p.key} className="border-b border-charcoal/25 last:border-0">
                  <button type="button" onClick={() => { go({ key: p.key }); show(p.anchor); }} className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left hover:bg-gold/20">
                    <span className="grow"><span className="block font-bold leading-snug">{p.label}</span><span className="block text-sm leading-normal text-charcoal/75">{p.about}</span></span>
                    {draft[p.key] && <span className="shrink-0 bg-gold px-2 py-0.5 text-xs">Not saved</span>}
                    <ChevronRight aria-hidden className="size-4 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
            <h3 className="mb-1 mt-8 text-xl text-burgundy">Order of the page</h3>
            <p className="mb-3 text-sm leading-normal text-charcoal/75">Move sections up or down, or hide one without deleting it.</p>
            <ul className="border border-charcoal/25 bg-white">
              {current.layout.map((s, i) => {
                const own = current.extras.find((x) => x.id === s.id);
                const name = sectionNames[s.id] ?? (own?.title.en || own?.title.ja || "New section");
                return (
                  <li key={s.id} className="flex items-center border-b border-charcoal/25 last:border-0">
                    <span className={`min-w-0 grow break-words px-3 py-2 font-medium leading-snug ${s.hidden ? "text-charcoal/60 line-through" : ""}`}>{name}</span>
                    <button type="button" className={tool} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${name} up`}><ArrowUp aria-hidden className="size-4" /></button>
                    <button type="button" className={tool} disabled={i === current.layout.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${name} down`}><ArrowDown aria-hidden className="size-4" /></button>
                    <button type="button" className={tool} onClick={() => change("layout", current.layout.map((x, n) => (n === i ? { ...x, hidden: !x.hidden } : x)))} aria-label={`${s.hidden ? "Show" : "Hide"} ${name}`}>{s.hidden ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}</button>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={addSection} className="mt-2 min-h-12 w-full border border-dashed border-burgundy font-bold text-burgundy hover:bg-burgundy hover:text-white">Add a new section</button>
            {store?.signOut && <button type="button" onClick={async () => { onClose(); await store.signOut!(); location.reload(); }} className="mt-8 min-h-11 underline underline-offset-4">Sign out</button>}
          </>
        )}
        {panel && (
          <>
            <Form key={place.n} fields={panel.fields} value={current[panel.key]} onChange={(v) => update(panel.key, v as never)} openItem={place.item} />
            {older !== undefined && (
              <div className="mt-10 border-t border-charcoal/25 pt-4">
                {asking === "restore" ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="w-full">Bring back this section as it was before your last save?</span>
                    <button type="button" className="min-h-11 bg-burgundy px-4 font-bold text-white" onClick={() => { update(panel.key, older as never); go({ key: panel.key }); }}>Bring it back</button>
                    <button type="button" className="min-h-11 px-2 underline underline-offset-4" onClick={() => setAsking("")}>Cancel</button>
                  </div>
                ) : <button type="button" className="min-h-11 text-[0.9375rem] underline underline-offset-4" onClick={() => setAsking("restore")}>Bring back the previous version</button>}
              </div>
            )}
          </>
        )}
      </div>

      <div className="shrink-0 border-t border-charcoal/25 bg-white px-4 py-3">
        {error && <p role="alert" className="mb-2 text-[0.9375rem] font-bold leading-snug text-burgundy">{error}</p>}
        {asking === "discard" ? (
          <div className="flex items-center gap-3">
            <span className="grow leading-snug">Undo everything not saved?</span>
            <button type="button" className="min-h-12 bg-burgundy px-4 font-bold text-white" onClick={() => { discard(); go({ key: place.key }); }}>Undo</button>
            <button type="button" className="min-h-12 px-2 underline underline-offset-4" onClick={() => setAsking("")}>Keep</button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <p role="status" className="flex grow items-center gap-2 text-[0.9375rem] leading-snug">
              {state === "saved" && !count ? <><Check aria-hidden className="size-5" />Saved</> : count ? "Changes not saved yet" : loaded ? "No changes" : "Loading…"}
            </p>
            {count > 0 && state !== "saving" && <button type="button" onClick={() => setAsking("discard")} className="min-h-12 px-2 underline underline-offset-4">Undo</button>}
            <button type="button" disabled={!count || !loaded || state === "saving"} onClick={saveAll} className="min-h-12 bg-gold px-7 font-bold text-charcoal hover:bg-burgundy hover:text-white disabled:bg-charcoal/15 disabled:text-charcoal/60">{state === "saving" ? "Saving…" : "Save"}</button>
          </div>
        )}
      </div>
    </aside>
  );
}
