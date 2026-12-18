import Link from "next/link";
import Image from "next/image";
import { AcademyLogo } from "@/components/shared/academy-logo";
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
      <h1 className="sr-only">
        {academy.name}: classical and freestyle dance classes with Geeta, at home in {d.academy.city} and online
      </h1>

      {/* Emblem straddling the seam */}
      <div className="pointer-events-none absolute left-1/2 top-10 z-20 hidden -translate-x-1/2 md:block">
        <Image src="/gitanjali-profile.png" alt="" width={160} height={160}
          className="rounded-full border-2 border-gold shadow-[0_0_0_6px_#000]" />
      </div>
      <div className="absolute left-6 top-4 z-20 rounded-lg bg-maroon-deep/95 px-3 py-2 md:hidden">
        <AcademyLogo />
      </div>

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
            Kids learn at home with Geeta, everyone else live on video call. Beginners welcome.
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

      <Link
        href="/choreography"
        className="relative z-20 order-last bg-gold px-6 py-5 text-center font-semibold text-maroon-deep hover:bg-gold-soft md:absolute md:bottom-10 md:left-1/2 md:-translate-x-1/2 md:whitespace-nowrap md:rounded-full md:border-2 md:border-black md:px-6 md:py-3"
      >
        Wedding, event and school choreography
      </Link>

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
