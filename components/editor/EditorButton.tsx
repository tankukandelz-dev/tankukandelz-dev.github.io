"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { PencilLine } from "lucide-react";
import { useEditing } from "@/lib/content";

const Editor = dynamic(() => import("./Editor").then((m) => m.Editor), { ssr: false });

/** Seen only by people allowed to change the website. */
export function EditorButton() {
  const { store, draft } = useEditing();
  const [open, setOpen] = useState(false);
  const waiting = Object.keys(draft).length > 0;
  useEffect(() => {
    try { if (sessionStorage.getItem("dd-editing")) setOpen(true); } catch {}
  }, []);
  useEffect(() => {
    try { if (open) sessionStorage.setItem("dd-editing", "1"); else sessionStorage.removeItem("dd-editing"); } catch {}
  }, [open]);
  if (!store?.canEdit) return null;
  if (open) return <Editor onClose={() => setOpen(false)} />;
  return (
    <button type="button" onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-50 inline-flex min-h-13 items-center gap-2.5 border-2 border-white bg-burgundy px-6 font-bold text-white shadow-[0_6px_24px_rgb(37_37_37/0.35)] hover:bg-burgundy-deep">
      <PencilLine aria-hidden className="size-5" />
      {waiting ? "Continue editing (not saved)" : "Edit website"}
    </button>
  );
}
