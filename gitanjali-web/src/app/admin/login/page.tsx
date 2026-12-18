"use client";

import { useState } from "react";
import { api } from "@/lib/admin-api";
import { Button, ErrorNote, Field, inputCls } from "@/components/admin/ui";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/api/admin/auth/login", { body: { username: fd.get("username"), password: fd.get("password") } });
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next && next.startsWith("/admin") ? next : "/admin";
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-maroon-deep px-4 font-archivo">
      <div className="w-full max-w-sm">
        <p className="text-center font-rozha text-3xl text-gold">Gitanjali</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-xl">
          <h1 className="text-lg font-bold text-zinc-900">Sign in to the admin</h1>
          <Field label="Username">
            <input name="username" required autoComplete="username" className={inputCls} />
          </Field>
          <Field label="Password">
            <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
          </Field>
          <ErrorNote>{error}</ErrorNote>
          <Button type="submit" disabled={busy} className="w-full py-2.5">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </main>
  );
}
