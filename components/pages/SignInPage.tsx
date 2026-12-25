"use client";
import { useEffect, useState, type FormEvent } from "react";
import { signIn } from "@/lib/supabase-store";
import { useEditing } from "@/lib/content";
import { LogoMark } from "../layout/Logo";

/** /edit: the owner signs in here, then lands on the homepage with the editor open. */
export function SignInPage() {
  const { store } = useEditing();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const enter = () => {
    try { sessionStorage.setItem("dd-editing", "1"); } catch {}
    location.replace("/");
  };
  useEffect(() => { if (store?.canEdit) enter(); }, [store]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setMessage("");
    const problem = await signIn(String(f.get("email")).trim(), String(f.get("password"))).catch(() => "Could not connect. Check your internet and try again.");
    if (!problem) return enter();
    setBusy(false);
    setMessage(problem);
  };
  const box = "mt-1.5 block w-full border border-charcoal/45 bg-white px-3.5 py-3 text-base focus:border-burgundy";
  return (
    <main id="main" className="grid min-h-svh place-items-center bg-burgundy px-5 py-10">
      <form onSubmit={submit} className="w-full max-w-md border-t-4 border-gold bg-cream p-7 sm:p-10">
        <LogoMark className="size-11 text-burgundy" />
        <h1 className="mt-5 text-3xl text-burgundy">Edit the website</h1>
        <p className="mt-3">Use the owner&apos;s email and password from the restaurant daily book.</p>
        <label className="mt-7 block font-bold">Email<input name="email" type="email" autoComplete="username" required className={`${box} font-normal`} /></label>
        <label className="mt-5 block font-bold">Password<input name="password" type="password" autoComplete="current-password" required className={`${box} font-normal`} /></label>
        {message && <p role="alert" className="mt-5 font-bold text-burgundy">{message}</p>}
        <button disabled={busy} className="mt-7 min-h-13 w-full bg-gold font-bold hover:bg-burgundy hover:text-white disabled:opacity-60">{busy ? "Checking…" : "Sign in"}</button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="mt-5 inline-block py-2 underline underline-offset-4">Back to the website</a>
      </form>
    </main>
  );
}
