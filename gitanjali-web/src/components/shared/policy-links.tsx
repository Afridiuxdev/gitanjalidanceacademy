import Link from "next/link";
import { policyPages } from "@/content/policies";

export function PolicyLinks({ inForm = false }: { inForm?: boolean }) {
  return (
    <nav aria-label="Policies and support"
      className={`flex flex-wrap gap-x-5 gap-y-2 text-sm ${inForm ? "" : "mx-auto max-w-7xl justify-center border-t border-white/15 px-6 py-5"}`}>
      {policyPages.map(({ href, title }) => (
        <Link key={href} href={href} target={inForm ? "_blank" : undefined}
          rel={inForm ? "noopener" : undefined} className="underline decoration-current/50 underline-offset-4 hover:decoration-current">
          {title}
        </Link>
      ))}
    </nav>
  );
}
