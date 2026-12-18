import Link from "next/link";
import { AcademyLogo } from "@/components/shared/academy-logo";
import { PolicyLinks } from "@/components/shared/policy-links";
import { getSiteData } from "@/lib/site-data";

export default async function PolicyLayout({ children }: { children: React.ReactNode }) {
  const { academy } = await getSiteData();
  return (
    <div data-theme="classical" className="min-h-dvh">
      <header className="bg-maroon-deep text-silk">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/"><AcademyLogo /></Link>
          <Link href="/" className="font-semibold text-gold-soft hover:underline">Back to home</Link>
        </div>
        <div className="temple-band" aria-hidden="true" />
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12 md:py-20">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-maroon">{academy.name}</p>
        <article className="text-lg leading-relaxed [&_a]:break-words [&_a]:font-semibold [&_a]:text-maroon [&_a]:underline [&_a]:underline-offset-4 [&_h1]:font-rozha [&_h1]:text-4xl [&_h1]:leading-tight [&_h1]:text-maroon md:[&_h1]:text-5xl [&_h2]:mt-8 [&_h2]:font-rozha [&_h2]:text-2xl [&_h2]:text-maroon [&_p]:mt-3">
          {children}
        </article>
      </main>
      <footer className="bg-ink text-silk"><PolicyLinks /></footer>
    </div>
  );
}
