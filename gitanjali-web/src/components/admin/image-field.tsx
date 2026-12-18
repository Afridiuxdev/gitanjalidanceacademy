"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/admin-api";
import { mediaUrl } from "@/lib/api";
import { Button } from "./ui";

/** Shows the current photo and uploads a new one to the API. */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setErr(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const r = await api<{ url: string }>("/api/admin/uploads", { form });
      onChange(r.url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const src = mediaUrl(value);
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-zinc-700">{label}</span>
      <div className="flex items-center gap-3">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 text-xs text-zinc-500">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {src ? <img src={src} alt="" className="size-full object-cover" /> : "No photo"}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
          </Button>
          {value && (
            <Button variant="ghost" onClick={() => onChange("")}>
              Remove
            </Button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </div>
      <p className="mt-1 text-xs text-zinc-500">JPG, PNG or WebP, up to 8 MB.</p>
      {err && <p className="mt-1 text-sm text-red-700">{err}</p>}
    </div>
  );
}
