import Image from "next/image";
import type { Style } from "@/content/site";

export function GeetaProfile({ style }: { style: Style }) {
  const classical = style === "classical";
  return (
    <section id="geeta" aria-labelledby="geeta-title" className="scroll-mt-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-[2fr_3fr] md:gap-14 md:py-24 lg:gap-20 lg:px-12">
        <Image
          src="/dance/geetanjali-portrait.webp"
          alt="Geetanjali looking up at the camera with a finger to her lips"
          width={669}
          height={798}
          sizes="(min-width: 1024px) 390px, (min-width: 768px) 36vw, 288px"
          className={`mx-auto aspect-[10/11] w-full max-w-72 object-cover object-top md:max-w-none ${classical ? "arch arch-frame" : "-rotate-2 border-4 border-magenta"}`}
        />
        <div>
          <p className={`mb-3 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.16em] ${classical ? "text-maroon" : "text-cyan"}`}>
            <span aria-hidden="true" className={`h-0.5 w-10 ${classical ? "bg-gold" : "bg-magenta"}`} />
            Your instructor
          </p>
          <h2
            id="geeta-title"
            className={classical
              ? "font-rozha text-[clamp(2.25rem,5vw,3.75rem)] leading-tight text-maroon"
              : "font-shoulders text-5xl font-black uppercase md:text-6xl lg:text-7xl"}
          >
            Meet Geetanjali
          </h2>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed lg:text-xl">
            Geeta moved from Thrissur, Kerala, to Chennai to pursue her dream of a life in dance.
            Today, she teaches every class herself, from home lessons for children to live online classes for all ages.
          </p>
          <p className={`my-6 border-l-2 pl-4 ${classical ? "border-gold text-maroon" : "border-magenta text-chalk"}`}>
            <strong className="block text-lg">BA &amp; MA in Bharatanatyam</strong>
            <span className="opacity-80">University of Madras</span>
          </p>
          <a
            href="https://www.instagram.com/gitanjaliofficial_/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Geetanjali on Instagram @gitanjaliofficial_"
            className={`inline-flex items-center gap-2 border px-4 py-2.5 font-semibold transition-colors ${classical
              ? "rounded-lg border-maroon/50 text-maroon hover:bg-maroon hover:text-silk"
              : "border-cyan text-cyan hover:bg-cyan hover:text-void"}`}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            @gitanjaliofficial_
          </a>
        </div>
      </div>
    </section>
  );
}
