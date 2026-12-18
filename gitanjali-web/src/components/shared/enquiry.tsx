"use client";

import { ChoiceField } from "./form-fields";
import { PolicyLinks } from "./policy-links";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { preferredTimes, rupees, whatsappLink, type ClassMode, type Program, type Style } from "@/content/site";

type Intent = "trial" | "admission";
type OpenOptions = { style: Style; programId?: string; intent?: Intent; mode?: ClassMode };

const CHILD = "Child (under 13)";

const EnquiryContext = createContext<((o: OpenOptions) => void) | null>(null);

export function useEnquiry() {
  const open = useContext(EnquiryContext);
  if (!open) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return open;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const UTM_KEY = "gda-utm";

/** Remembers ?utm_* from the landing URL for this browser tab, so the lead records which ad or post it came from. */
function captureUtm() {
  const q = new URLSearchParams(window.location.search);
  const utm = { utmSource: q.get("utm_source"), utmMedium: q.get("utm_medium"), utmCampaign: q.get("utm_campaign") };
  if (utm.utmSource || utm.utmMedium || utm.utmCampaign) sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
}

function storedUtm(): Record<string, string | null> {
  try {
    return JSON.parse(sessionStorage.getItem(UTM_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function styleFromPath(): Style | null {
  const p = window.location.pathname;
  return p.startsWith("/classical") ? "classical" : p.startsWith("/freestyle") ? "freestyle" : null;
}

/** Counts taps on WhatsApp and phone links. sendBeacon with text/plain: no CORS preflight, survives navigation. */
function trackContactClicks(e: MouseEvent) {
  if (!API_URL) return;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!a) return;
  const href = a.getAttribute("href") ?? "";
  const channel = href.includes("wa.me/") ? "whatsapp" : href.startsWith("tel:") ? "phone" : null;
  if (!channel) return;
  const body = JSON.stringify({ channel, style: styleFromPath(), page: window.location.pathname });
  navigator.sendBeacon?.(`${API_URL}/api/public/clicks`, new Blob([body], { type: "text/plain" }));
}

/* ---------- Razorpay Checkout ---------- */

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void };
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;
type Order = {
  orderId: string;
  amountPaise: number;
  amount: number;
  admissionFee: number;
  firstMonth: number;
  currency: string;
  keyId: string;
  description: string;
  prefill: { name: string; contact: string };
};

let checkoutScript: Promise<RazorpayCtor | null> | null = null;

/** Loads checkout.js once, only when someone actually pays. */
function loadCheckout(): Promise<RazorpayCtor | null> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  checkoutScript ??= new Promise((resolve) => {
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.async = true;
    el.onload = () => resolve(w.Razorpay ?? null);
    el.onerror = () => {
      checkoutScript = null;
      resolve(null);
    };
    document.head.appendChild(el);
  });
  return checkoutScript;
}

const theme = {
  classical: {
    panel: "bg-silk text-ink sm:rounded-sm border-t-4 sm:border-4 border-gold",
    title: "font-rozha text-3xl text-maroon",
    label: "text-sm font-medium text-ink/80",
    field:
      "w-full border-0 border-b-2 border-ink/25 bg-transparent px-0 py-2 text-lg focus:border-maroon focus:outline-none focus:ring-0",
    choice:
      "border-2 border-ink/20 has-[:checked]:border-maroon has-[:checked]:bg-maroon has-[:checked]:text-silk has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45",
    submit: "bg-maroon text-silk hover:bg-maroon-deep",
    close: "text-ink/70 hover:text-maroon",
    note: "text-ink/70",
    bill: "border-y-2 border-gold/60",
    accent: "#5c0f1b",
  },
  freestyle: {
    panel: "bg-concrete text-chalk border-t-4 sm:border-4 border-magenta",
    title: "font-shoulders text-5xl font-black uppercase leading-none",
    label: "text-sm font-semibold text-chalk/80",
    field:
      "w-full rounded-none border-2 border-chalk/25 bg-void px-3 py-2.5 text-lg text-chalk focus:border-cyan focus:outline-none",
    choice:
      "border-2 border-chalk/25 has-[:checked]:border-magenta has-[:checked]:bg-magenta has-[:checked]:text-void has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45",
    submit: "bg-magenta text-void hover:bg-cyan",
    close: "text-chalk/70 hover:text-cyan",
    note: "text-chalk/70",
    bill: "border-2 border-cyan/60 bg-void px-3",
    accent: "#ff2bd6",
  },
} as const;

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; via: "api" | "whatsapp" }
  | { kind: "invalid"; message: string }
  | { kind: "error"; waUrl: string }
  | { kind: "paying" }
  | { kind: "paid"; amount: number; paymentId: string }
  | { kind: "unpaid"; order: Order; waUrl: string }
  | { kind: "unverified"; paymentId: string; waUrl: string };

export function EnquiryProvider({
  children,
  programs,
  whatsappNumber,
  academyName = "Gitanjali Dance Academy",
  admissionFee = 0,
  paymentsEnabled = false,
}: {
  children: ReactNode;
  programs: Program[];
  whatsappNumber: string;
  academyName?: string;
  admissionFee?: number;
  paymentsEnabled?: boolean;
}) {
  const programName = (id: string) => programs.find((p) => p.id === id)?.name ?? id;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [opts, setOpts] = useState<OpenOptions>({ style: "classical" });
  const [programId, setProgramId] = useState<string>("");
  const [ageGroup, setAgeGroup] = useState<string>("");
  const [showErrors, setShowErrors] = useState(false);
  const [modeChoice, setModeChoice] = useState<ClassMode>("online");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [formKey, setFormKey] = useState(0);
  const uid = useId();

  useEffect(() => {
    captureUtm();
    document.addEventListener("click", trackContactClicks);
    return () => document.removeEventListener("click", trackContactClicks);
  }, []);

  const open = useCallback((o: OpenOptions) => {
    setOpts(o);
    setProgramId(o.programId ?? "");
    setAgeGroup("");
    setShowErrors(false);
    setModeChoice(o.mode ?? "online");
    setStatus({ kind: "idle" });
    setFormKey((k) => k + 1);
    dialogRef.current?.showModal();
  }, []);

  const close = () => dialogRef.current?.close();
  const t = theme[opts.style];
  const styleLabel = opts.style === "classical" ? "classical" : "freestyle";
  const programOptions = [
    ...programs.filter((p) => p.style === opts.style),
    ...programs.filter((p) => p.style !== opts.style),
  ];
  const program = programs.find((p) => p.id === programId);
  // Geeta visits homes for children only, and only for classes that have a home fee.
  const homeBlocked =
    ageGroup && ageGroup !== CHILD
      ? "Home classes are for children. Teens and adults learn live on video call."
      : program && program.homeFee == null
        ? `${program.name} is taught on video call only.`
        : null;
  const mode: ClassMode = homeBlocked ? "online" : modeChoice;
  const payOnline = Boolean(API_URL) && paymentsEnabled && opts.intent === "admission";
  const firstMonth = program ? (mode === "home" ? (program.homeFee ?? program.monthlyFee) : program.monthlyFee) : 0;
  const payNow = admissionFee + firstMonth;

  /**
   * Opens Razorpay Checkout for an order. The enquiry dialog is in the browser's top layer,
   * which would sit above Razorpay's popup, so it is closed while paying and reopened with the result.
   */
  async function pay(order: Order, waUrl: string) {
    const Razorpay = await loadCheckout();
    if (!Razorpay) {
      setStatus({ kind: "unpaid", order, waUrl });
      return;
    }
    setStatus({ kind: "paying" });
    dialogRef.current?.close();
    const reopen = () => {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    };
    new Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amountPaise,
      currency: order.currency,
      name: academyName,
      description: order.description,
      prefill: order.prefill,
      theme: { color: t.accent },
      handler: async (r: RazorpayResponse) => {
        reopen();
        setStatus({ kind: "sending" });
        try {
          const res = await fetch(`${API_URL}/api/public/admissions/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
          });
          if (!res.ok) throw new Error(String(res.status));
          setStatus({ kind: "paid", amount: order.amount, paymentId: r.razorpay_payment_id });
        } catch {
          // Money may have been taken; the webhook will still record it. Give them the reference.
          setStatus({ kind: "unverified", paymentId: r.razorpay_payment_id, waUrl });
        }
      },
      modal: {
        ondismiss: () => {
          reopen();
          setStatus({ kind: "unpaid", order, waUrl });
        },
      },
    }).open();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!programId || !ageGroup) {
      setShowErrors(true);
      e.currentTarget.querySelector<HTMLElement>('[role="combobox"][aria-required="true"][data-placeholder]')?.focus();
      return;
    }
    const fd = new FormData(e.currentTarget);
    const lead = {
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").replace(/\D/g, "").slice(-10),
      ageGroup: String(fd.get("ageGroup") ?? ""),
      programId: String(fd.get("programId") ?? ""),
      mode,
      batch: [String(fd.get("batch") ?? ""), mode === "home" ? `home in ${String(fd.get("area") ?? "").trim() || "Chennai"}` : ""]
        .filter(Boolean)
        .join(", "),
      intent: String(fd.get("intent") ?? "trial") as Intent,
      style: opts.style,
      source: "website",
      page: window.location.pathname,
      ...storedUtm(),
      website: String(fd.get("website") ?? ""), // honeypot
    };
    const message =
      `Hi, I'd like to ${lead.intent === "trial" ? "book a free trial class" : "enrol"} at Gitanjali.\n` +
      `Name: ${lead.name}\nPhone: ${lead.phone}\nFor: ${lead.ageGroup}\n` +
      `Class: ${programName(lead.programId)} (${mode === "home" ? "at home" : "online"})` +
      (lead.batch ? `\nPreferred: ${lead.batch}` : "");
    const waUrl = whatsappLink(message, whatsappNumber);

    // No backend yet (Phase 1): hand the enquiry to WhatsApp so it still reaches the academy.
    if (!API_URL) {
      window.open(waUrl, "_blank", "noopener");
      setStatus({ kind: "sent", via: "whatsapp" });
      return;
    }

    setStatus({ kind: "sending" });

    if (payOnline && lead.intent === "admission") {
      try {
        const res = await fetch(`${API_URL}/api/public/admissions/order`, {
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
        if (res.ok) {
          await pay((await res.json()) as Order, waUrl);
          return;
        }
        // Payments switched off or Razorpay unreachable: fall through and save it as a normal admission request.
      } catch {
        // Network trouble: try the plain request below.
      }
    }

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

  return (
    <EnquiryContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby={`${uid}-title`}
        data-theme={opts.style}
        className={`m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto p-0 sm:m-auto sm:max-w-lg ${t.panel}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${uid}-title`} className={t.title}>
              {opts.intent === "admission" ? "Join Gitanjali" : "Book your free trial class"}
            </h2>
            <button type="button" onClick={close} className={`-mr-2 -mt-1 p-2 text-2xl leading-none ${t.close}`} aria-label="Close">
              ×
            </button>
          </div>

          {status.kind === "paid" ? (
            <div className="mt-6 space-y-4" role="status">
              <p className="text-lg">
                Payment of {rupees(status.amount)} received. Welcome to {academyName}! Geeta will call you within one working
                day to fix your class time.
              </p>
              <p className={`text-sm ${t.note}`}>Payment reference: {status.paymentId}. Razorpay has also sent you a receipt.</p>
              <button type="button" onClick={close} className={`w-full px-6 py-3.5 text-lg font-semibold ${t.submit}`}>
                Done
              </button>
            </div>
          ) : status.kind === "unverified" ? (
            <div className="mt-6 space-y-4" role="alert">
              <p className="text-lg">
                Razorpay finished your payment, but we could not confirm it from here. Nothing is lost: we check every payment.
              </p>
              <p>
                Keep this reference: <strong>{status.paymentId}</strong>.{" "}
                <a href={status.waUrl} target="_blank" rel="noopener" className="font-semibold underline">
                  Send it to us on WhatsApp
                </a>{" "}
                if you do not hear from us today.
              </p>
              <button type="button" onClick={close} className={`w-full px-6 py-3.5 text-lg font-semibold ${t.submit}`}>
                Close
              </button>
            </div>
          ) : status.kind === "unpaid" ? (
            <div className="mt-6 space-y-4" role="status">
              <p className="text-lg">Your details are saved, but the payment was not completed.</p>
              <p className={t.note}>
                Pay now to confirm your place, or close this and Geeta will call you to help with admission.
              </p>
              <button
                type="button"
                onClick={() => pay(status.order, status.waUrl)}
                className={`w-full px-6 py-3.5 text-lg font-semibold ${t.submit}`}
              >
                Pay {rupees(status.order.amount)} now
              </button>
              <a
                href={status.waUrl}
                target="_blank"
                rel="noopener"
                className="block text-center font-semibold underline underline-offset-4"
              >
                Ask a question on WhatsApp
              </a>
            </div>
          ) : status.kind === "sent" ? (
            <div className="mt-6 space-y-4" role="status">
              {status.via === "api" ? (
                <p className="text-lg">
                  Request received. Geeta will call you within one working day to fix a time for your {styleLabel} class.
                </p>
              ) : (
                <p className="text-lg">
                  WhatsApp has opened with your details filled in. Press send there and Geeta will reply to fix a time.
                </p>
              )}
              <button type="button" onClick={close} className={`w-full px-6 py-3.5 text-lg font-semibold ${t.submit}`}>
                Done
              </button>
            </div>
          ) : (
            <form key={formKey} onSubmit={onSubmit} className="mt-6 space-y-5">
              <fieldset className="grid grid-cols-2 gap-2">
                <legend className={`mb-2 ${t.label}`}>I want to</legend>
                {(
                  [
                    ["trial", "Try a free class"],
                    ["admission", "Enrol now"],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} className={`cursor-pointer px-3 py-2.5 text-center font-medium ${t.choice}`}>
                    <input
                      type="radio"
                      name="intent"
                      value={value}
                      defaultChecked={(opts.intent ?? "trial") === value}
                      className="sr-only"
                      onChange={() => setOpts((o) => ({ ...o, intent: value }))}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>

              <label className="block">
                <span className={t.label}>Student name</span>
                <input name="name" required autoComplete="name" className={t.field} />
              </label>

              <label className="block">
                <span className={t.label}>Mobile number (WhatsApp)</span>
                <input
                  name="phone"
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  pattern="(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}"
                  title="Enter a 10-digit Indian mobile number"
                  placeholder="98765 43210"
                  className={t.field}
                />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <ChoiceField name="programId" label="Class" theme={t} style={opts.style}
                  error={showErrors && !programId ? "Choose a class." : undefined}
                  placeholder="Choose a style" options={programOptions} value={programId} onChange={setProgramId} />
                <ChoiceField name="ageGroup" label="Who is it for" theme={t} style={opts.style}
                  error={showErrors && !ageGroup ? "Choose who the class is for." : undefined}
                  placeholder="Choose one" options={[CHILD, "Teen (13 to 17)", "Adult (18+)"]}
                  value={ageGroup} onChange={setAgeGroup} />
              </div>

              <fieldset>
                <legend className={`mb-2 ${t.label}`}>Where</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ["home", "At home", "Chennai, children"],
                      ["online", "Video call", "Any age, anywhere"],
                    ] as const
                  ).map(([value, label, hint]) => (
                    <label key={value} className={`cursor-pointer px-2 py-3 text-center has-disabled:cursor-not-allowed has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${t.choice}`}>
                      <input
                        type="radio"
                        name="mode"
                        value={value}
                        checked={mode === value}
                        disabled={value === "home" && Boolean(homeBlocked)}
                        onChange={() => setModeChoice(value)}
                        className="sr-only"
                      />
                      <span className="flex items-center justify-center gap-2 font-medium">
                        <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          {value === "home" ? <path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9" /> : (
                            <>
                              <rect x="2" y="6" width="14" height="12" rx="2" />
                              <path d="m16 10 6-3v10l-6-3" />
                            </>
                          )}
                        </svg>
                        {label}
                      </span>
                      <span className="block text-sm opacity-80">{hint}</span>
                    </label>
                  ))}
                </div>
                {homeBlocked && <p className={`mt-2 text-sm ${t.note}`}>{homeBlocked}</p>}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                {mode === "home" && (
                  <label className="block">
                    <span className={t.label}>Your area in Chennai</span>
                    <input name="area" required maxLength={60} placeholder="Velachery" className={t.field} />
                  </label>
                )}
                <div className={mode === "home" ? "" : "sm:col-span-2"}>
                  <ChoiceField name="batch" label="Best time for classes" theme={t} style={opts.style}
                    placeholder="Flexible" options={preferredTimes} />
                </div>
              </div>

              {payOnline && firstMonth > 0 && (
                <dl className={`space-y-1 py-3 ${t.bill}`} aria-label="Fees to pay now">
                  <div className="flex justify-between gap-4">
                    <dt>Admission fee (one time)</dt>
                    <dd>{rupees(admissionFee)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>First month, {mode === "home" ? "at home" : "online"}</dt>
                    <dd>{rupees(firstMonth)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 pt-1 text-lg font-semibold">
                    <dt>Pay now</dt>
                    <dd>{rupees(payNow)}</dd>
                  </div>
                </dl>
              )}

              {/* Honeypot: hidden from people, filled in by bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {status.kind === "invalid" && (
                <p role="alert" className="border-l-4 border-current pl-3">
                  {status.message}
                </p>
              )}

              {status.kind === "error" && (
                <p role="alert" className="border-l-4 border-current pl-3">
                  Your request could not be sent right now.{" "}
                  <a href={status.waUrl} target="_blank" rel="noopener" className="font-semibold underline">
                    Send it on WhatsApp instead
                  </a>
                  .
                </p>
              )}

              {opts.intent === "admission" && (
                <p className={`text-sm ${t.note}`}>
                  Admission and class fees are non-refundable if you change your mind after payment.
                </p>
              )}
              <PolicyLinks inForm />
              <button
                type="submit"
                disabled={status.kind === "sending" || status.kind === "paying"}
                className={`w-full px-6 py-3.5 text-lg font-semibold transition-colors disabled:opacity-60 ${t.submit}`}
              >
                {status.kind === "sending" || status.kind === "paying"
                  ? payOnline
                    ? "Opening secure payment…"
                    : "Sending…"
                  : opts.intent === "admission"
                    ? payOnline && firstMonth > 0
                      ? `Pay ${rupees(payNow)} and enrol`
                      : payOnline
                        ? "Continue to payment"
                        : "Send admission request"
                    : "Book free trial"}
              </button>
              <p className={`text-sm ${t.note}`}>
                {opts.intent === "admission"
                  ? payOnline
                    ? "Secure payment by Razorpay: UPI, cards or net banking. Geeta calls after payment to fix your class time."
                    : "Geeta will call to fix your class time and share the fee payment link."
                  : "No payment needed. Geeta will call to fix a date and time."}
              </p>
            </form>
          )}
        </div>
      </dialog>
    </EnquiryContext.Provider>
  );
}

/** Button that opens the enquiry dialog. Usable from server components. */
export function EnquiryButton({
  style,
  programId,
  intent = "trial",
  mode,
  className,
  children,
}: OpenOptions & { className?: string; children: ReactNode }) {
  const open = useEnquiry();
  return (
    <button type="button" className={className} onClick={() => open({ style, programId, intent, mode })}>
      {children}
    </button>
  );
}
