"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/admin-api";

const groups: { title?: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    items: [
      { href: "/admin", label: "Dashboard", icon: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
      { href: "/admin/leads", label: "Leads", icon: "M4 4h16v12H5.2L4 17.2zM8 9h8M8 12h5" },
      { href: "/admin/students", label: "Students", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
      { href: "/admin/fees", label: "Fees", icon: "M6 4h12M6 9h12M10 4c3 0 5 2 5 5s-2 5-5 5H7l8 7" },
      { href: "/admin/attendance", label: "Attendance", icon: "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9" },
      { href: "/admin/batches", label: "Batches", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14H3V6a2 2 0 012-2z" },
    ],
  },
  {
    title: "Website",
    items: [
      { href: "/admin/content/programs", label: "Classes", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" },
      { href: "/admin/content/teacher", label: "Teachers", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
      { href: "/admin/content/testimonial", label: "Reviews", icon: "M7 8h10M7 12h6M4 4h16v12H8l-4 4z" },
      { href: "/admin/content/faq", label: "FAQs", icon: "M9 9a3 3 0 116 0c0 2-3 2-3 4M12 17h.01M12 21a9 9 0 100-18 9 9 0 000 18z" },
      { href: "/admin/content/event", label: "Events", icon: "M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" },
      { href: "/admin/content/gallery", label: "Gallery", icon: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" },
      { href: "/admin/settings", label: "Settings", icon: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" },
    ],
  },
];

// Everyday screens on the phone tab bar; the rest sit in the menu.
const tabbar = groups[0].items.filter((i) => ["/admin", "/admin/leads", "/admin/students", "/admin/attendance"].includes(i.href));

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function isActive(path: string, href: string) {
  return href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/");
}

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [user, setUser] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuOpen = menuFor === path;
  const isLogin = path === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    api<{ username: string }>("/api/admin/auth/me")
      .then((u) => setUser(u.username))
      // 401 already redirected to sign-in; anything else means the API is unreachable or misconfigured.
      .catch((e: { status?: number; message: string }) => e.status !== 401 && setFailure(e.message));
  }, [isLogin]);

  if (isLogin) return <>{children}</>;
  if (!user) {
    return (
      <div className="grid min-h-dvh place-items-center bg-zinc-50 px-6 text-center font-archivo text-sm text-zinc-600">
        {failure ? (
          <div className="max-w-sm space-y-3">
            <p className="font-semibold text-zinc-900">The admin cannot reach the server.</p>
            <p>{failure}</p>
            <button type="button" onClick={() => window.location.reload()} className="rounded-md bg-maroon px-4 py-2 font-semibold text-white">
              Try again
            </button>
          </div>
        ) : (
          "Checking sign-in…"
        )}
      </div>
    );
  }

  async function logout() {
    await api("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
    // Full reload on purpose: drops any admin data held in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/admin/login";
  }

  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-6 p-3">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <p className="mb-1 px-3 text-xs font-semibold text-zinc-500">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const on = isActive(path, it.href);
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                      on ? "bg-maroon text-white" : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    <Icon d={it.icon} />
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-zinc-50 font-archivo text-zinc-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-zinc-200 bg-white lg:flex">
        <div className="border-b border-zinc-100 px-6 py-4">
          <Link href="/admin" className="font-rozha text-xl text-maroon">
            Gitanjali
          </Link>
          <p className="text-xs text-zinc-500">Academy admin</p>
        </div>
        <div className="flex-1 overflow-y-auto">{nav}</div>
        <div className="border-t border-zinc-100 p-3 text-sm">
          <p className="px-3 text-zinc-500">Signed in as {user}</p>
          <div className="mt-2 flex gap-2 px-1">
            <a href="/" target="_blank" className="rounded-md px-2 py-1.5 text-zinc-700 hover:bg-zinc-100">
              View website
            </a>
            <button type="button" onClick={logout} className="rounded-md px-2 py-1.5 text-zinc-700 hover:bg-zinc-100">
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="font-rozha text-xl text-maroon">
          Gitanjali
        </Link>
        <button
          type="button"
          onClick={() => setMenuFor(menuOpen ? null : path)}
          aria-expanded={menuOpen}
          className="rounded-md px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>
      {menuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[53px] z-30 overflow-y-auto bg-white lg:hidden">
          {nav}
          <div className="flex gap-2 border-t border-zinc-100 p-4 text-sm">
            <a href="/" target="_blank" className="rounded-md px-3 py-2 text-zinc-700 hover:bg-zinc-100">
              View website
            </a>
            <button type="button" onClick={logout} className="rounded-md px-3 py-2 text-zinc-700 hover:bg-zinc-100">
              Sign out
            </button>
          </div>
        </div>
      )}

      <main className="px-4 pb-24 pt-6 sm:px-6 lg:ml-60 lg:px-10 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {/* Mobile tab bar for the everyday screens */}
      <nav
        aria-label="Quick"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {tabbar.map((it) => {
          const on = isActive(path, it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={on ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${on ? "text-maroon" : "text-zinc-500"}`}
            >
              <Icon d={it.icon} />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
