"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WhatsAppIcon } from "@/components/shared/ui";
import { API_URL } from "@/lib/api";
import { whatsappLink } from "@/content/site";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const topics = [
  { label: "Bharatanatyam or Kathak", text: "Hi Geeta, I'd like to know about Bharatanatyam / Kathak classes." },
  { label: "Hip-hop, Bollywood, Zumba", text: "Hi Geeta, I'd like to know about freestyle dance classes." },
  { label: "Home class for my child", text: "Hi Geeta, I'd like home dance classes for my child in Chennai." },
  { label: "Wedding or event choreography", text: "Hi Geeta, I'd like choreography for a wedding / event." },
];

/**
 * Floating WhatsApp chat. A closed button that greets once after a few seconds;
 * open, it shows a short chat with Geeta and quick topics that start a WhatsApp message.
 */
export function WhatsAppWidget({ number, desktopOnly = false, aboveMusic = true }: { number: string; desktopOnly?: boolean; aboveMusic?: boolean }) {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(true);
  const [nudge, setNudge] = useState(false);
  const [draft, setDraft] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fallback, setFallback] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setFallback("");
    const mobile = phone.replace(/[\s-]/g, "").replace(/^(?:\+?91|0)(?=\d{10}$)/, "");
    if (!name.trim() || !/^[6-9]\d{9}$/.test(mobile)) {
      setError(!name.trim() ? "Enter your name." : "Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const message = draft.trim() || "Hi Geeta, I'd like to know about dance classes.";
    const url = whatsappLink(`${message}\nName: ${name.trim()}\nMobile: ${mobile}`, number);
    const website = new FormData(event.currentTarget).get("website");
    // Preview builds have no API: go straight to WhatsApp, where the name and number are in the message.
    if (!API_URL) {
      window.location.assign(url);
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/public/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          name: name.trim(), phone: mobile, ageGroup: "Not specified", intent: "whatsapp",
          batch: message, source: "whatsapp-widget", page: window.location.pathname, website,
        }),
      });
      if (!response.ok || !(await response.json()).id) throw new Error("Lead not confirmed");
      // Same-tab navigation works even when the API response arrives after the popup window expires.
      window.location.assign(url);
    } catch {
      setError("We couldn’t confirm your enquiry. Try again or continue directly.");
      setFallback(url);
    } finally {
      setSending(false);
    }
  }

  // One greeting bubble after 6 seconds, once per visit.
  useEffect(() => {
    if (sessionStorage.getItem("wa-nudged")) return;
    const show = setTimeout(() => {
      setNudge(true);
      sessionStorage.setItem("wa-nudged", "1");
    }, 6000);
    const hide = setTimeout(() => setNudge(false), 14000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  // Typing dots, then the messages.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setTyping(false), 900);
    return () => clearTimeout(t);
  }, [open]);

  // Escape and outside click close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className={`fixed ${aboveMusic ? "bottom-[4.5rem]" : "bottom-5"} right-5 z-40 flex-col items-end gap-3 font-archivo ${desktopOnly ? "hidden md:flex" : "flex"}`}>
      {open && (
        <div
          ref={panel}
          id="wa-panel"
          role="dialog"
          aria-label="Chat with Geeta on WhatsApp"
          className="wa-pop max-h-[calc(100dvh-10rem)] w-[min(22rem,calc(100vw-2.5rem))] origin-bottom-right overflow-y-auto overscroll-contain rounded-2xl bg-[#efeae2] text-[#111b21] shadow-2xl ring-1 ring-black/10"
        >
          <div className="sticky top-0 z-10 flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
            <span className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${base}/gitanjali-profile.png`} alt="" className="size-10 rounded-full bg-white object-cover" />
              <span className="absolute bottom-0 right-0 size-3 rounded-full bg-[#25D366] ring-2 ring-[#075e54]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Geeta</span>
              <span className="block text-xs text-white/75">Replies on WhatsApp</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid size-8 place-items-center rounded-full text-xl leading-none hover:bg-white/15"
            >
              ×
            </button>
          </div>

          <div className="space-y-2 px-4 py-4">
            {typing ? (
              <div className="wa-in inline-flex gap-1 rounded-lg rounded-tl-none bg-white px-3 py-3 shadow-sm" aria-label="Geeta is typing">
                <span className="wa-dot" />
                <span className="wa-dot [animation-delay:150ms]" />
                <span className="wa-dot [animation-delay:300ms]" />
              </div>
            ) : (
              <>
                <p className="wa-in max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm shadow-sm">
                  Vanakkam! I&apos;m Geeta. Pick a topic or write your own question.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {topics.map((t, i) => (
                    <button
                      key={t.label}
                      type="button"
                      disabled={sending}
                      aria-pressed={draft === t.text}
                      onClick={() => { setDraft(draft === t.text ? "" : t.text); setFallback(""); setError(""); }}
                      style={{ animationDelay: `${240 + i * 70}ms` }}
                      className="wa-in rounded-full border border-[#075e54]/30 bg-white px-3 py-1.5 text-sm text-[#075e54] transition-colors hover:bg-[#075e54] hover:text-white aria-pressed:bg-[#075e54] aria-pressed:text-white"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <form onSubmit={submit} onChange={() => { setError(""); setFallback(""); }} className="bg-white p-4">
            <fieldset disabled={sending} className="space-y-3 text-sm font-medium">
              <label className="block">
                Your name
                <input name="name" required autoComplete="name" maxLength={100} value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-black/20 px-3 py-2 text-base focus:border-[#075e54]" />
              </label>
              <label className="block">
                Mobile number
                <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={20}
                  placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-black/20 px-3 py-2 text-base focus:border-[#075e54]" />
              </label>
              <label className="block">
                Message (optional)
                <textarea name="message" rows={2} maxLength={160} value={draft} onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about classes or choreography"
                  className="mt-1 block w-full resize-none rounded-lg border border-black/20 px-3 py-2 text-base focus:border-[#075e54]" />
              </label>
              <input name="website" aria-hidden="true" tabIndex={-1} autoComplete="off" className="sr-only" />
              <p className="text-xs leading-relaxed text-black/70">
                We save your details to follow up. WhatsApp opens with your message ready for you to send.{" "}
                <Link href="/privacy-policy" target="_blank" rel="noopener" className="underline">Privacy policy</Link>
              </p>
              {error && (
                <p role="alert" className="text-red-800">
                  {error}{" "}
                  {fallback && <a href={fallback} className="font-semibold underline">Open WhatsApp</a>}
                </p>
              )}
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#075e54] px-3 py-3 font-semibold text-white hover:bg-[#06483f] disabled:opacity-60">
                <WhatsAppIcon /> {sending ? "Saving..." : "Continue to WhatsApp"}
              </button>
            </fieldset>
          </form>
        </div>
      )}

      {nudge && !open && (
        <button
          type="button"
          onClick={() => { setNudge(false); setTyping(true); setOpen(true); }}
          className="wa-pop mr-1 max-w-56 origin-bottom-right rounded-xl rounded-br-none bg-white px-3 py-2 text-left text-sm text-[#111b21] shadow-xl"
        >
          Questions about classes? Chat with Geeta.
        </button>
      )}

      <button
        ref={button}
        type="button"
        onClick={() => { setNudge(false); setTyping(true); setOpen((o) => !o); }}
        aria-expanded={open}
        aria-controls="wa-panel"
        aria-label={open ? "Close WhatsApp chat" : "Chat on WhatsApp"}
        className="wa-fab relative grid size-14 place-items-center rounded-full bg-[#25D366] text-black shadow-lg transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
      >
        {!open && <span className="wa-ring absolute inset-0 rounded-full bg-[#25D366]" aria-hidden="true" />}
        <span className={`relative transition-transform duration-300 ${open ? "rotate-90" : ""}`}>
          {open ? <span className="block text-3xl leading-none">×</span> : <WhatsAppIcon className="size-7" />}
        </span>
      </button>
    </div>
  );
}
