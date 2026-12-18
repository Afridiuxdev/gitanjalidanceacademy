"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { ProgramAdmin, StyleUpper } from "@/lib/admin-types";
import { ImageField } from "@/components/admin/image-field";
import { Badge, Button, Card, ErrorNote, Field, Loading, Modal, PageHeader, inputCls, rupee } from "@/components/admin/ui";

type Form = {
  name: string;
  style: StyleUpper;
  summary: string;
  ages: string;
  levels: string;
  imageUrl: string;
  monthlyFee: string;
  homeFee: string;
  sortOrder: string;
  active: boolean;
};
const blank: Form = { name: "", style: "CLASSICAL", summary: "", ages: "", levels: "", imageUrl: "", monthlyFee: "", homeFee: "", sortOrder: "0", active: true };

export default function ProgramsPage() {
  const { data, error, loading, reload } = useApi<ProgramAdmin[]>("/api/admin/programs");
  const [editing, setEditing] = useState<ProgramAdmin | "new" | null>(null);
  const [f, setF] = useState<Form>(blank);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function open(p: ProgramAdmin | "new") {
    setErr(null);
    setF(
      p === "new"
        ? { ...blank, sortOrder: String((data?.length ?? 0) + 1) }
        : {
            name: p.name,
            style: p.style,
            summary: p.summary,
            ages: p.ages,
            levels: p.levels.join("\n"),
            imageUrl: p.imageUrl ?? "",
            monthlyFee: String(p.monthlyFee),
            homeFee: p.homeFee != null ? String(p.homeFee) : "",
            sortOrder: String(p.sortOrder),
            active: p.active,
          },
    );
    setEditing(p);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const body = {
      ...f,
      levels: f.levels.split("\n").map((l) => l.trim()).filter(Boolean),
      monthlyFee: Number(f.monthlyFee),
      homeFee: f.homeFee ? Number(f.homeFee) : null,
      sortOrder: Number(f.sortOrder),
    };
    try {
      if (editing === "new") await api("/api/admin/programs", { body });
      else if (editing) await api(`/api/admin/programs/${editing.id}`, { method: "PUT", body });
      setEditing(null);
      reload();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || editing === "new" || !confirm(`Delete ${editing.name}?`)) return;
    try {
      await api(`/api/admin/programs/${editing.id}`, { method: "DELETE" });
      setEditing(null);
      reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Classes"
        description="The dance styles shown on the website, with their fees. Changes appear on the site within a minute."
        actions={<Button onClick={() => open("new")}>Add class</Button>}
      />
      <ErrorNote>{error}</ErrorNote>
      <Card>
        {loading && !data ? (
          <Loading />
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data?.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => open(p)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-zinc-50">
                  <span>
                    <span className="block font-semibold">{p.name}</span>
                    <span className="text-sm text-zinc-600">
                      {p.style === "CLASSICAL" ? "Classical" : "Freestyle"}, {p.ages}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-sm tabular-nums">
                      {rupee(p.monthlyFee)} online
                      {p.homeFee != null && <span className="block text-zinc-500">{rupee(p.homeFee)} at home</span>}
                    </span>
                    {!p.active && <Badge tone="bg-zinc-200 text-zinc-700">Hidden</Badge>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add class" : "Edit class"} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Shown on">
              <select value={f.style} onChange={(e) => setF({ ...f, style: e.target.value as StyleUpper })} className={inputCls}>
                <option value="CLASSICAL">Classical page</option>
                <option value="FREESTYLE">Freestyle page</option>
              </select>
            </Field>
            <Field label="Ages" hint='e.g. "Ages 5 and up"'>
              <input required value={f.ages} onChange={(e) => setF({ ...f, ages: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Online fee a month (₹)">
              <input required type="number" min={0} value={f.monthlyFee} onChange={(e) => setF({ ...f, monthlyFee: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Home fee a month (₹)" hint="Leave empty if this class is online only">
              <input type="number" min={0} value={f.homeFee} onChange={(e) => setF({ ...f, homeFee: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Description">
            <textarea required rows={3} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Levels" hint="One per line">
            <textarea rows={4} value={f.levels} onChange={(e) => setF({ ...f, levels: e.target.value })} className={inputCls} />
          </Field>
          <ImageField label="Photo" value={f.imageUrl} onChange={(url) => setF({ ...f, imageUrl: url })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Order on page" hint="Lower numbers show first">
              <input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: e.target.value })} className={inputCls} />
            </Field>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="size-4 accent-maroon" />
              Show on the website
            </label>
          </div>
          <ErrorNote>{err}</ErrorNote>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save class"}
            </Button>
            {editing !== "new" && (
              <Button variant="danger" onClick={remove} className="ml-auto">
                Delete
              </Button>
            )}
          </div>
        </form>
      </Modal>
    </>
  );
}
