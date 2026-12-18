import Link from "next/link";
import { academy, whatsappLink } from "@/content/site";
import { getSiteData } from "@/lib/site-data";
import { EnquiryButton } from "@/components/shared/enquiry";
import { mediaUrl } from "@/lib/api";
import { PhotoSlot, WhatsAppIcon } from "@/components/shared/ui";
import { JsonLd, businessJsonLd } from "@/lib/seo";

export default async function Home() {
  const d = await getSiteData();
  return (
    <main className="relative flex min-h-dvh flex-col md:flex-row">
      <JsonLd data={businessJsonLd(d)} />
      <h1 className="sr-only">{academy.name}: classical and freestyle dance classes</h1>

      {/* Emblem straddling the seam */}
      <div className="pointer-events-none absolute left-1/2 top-10 z-20 hidden -translate-x-1/2 md:block">
        <div className="flex size-28 flex-col items-center justify-center rounded-full border-2 border-gold bg-maroon-deep text-center shadow-[0_0_0_6px_#000]">
          <span className="font-rozha text-3xl leading-none text-gold">G</span>
          <span className="mt-1 font-spectral text-xs text-gold-soft">Gitanjali</span>
        </div>
      </div>
      <p className="absolute left-6 top-6 z-20 font-rozha text-xl text-gold md:hidden">{academy.name}</p>

      {/* Classical half */}
      <section
        data-theme="classical"
        className="group relative flex min-h-[50dvh] flex-1 flex-col justify-end bg-maroon! text-silk! transition-[flex-grow] duration-500 ease-out md:min-h-dvh md:hover:grow-[1.5]"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <PhotoSlot style="classical" src={mediaUrl(d.heroImages.classical)} alt="" className="h-full" />
          <div className="absolute inset-0 bg-linear-to-t from-maroon-deep via-maroon-deep/80 to-maroon-deep/10" />
        </div>
        <div className="relative px-6 pb-14 pt-20 md:px-12 md:pb-24 lg:px-16">
          <p className="font-spectral text-lg italic text-gold-soft">Bharatanatyam and Kathak</p>
          <h2 className="mt-2 font-rozha text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.95] text-gold">Classical</h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-silk/90">
            Taught guru to student, from the first adavu to the arangetram stage.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/classical"
              className="bg-gold px-7 py-3.5 text-lg font-semibold text-maroon-deep transition-colors after:absolute after:inset-0 hover:bg-gold-soft"
            >
              Explore classical
            </Link>
            <EnquiryButton
              style="classical"
              className="relative z-10 text-lg text-gold-soft underline decoration-gold/60 underline-offset-4 hover:text-silk"
            >
              Book a free trial
            </EnquiryButton>
          </div>
        </div>
        <div className="temple-band relative" aria-hidden="true" />
      </section>

      {/* Freestyle half */}
      <section
        data-theme="freestyle"
        className="group relative flex min-h-[50dvh] flex-1 flex-col justify-end overflow-hidden transition-[flex-grow] duration-500 ease-out md:min-h-dvh md:hover:grow-[1.5]"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <PhotoSlot style="freestyle" src={mediaUrl(d.heroImages.freestyle)} alt="" className="h-full" />
          <div className="absolute inset-0 bg-linear-to-t from-void via-void/80 to-void/10" />
        </div>
        <div
          aria-hidden="true"
          className="outline-type--magenta pointer-events-none absolute -right-4 top-16 select-none font-shoulders text-[clamp(8rem,22vw,20rem)] font-black uppercase leading-[0.8] opacity-40 md:top-32"
        >
          Move
        </div>
        <div className="relative px-6 pb-14 pt-20 md:px-12 md:pb-24 lg:px-16">
          <p className="font-semibold text-cyan">Hip-hop, contemporary, Bollywood, Zumba</p>
          <h2 className="mt-2 font-shoulders text-[clamp(3.75rem,10vw,8.5rem)] font-black uppercase leading-[0.85] tracking-tight">
            Freestyle
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-chalk/85">
            Beginners to battle-ready. Find your groove with a crew that has your back.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/freestyle"
              className="bg-magenta px-7 py-3.5 text-lg font-bold uppercase tracking-wide text-void transition-colors after:absolute after:inset-0 hover:bg-cyan"
            >
              Explore freestyle
            </Link>
            <EnquiryButton
              style="freestyle"
              className="relative z-10 text-lg font-semibold text-cyan underline decoration-cyan/50 underline-offset-4 hover:text-chalk"
            >
              Book a free trial
            </EnquiryButton>
          </div>
        </div>
        <div className="h-[18px] bg-magenta" aria-hidden="true" />
      </section>

      <a
        href={whatsappLink("Hi, I'd like to know about dance classes at Gitanjali.", d.academy.whatsappNumber)}
        target="_blank"
        rel="noopener"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-black shadow-lg transition-transform hover:scale-105"
      >
        <WhatsAppIcon className="size-6" />
        <span className="hidden sm:inline">Ask on WhatsApp</span>
        <span className="sr-only sm:hidden">Ask on WhatsApp</span>
      </a>
    </main>
  );
}
