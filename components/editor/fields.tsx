"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useEditing } from "@/lib/content";
import { osakaZoom } from "@/lib/map-data";
import type { Branch } from "@/content/site";
import { read, write, type Field, type Item } from "./schema";

const input = "block w-full border border-charcoal/45 bg-white px-3 py-2.5 text-base leading-normal text-charcoal focus:border-burgundy";
export const tool = "grid size-11 shrink-0 place-items-center text-charcoal hover:bg-burgundy hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-charcoal";

function Group({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[0.9375rem] font-bold leading-snug">{label}</legend>
      {children}
      {help && <p className="mt-1.5 text-sm leading-normal text-charcoal/75">{help}</p>}
    </fieldset>
  );
}
function Line({ value, onChange, long, label, lang }: { value: string; onChange: (v: string) => void; long?: boolean; label: string; lang?: string }) {
  const shared = { value, "aria-label": label, lang, className: input };
  return long
    ? <textarea {...shared} rows={Math.min(9, Math.max(3, Math.ceil(value.length / (lang === "ja" ? 20 : 42)) + 1))} onChange={(e) => onChange(e.target.value)} />
    : <input {...shared} type="text" onChange={(e) => onChange(e.target.value)} />;
}

/** Makes a phone photo small enough for the web before it is sent. */
async function prepare(file: File): Promise<Blob> {
  if (/svg|gif/.test(file.type) || (file.type === "image/png" && file.size < 1_500_000)) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = file.type === "image/png";
    return await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), png ? "image/png" : "image/jpeg", 0.86));
  } catch {
    throw new Error("This photo cannot be opened here. Please choose a JPEG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Picture({ value, onChange, label, help }: { value: string; onChange: (v: string) => void; label: string; help?: string }) {
  const { store } = useEditing();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pick = useRef<HTMLInputElement>(null);
  const latest = useRef(onChange);
  latest.current = onChange;
  const send = async (file?: File) => {
    if (!file || !store?.upload) return;
    setBusy(true);
    setError("");
    try {
      latest.current(await store.upload(await prepare(file)));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Group label={label} help={help}>
      <div className="flex items-center gap-4" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); send(e.dataTransfer.files[0]); }}>
        <div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden bg-charcoal/10 text-charcoal/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus aria-hidden className="size-7" />}
        </div>
        <div className="flex flex-col items-start gap-1">
          <button type="button" disabled={busy || !store?.upload} onClick={() => pick.current?.click()} className="min-h-11 border border-burgundy px-4 text-[0.9375rem] font-bold text-burgundy hover:bg-burgundy hover:text-white disabled:opacity-60">
            {busy ? "Uploading…" : value ? "Change photo" : "Add photo"}
          </button>
          {value && !busy && <button type="button" onClick={() => onChange("")} className="min-h-9 px-1 text-sm underline underline-offset-4">Remove photo</button>}
        </div>
        <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-bold text-burgundy">{error}</p>}
    </Group>
  );
}

function PinPicker({ value, onChange, label }: { value: Branch["pin"]; onChange: (v: Branch["pin"]) => void; label: string }) {
  // The name sits just outside the shape of Osaka, on the chosen side.
  const beside = (x: number, left: boolean) => (left ? 78 - x : 226 - x);
  const place = (e: React.MouseEvent<SVGSVGElement>) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    const x = Math.round(p.x);
    onChange({ label: value?.label ?? { en: "", ja: "" }, labelX: beside(x, (value?.labelX ?? 1) < 0), labelY: 0, x, y: Math.round(p.y) });
  };
  return (
    <Group label={label} help={value ? undefined : "Tap the map to place this branch. Skip this for a branch outside Osaka."}>
      <div className="flex gap-4">
        <svg viewBox="-6 -4 226 312" onClick={place} className="w-36 shrink-0 cursor-crosshair bg-cream" role="img" aria-label="Map of Osaka">
          <path d={osakaZoom} fill="#641e2b" />
          {value && <circle cx={value.x} cy={value.y} r="8" fill="#c9a45c" stroke="#fff" strokeWidth="2.5" />}
        </svg>
        {value && (
          <div className="flex min-w-0 grow flex-col gap-2">
            <span className="text-sm">Short name on the map</span>
            <Line label="Map name in English" value={value.label.en} onChange={(en) => onChange({ ...value, label: { ...value.label, en } })} />
            <Line label="Map name in Japanese" lang="ja" value={value.label.ja} onChange={(ja) => onChange({ ...value, label: { ...value.label, ja } })} />
            <select aria-label="Side for the name" className={input} value={value.labelX < 0 ? "l" : "r"} onChange={(e) => onChange({ ...value, labelX: beside(value.x, e.target.value === "l"), labelY: 0 })}>
              <option value="r">Name on the right</option><option value="l">Name on the left</option>
            </select>
            <button type="button" onClick={() => onChange(null)} className="min-h-9 self-start text-sm underline underline-offset-4">Remove from map</button>
          </div>
        )}
      </div>
    </Group>
  );
}

function List({ field, value, onChange, openAt }: { field: Extract<Field, { t: "list" }>; value: Item[]; onChange: (v: Item[]) => void; openAt?: number }) {
  const [open, setOpen] = useState<number | null>(openAt ?? null);
  const [asking, setAsking] = useState<number | null>(null);
  const id = useId();
  const move = (i: number, to: number) => {
    const next = [...value];
    next.splice(to, 0, ...next.splice(i, 1));
    setOpen(open === i ? to : open === to ? i : open);
    onChange(next);
  };
  const add = (
    <button type="button" onClick={() => { setOpen(field.newFirst ? 0 : value.length); setAsking(null); onChange(field.newFirst ? [field.make(), ...value] : [...value, field.make()]); }} className="my-2 flex min-h-12 w-full items-center justify-center gap-2 border border-dashed border-burgundy font-bold text-burgundy hover:bg-burgundy hover:text-white">
      <Plus aria-hidden className="size-4" />Add a {field.one}
    </button>
  );
  return (
    <Group label={field.label} help={field.help}>
      {field.newFirst && add}
      <ul className={value.length ? "border border-charcoal/25" : ""}>
        {value.map((item, i) => (
          <li key={i} className="border-b border-charcoal/25 bg-white last:border-0">
            <div className="flex items-center">
              <button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => { setOpen(open === i ? null : i); setAsking(null); }} className="flex min-h-12 min-w-0 grow items-center gap-2 px-3 py-2 text-left font-medium leading-snug">
                <ChevronDown aria-hidden className={`size-4 shrink-0 transition-transform ${open === i ? "" : "-rotate-90"}`} />
                <span className="min-w-0 break-words">{field.name(item)}</span>
              </button>
              {!field.newFirst && <><button type="button" className={tool} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${field.name(item)} up`}><ArrowUp aria-hidden className="size-4" /></button>
              <button type="button" className={tool} disabled={i === value.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${field.name(item)} down`}><ArrowDown aria-hidden className="size-4" /></button></>}
              <button type="button" className={tool} onClick={() => setAsking(asking === i ? null : i)} aria-label={`Delete ${field.name(item)}`}><Trash2 aria-hidden className="size-4" /></button>
            </div>
            {asking === i && (
              <div className="flex flex-wrap items-center gap-3 bg-burgundy px-3 py-2 text-white">
                <span className="grow text-[0.9375rem]">Delete this {field.one}?</span>
                <button type="button" className="min-h-11 bg-white px-4 font-bold text-burgundy" onClick={() => { setAsking(null); setOpen(null); onChange(value.filter((_, n) => n !== i)); }}>Delete</button>
                <button type="button" className="min-h-11 px-3 underline underline-offset-4" onClick={() => setAsking(null)}>Keep</button>
              </div>
            )}
            {open === i && (
              <div id={`${id}-${i}`} className="border-t border-charcoal/15 bg-cream/60 px-3 py-5">
                <Form fields={field.fields} value={item} onChange={(next) => onChange(value.map((x, n) => (n === i ? next : x)))} />
              </div>
            )}
          </li>
        ))}
      </ul>
      {!field.newFirst && add}
    </Group>
  );
}

export function Form<T>({ fields, value, onChange, openItem }: { fields: Field[]; value: T; onChange: (v: T) => void; openItem?: number }) {
  const { current } = useEditing();
  return (
    <div className="flex flex-col gap-6">
      {fields.map((f) => {
        const v = read(value, f.k);
        const set = (next: unknown) => onChange(write(value, f.k, next));
        switch (f.t) {
          case "pair": {
            const p = { en: "", ja: "", ...(v as object) } as { en: string; ja: string };
            return (
              <Group key={f.k} label={f.label} help={f.help}>
                <div className="flex flex-col gap-2">
                  <div><span className="text-sm text-charcoal/75">English</span><Line label={`${f.label} in English`} lang="en" long={f.long} value={p.en} onChange={(en) => set({ ...p, en })} /></div>
                  <div><span className="text-sm text-charcoal/75">Japanese</span><Line label={`${f.label} in Japanese`} lang="ja" long={f.long} value={p.ja} onChange={(ja) => set({ ...p, ja })} /></div>
                </div>
              </Group>
            );
          }
          case "text": return <Group key={f.k} label={f.label} help={f.help}><Line label={f.label} long={f.long} value={(v as string) ?? ""} onChange={set} /></Group>;
          case "date": return <Group key={f.k} label={f.label} help={f.help}><input type="date" aria-label={f.label} className={input} value={(v as string) ?? ""} onChange={(e) => set(e.target.value)} /></Group>;
          case "image": return <Picture key={f.k} label={f.label} help={f.help} value={(v as string) ?? ""} onChange={set} />;
          case "toggle": return (
            <label key={f.k} className="flex min-h-11 items-start gap-3">
              <input type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} className="mt-1 size-5 shrink-0 accent-burgundy" />
              <span><span className="font-bold leading-snug">{f.label}</span>{f.help && <span className="block text-sm leading-normal text-charcoal/75">{f.help}</span>}</span>
            </label>
          );
          case "select": return <Group key={f.k} label={f.label} help={f.help}><select aria-label={f.label} className={input} value={v as string} onChange={(e) => set(e.target.value)}>{f.options.map(([o, name]) => <option key={o} value={o}>{name}</option>)}</select></Group>;
          case "brand": return (
            <Group key={f.k} label={f.label} help="The branch then shows on that brand's page."><select aria-label={f.label} className={input} value={(v as string) ?? ""} onChange={(e) => set(e.target.value)}>
              <option value="">None</option>{current.brands.items.map((b) => <option key={b.slug} value={b.slug}>{b.lettering.main}</option>)}
            </select></Group>
          );
          case "pin": return <PinPicker key={f.k} label={f.label} value={v as Branch["pin"]} onChange={set} />;
          case "list": return <List key={`${f.k}-${openItem ?? ""}`} field={f} value={(v as Item[]) ?? []} onChange={set} openAt={openItem} />;
        }
      })}
    </div>
  );
}
