"use client";

import Image from "next/image";
import { ChoiceField, DateField } from "./form-fields";
import { PolicyLinks } from "./policy-links";
import { useState } from "react";
import { whatsappLink } from "@/content/site";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; via: "api" | "whatsapp" }
  | { kind: "invalid"; message: string }
  | { kind: "error"; waUrl: string };

const field =
  "w-full border-0 border-b-2 border-ink/25 bg-transparent px-0 py-2 text-lg focus:border-maroon focus:outline-none focus:ring-0";
const label = "text-sm font-medium text-ink/80";
const theme = { field, label };

/** Enquiry for wedding, event, school and college choreography. Saved as a CHOREOGRAPHY lead. */
export function ChoreographyForm({
  types,
  whatsappNumber,
}: {
  types: { id: string; title: string }[];
  whatsappNumber: string;
}) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const lead = {
      name: get("name"),
      phone: get("phone").replace(/\D/g, "").slice(-10),
      ageGroup: "Choreography",
      intent: "choreography",
      eventType: get("eventType"),
      eventDate: get("eventDate"),
      groupSize: get("groupSize"),
      eventPlace: get("eventPlace"),
      batch: get("notes").slice(0, 160),
      source: "website",
      page: window.location.pathname,
      website: get("website"), // honeypot
    };
    const message =
      `Hi Geeta, I'd like choreography for an event.\n` +
      `Name: ${lead.name}\nPhone: ${lead.phone}\nFor: ${lead.eventType}` +
      (lead.eventDate ? `\nDate: ${lead.eventDate}` : "") +
      (lead.groupSize ? `\nDancers: ${lead.groupSize}` : "") +
      (lead.eventPlace ? `\nPlace: ${lead.eventPlace}` : "") +
      (lead.batch ? `\nNotes: ${lead.batch}` : "");
    const waUrl = whatsappLink(message, whatsappNumber);

    if (!API_URL) {
      window.open(waUrl, "_blank", "noopener");
      setStatus({ kind: "sent", via: "whatsapp" });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(`${API_URL}/api/public/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      if (res.status === 400 || res.status === 429) {
        const body = await res.json().catch(() => ({}));
        const fieldMsg = body.fields ? Object.values(body.fields as Record<string, string>)[0] : null;
        setStatus({ kind: "invalid", message: fieldMsg ?? body.error ?? "Please check your details and try again." });
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ kind: "sent", via: "api" });
    } catch {
      setStatus({ kind: "error", waUrl });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="space-y-3 border-2 border-gold bg-white/70 p-6 sm:p-8">
        <p className="font-rozha text-3xl text-maroon">Thank you.</p>
        <p className="text-lg">
          {status.via === "api"
            ? "Geeta will call or WhatsApp you within one working day with a plan and a price."
            : "WhatsApp has opened with your details filled in. Press send there and Geeta will reply with a plan and a price."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="@container space-y-6 border-2 border-gold bg-white/70 p-6 sm:p-8">
      <fieldset>
        <legend className={`mb-2 ${label}`}>What is it for</legend>
        <div className="grid grid-cols-2 gap-2 @min-[28rem]:grid-cols-4">
          {types.map((t, i) => (
            <label key={t.id} className="relative flex cursor-pointer flex-col border-2 border-ink/20 text-center hover:border-gold has-checked:border-maroon has-checked:bg-maroon has-checked:text-silk has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-maroon">
              <input type="radio" name="eventType" value={t.title} required defaultChecked={i === 0} className="peer sr-only" />
              <Image src={`/choreography/${t.id}.webp`} alt="" width={1280} height={720}
                sizes="(min-width: 1024px) 150px, 42vw" className="h-auto w-full" />
              <span aria-hidden="true" className="absolute top-1 right-1 hidden size-5 place-items-center rounded-full bg-gold-soft font-bold text-maroon-deep peer-checked:grid">&#10003;</span>
              <span className="grid flex-1 place-items-center px-1 py-2 text-sm leading-tight font-semibold">{t.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Your name</span>
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className={label}>Mobile number (WhatsApp)</span>
          <input
            name="phone"
            required
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            pattern="(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}"
            title="Enter a 10-digit Indian mobile number"
            placeholder="98765 43210"
            className={field}
          />
        </label>
        <DateField name="eventDate" label="Event date, if fixed" theme={theme} />
        <ChoiceField name="groupSize" label="How many dancers" theme={theme}
          placeholder="Not sure yet" options={["1 or 2", "3 to 10", "11 to 30", "More than 30"]} />
      </div>

      <label className="block">
        <span className={label}>Where (area, venue or school)</span>
        <input name="eventPlace" maxLength={120} placeholder="Anna Nagar, Chennai" className={field} />
      </label>

      <label className="block">
        <span className={label}>Songs or ideas, if any</span>
        <input name="notes" maxLength={160} className={field} />
      </label>

      {/* Honeypot: hidden from people, filled in by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status.kind === "invalid" && (
        <p role="alert" className="border-l-4 border-maroon pl-3">
          {status.message}
        </p>
      )}
      {status.kind === "error" && (
        <p role="alert" className="border-l-4 border-maroon pl-3">
          Your request could not be sent right now.{" "}
          <a href={status.waUrl} target="_blank" rel="noopener" className="font-semibold underline">
            Send it on WhatsApp instead
          </a>
          .
        </p>
      )}

      <PolicyLinks inForm />
      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="w-full bg-maroon px-6 py-3.5 text-lg font-semibold text-silk transition-colors hover:bg-maroon-deep disabled:opacity-60"
      >
        {status.kind === "sending" ? "Sending…" : "Ask for a plan and price"}
      </button>
      <p className="text-sm text-ink/70">No payment now. Geeta replies with a plan and a price.</p>
    </form>
  );
}
