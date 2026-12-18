import Link from "next/link";
import type { Style } from "@/content/site";

/** Two-way switch in the landing-page headers: jump between the classical and freestyle pages. */
export function StyleSwitch({ current }: { current: Style }) {
  const classical = current === "classical";
  const frame = classical ? "border-gold/50" : "border-chalk/30";
  const on = classical ? "bg-gold text-maroon-deep" : "bg-magenta text-void";
  const off = classical ? "text-silk/80 hover:text-gold" : "text-chalk/75 hover:text-cyan";
  const items: [Style, string][] = [
    ["classical", "Classical"],
    ["freestyle", "Freestyle"],
  ];
  return (
    <nav aria-label="Switch style" className={`flex shrink-0 rounded-full border p-0.5 text-xs font-semibold sm:text-sm ${frame}`}>
      {items.map(([s, label]) => (
        <Link
          key={s}
          href={`/${s}`}
          aria-current={s === current ? "page" : undefined}
          className={`rounded-full px-2 py-1 transition-colors sm:px-4 sm:py-1.5 ${s === current ? on : off}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
