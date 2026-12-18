"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { Stat } from "@/lib/site-data";
import { ImageField } from "@/components/admin/image-field";
import { Button, Card, ErrorNote, Field, Loading, PageHeader, inputCls } from "@/components/admin/ui";

type Settings = {
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  city: string;
  homeAreas: string;
  hours: string;
  instagram: string;
  youtube: string;
  admissionFee: number;
  offerActive: boolean;
  offerText: string;
  classicalHeroImage: string;
  freestyleHeroImage: string;
  classicalStats: Stat[];
  freestyleStats: Stat[];
};

const text: { key: keyof Settings; label: string; hint?: string }[] = [
  { key: "phoneDisplay", label: "Phone number (as shown)", hint: "e.g. +91 98765 43210" },
  { key: "whatsappNumber", label: "WhatsApp number", hint: "Digits only with country code, e.g. 919876543210" },
  { key: "email", label: "Email" },
  { key: "hours", label: "Class hours", hint: "e.g. Mon to Sat, 7 am to 9 pm" },
  { key: "city", label: "City", hint: "Shown on the website as where home classes happen" },
  {
    key: "homeAreas",
    label: "Areas for home classes",
    hint: "Separate with commas, e.g. Adyar, Besant Nagar, Velachery. Leave empty to say \"across Chennai\".",
  },
  { key: "instagram", label: "Instagram link" },
  { key: "youtube", label: "YouTube link" },
];

export default function SettingsPage() {
  const { data, error, loading } = useApi<Settings>("/api/admin/settings");
  if (loading || !data) return error ? <ErrorNote>{error}</ErrorNote> : <Loading />;
  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState<Settings>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    setS({ ...s, [k]: v });
    setMsg(null);
  };

  function setStat(which: "classicalStats" | "freestyleStats", i: number, k: keyof Stat, v: string) {
    const list = [...(s![which] ?? [])];
    while (list.length < 3) list.push({ value: "", label: "" });
    list[i] = { ...list[i], [k]: v };
    set(which, list);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const clean = {
        ...s,
        admissionFee: Number(s!.admissionFee) || 0,
        classicalStats: (s!.classicalStats ?? []).filter((x) => x.value && x.label),
        freestyleStats: (s!.freestyleStats ?? []).filter((x) => x.value && x.label),
      };
      setS(await api<Settings>("/api/admin/settings", { method: "PUT", body: clean }));
      setMsg("Saved. The website updates within a minute.");
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Contact details, offer banner, hero photos and headline numbers." />
      <form onSubmit={save} className="space-y-6">
        <Card title="Contact details">
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            {text.map((t) => (
              <Field key={t.key} label={t.label} hint={t.hint}>
                <input value={(s[t.key] as string) ?? ""} onChange={(e) => set(t.key, e.target.value as never)} className={inputCls} />
              </Field>
            ))}
            <Field label="Admission fee (₹)" hint="One-time fee shown on both price lists">
              <input type="number" min={0} value={s.admissionFee ?? 0} onChange={(e) => set("admissionFee", Number(e.target.value))} className={inputCls} />
            </Field>
          </div>
        </Card>

        <Card title="Offer banner">
          <div className="space-y-3 p-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!s.offerActive} onChange={(e) => set("offerActive", e.target.checked)} className="size-4 accent-maroon" />
              Show a banner at the top of both landing pages
            </label>
            <Field label="Banner text" hint='e.g. "Summer batches start 1 May. Admission fee waived until 15 April."'>
              <input value={s.offerText ?? ""} onChange={(e) => set("offerText", e.target.value)} maxLength={140} className={inputCls} />
            </Field>
          </div>
        </Card>

        <Card title="Hero photos">
          <div className="grid gap-6 p-4 sm:grid-cols-2">
            <ImageField label="Classical page" value={s.classicalHeroImage ?? ""} onChange={(u) => set("classicalHeroImage", u)} />
            <ImageField label="Freestyle page" value={s.freestyleHeroImage ?? ""} onChange={(u) => set("freestyleHeroImage", u)} />
          </div>
        </Card>

        <Card title="Headline numbers">
          <div className="grid gap-6 p-4 lg:grid-cols-2">
            {(["classicalStats", "freestyleStats"] as const).map((which) => (
              <div key={which}>
                <p className="mb-2 text-sm font-semibold">{which === "classicalStats" ? "Classical page" : "Freestyle page"}</p>
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="grid grid-cols-[90px_1fr] gap-2">
                      <input aria-label="Number" placeholder="600+" value={s[which]?.[i]?.value ?? ""} onChange={(e) => setStat(which, i, "value", e.target.value)} className={inputCls} />
                      <input aria-label="Label" placeholder="students trained" value={s[which]?.[i]?.label ?? ""} onChange={(e) => setStat(which, i, "label", e.target.value)} className={inputCls} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save settings"}
          </Button>
          {msg && <span className="text-sm text-emerald-700" role="status">{msg}</span>}
        </div>
        <ErrorNote>{err}</ErrorNote>
      </form>

      <PasswordCard />
    </>
  );
}

function PasswordCard() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("next") !== fd.get("confirm")) {
      setErr("The new passwords do not match.");
      return;
    }
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      await api("/api/admin/auth/password", { body: { current: fd.get("current"), next: fd.get("next") } });
      form.reset();
      setMsg("Password changed.");
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Change password" className="mt-6">
      <form onSubmit={submit} className="grid gap-4 p-4 sm:grid-cols-3">
        <Field label="Current password">
          <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
        </Field>
        <Field label="New password" hint="At least 8 characters">
          <input name="next" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
        </Field>
        <Field label="Repeat new password">
          <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
        </Field>
        <div className="flex items-center gap-3 sm:col-span-3">
          <Button type="submit" disabled={busy}>
            {busy ? "Changing…" : "Change password"}
          </Button>
          {msg && <span className="text-sm text-emerald-700" role="status">{msg}</span>}
        </div>
        <div className="sm:col-span-3">
          <ErrorNote>{err}</ErrorNote>
        </div>
      </form>
    </Card>
  );
}
