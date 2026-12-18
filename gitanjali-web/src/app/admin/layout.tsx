import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Gitanjali admin" },
  robots: { index: false, follow: false },
};

// The admin is client-rendered behind sign-in; the shell reads the URL, so it streams in after the static shell.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-zinc-50 text-sm text-zinc-500">Loading…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
