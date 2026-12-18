"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { StyleUpper } from "@/lib/admin-types";
import { ImageField } from "@/components/admin/image-field";
import { Badge, Button, Card, Empty, ErrorNote, Field, Loading, Modal, PageHeader, inputCls } from "@/components/admin/ui";

type FieldDef = { key: string; label: string; type: "text" | "textarea" | "image"; required?: boolean; hint?: string };
type KindDef = { title: string; singular: string; description: string; allowBoth: boolean; fields: FieldDef[]; titleKey: string; subKey?: string };

const KINDS: Record<string, KindDef> = {
  teacher: {
    title: "Teachers",
    singular: "teacher",
    description: "Gurus and coaches shown on the landing pages.",
    allowBoth: false,
    titleKey: "name",
    subKey: "role",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text", required: true, hint: 'e.g. "Founder and Bharatanatyam guru"' },
      { key: "bio", label: "Short bio", type: "textarea" },
      { key: "photo", label: "Portrait", type: "image" },
    ],
  },
  testimonial: {
    title: "Reviews",
    singular: "review",
    description: "Quotes from parents and students. Ask permission before publishing a name.",
    allowBoth: false,
    titleKey: "name",
    subKey: "quote",
    fields: [
      { key: "quote", label: "Quote", type: "textarea", required: true },
      { key: "name", label: "Name", type: "text", required: true },
      { key: "detail", label: "Who they are", type: "text", hint: 'e.g. "Mother of a Kathak student"' },
    ],
  },
  faq: {
    title: "FAQs",
    singular: "question",
    description: "Questions answered on the landing pages.",
    allowBoth: true,
    titleKey: "q",
    subKey: "a",
    fields: [
      { key: "q", label: "Question", type: "text", required: true },
      { key: "a", label: "Answer", type: "textarea", required: true },
    ],
  },
  event: {
    title: "Events",
    singular: "event",
    description: "Showcases, recitals and battles shown on the freestyle page.",
    allowBoth: true,
    titleKey: "name",
    subKey: "when",
    fields: [
      { key: "name", label: "Event name", type: "text", required: true },
      { key: "when", label: "When", type: "text", hint: 'e.g. "Every May" or "14 Feb 2027"' },
      { key: "detail", label: "Details", type: "textarea" },
    ],
  },
  gallery: {
    title: "Gallery",
    singular: "photo",
    description: "Photos shown in the gallery section of each landing page.",
    allowBoth: true,
    titleKey: "caption",
    fields: [
      { key: "image", label: "Photo", type: "image", required: true },
      { key: "caption", label: "Caption", type: "text" },
    ],
  },
};

type Item = { id: number; style: StyleUpper | null; sortOrder: number; active: boolean; data: Record<string, string> };

const styleLabel = (s: StyleUpper | null) => (s === "CLASSICAL" ? "Classical" : s === "FREESTYLE" ? "Freestyle" : "Both pages");

export default function ContentPage() {
  const { kind } = useParams<{ kind: string }>();
  const def = KINDS[kind];
  if (!def) notFound();
  return <Editor kind={kind} def={def} />;
}

function Editor({ kind, def }: { kind: string; def: KindDef }) {
  const { data, error, loading, reload } = useApi<Item[]>(`/api/admin/cms/${kind}`);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [form, setForm] = useState<{ style: string; sortOrder: string; active: boolean; data: Record<string, string> }>({
    style: "CLASSICAL",
    sortOrder: "0",
    active: true,
    data: {},
  });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function open(i: Item | "new") {
    setErr(null);
    setForm(
      i === "new"
        ? { style: def.allowBoth ? "" : "CLASSICAL", sortOrder: String((data?.length ?? 0) + 1), active: true, data: {} }
        : { style: i.style ?? "", sortOrder: String(i.sortOrder), active: i.active, data: { ...i.data } },
    );
    setEditing(i);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const missing = def.fields.find((fd) => fd.required && !form.data[fd.key]?.trim());
    if (missing) {
      setErr(`Add the ${missing.label.toLowerCase()}.`);
      return;
    }
    setBusy(true);
    setErr(null);
    const body = { style: form.style || null, sortOrder: Number(form.sortOrder), active: form.active, data: form.data };
    try {
      if (editing === "new") await api(`/api/admin/cms/${kind}`, { body });
      else if (editing) await api(`/api/admin/cms/${kind}/${editing.id}`, { method: "PUT", body });
      setEditing(null);
      reload();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || editing === "new" || !confirm(`Delete this ${def.singular}?`)) return;
    try {
      await api(`/api/admin/cms/${kind}/${editing.id}`, { method: "DELETE" });
      setEditing(null);
      reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader title={def.title} description={def.description} actions={<Button onClick={() => open("new")}>Add {def.singular}</Button>} />
      <ErrorNote>{error}</ErrorNote>
      <Card>
        {loading && !data ? (
          <Loading />
        ) : !data?.length ? (
          <Empty>Nothing here yet. Add the first {def.singular}.</Empty>
        ) : kind === "gallery" ? (
          <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
            {data.map((i) => (
              <li key={i.id}>
                <button type="button" onClick={() => open(i)} className="block w-full text-left">
                  <GalleryThumb url={i.data.image} />
                  <span className="mt-1 block truncate text-sm text-zinc-700">{i.data.caption || "No caption"}</span>
                  <span className="text-xs text-zinc-500">{styleLabel(i.style)}{!i.active && ", hidden"}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data.map((i) => (
              <li key={i.id}>
                <button type="button" onClick={() => open(i)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-zinc-50">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{i.data[def.titleKey]}</span>
                    {def.subKey && <span className="block truncate text-sm text-zinc-600">{i.data[def.subKey]}</span>}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="text-sm text-zinc-600">{styleLabel(i.style)}</span>
                    {!i.active && <Badge tone="bg-zinc-200 text-zinc-700">Hidden</Badge>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? `Add ${def.singular}` : `Edit ${def.singular}`} wide>
        <form onSubmit={save} className="space-y-4">
          {def.fields.map((fd) =>
            fd.type === "image" ? (
              <ImageField key={fd.key} label={fd.label} value={form.data[fd.key] ?? ""} onChange={(url) => setForm({ ...form, data: { ...form.data, [fd.key]: url } })} />
            ) : (
              <Field key={fd.key} label={fd.label} hint={fd.hint}>
                {fd.type === "textarea" ? (
                  <textarea rows={4} value={form.data[fd.key] ?? ""} onChange={(e) => setForm({ ...form, data: { ...form.data, [fd.key]: e.target.value } })} className={inputCls} />
                ) : (
                  <input value={form.data[fd.key] ?? ""} onChange={(e) => setForm({ ...form, data: { ...form.data, [fd.key]: e.target.value } })} className={inputCls} />
                )}
              </Field>
            ),
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Show on">
              <select value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} className={inputCls}>
                {def.allowBoth && <option value="">Both pages</option>}
                <option value="CLASSICAL">Classical page</option>
                <option value="FREESTYLE">Freestyle page</option>
              </select>
            </Field>
            <Field label="Order" hint="Lower shows first">
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className={inputCls} />
            </Field>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="size-4 accent-maroon" />
              Show on the website
            </label>
          </div>
          <ErrorNote>{err}</ErrorNote>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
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

function GalleryThumb({ url }: { url?: string }) {
  const src = url?.startsWith("/uploads/") ? `${process.env.NEXT_PUBLIC_API_URL ?? ""}${url}` : url;
  return (
    <div className="aspect-square overflow-hidden rounded-md bg-zinc-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="size-full object-cover" />}
    </div>
  );
}
