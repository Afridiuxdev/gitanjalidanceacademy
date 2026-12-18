import Link from "next/link";
import { PolicyLinks } from "@/components/shared/policy-links";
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
    <main className="relative flex min-h-dvh flex-col">
      <JsonLd data={businessJsonLd(d)} />
      <h1 className="sr-only">
        {academy.name}: classical and freestyle dance classes with Geeta, at home in {d.academy.city} and online
      </h1>

      <header className="sticky top-0 z-30 border-b border-gold/40 bg-black text-silk">
        <div className="flex h-[4.5rem] items-center justify-between gap-6 px-6 md:px-12 lg:px-16">
          <Link href="/" aria-label={`${academy.name}, home`}>
            <AcademyLogo />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            <Link href="/classical" className="text-silk/85 hover:text-gold">
              Classical
            </Link>
            <Link href="/freestyle" className="text-silk/85 hover:text-cyan">
              Freestyle
            </Link>
            <Link href="/choreography" className="text-silk/85 hover:text-gold">
              Choreography
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <EnquiryButton
              style="classical"
              className="bg-gold px-4 py-2.5 font-semibold text-maroon-deep hover:bg-gold-soft sm:px-5"
            >
              Book free trial
            </EnquiryButton>
            <details className="relative md:hidden">
              <summary className="p-2 text-gold" aria-label="Menu">
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M3 7h18M3 12h18M3 17h18" />
                </svg>
              </summary>
              <nav aria-label="Main mobile" className="absolute right-0 mt-3 flex w-56 flex-col border border-gold/40 bg-black py-2 shadow-xl">
                <Link href="/classical" className="px-5 py-3 text-lg hover:bg-maroon">
                  Classical classes
                </Link>
                <Link href="/freestyle" className="px-5 py-3 text-lg hover:bg-maroon">
                  Freestyle classes
                </Link>
                <Link href="/choreography" className="px-5 py-3 text-lg hover:bg-maroon">
                  Choreography
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
      {/* Classical half */}
      <section
        data-theme="classical"
        className="group relative flex min-h-[50dvh] flex-1 flex-col justify-end bg-maroon! text-silk! transition-[flex-grow] duration-500 ease-out md:min-h-[calc(100dvh-9rem)] md:hover:grow-[1.5]"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <PhotoSlot style="classical" src={mediaUrl(d.heroImages.classical)} alt="" className="h-full" imageClassName="object-top" />
          <div className="absolute inset-0 bg-linear-to-t from-maroon-deep via-maroon-deep/80 to-maroon-deep/10" />
        </div>
        <div className="relative px-6 pb-14 pt-20 md:px-12 md:pb-[min(6rem,7dvh)] lg:px-16">
          <p className="font-spectral text-lg italic text-gold-soft">Bharatanatyam and Kathak</p>
          <h2 className="mt-2 font-rozha text-[clamp(3.25rem,min(9vw,13dvh),7.5rem)] leading-[0.95] text-gold">Classical</h2>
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
        className="group relative flex min-h-[50dvh] flex-1 flex-col justify-end overflow-hidden transition-[flex-grow] duration-500 ease-out md:min-h-[calc(100dvh-9rem)] md:hover:grow-[1.5]"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <PhotoSlot style="freestyle" src={mediaUrl(d.heroImages.freestyle)} alt="" className="h-full" imageClassName="object-top" />
          <div className="absolute inset-0 bg-linear-to-t from-void via-void/80 to-void/10" />
        </div>
        <div className="relative px-6 pb-14 pt-20 md:px-12 md:pb-[min(6rem,7dvh)] lg:px-16">
          <p className="font-semibold text-cyan">Hip-hop, contemporary, Bollywood, Zumba</p>
          <h2 className="mt-2 font-shoulders text-[clamp(3.75rem,min(10vw,14dvh),8.5rem)] font-black uppercase leading-[0.85] tracking-tight">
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

      </div>

      {/* Choreography: a third service, so it gets its own band under both halves */}
      <div className="border-t border-gold/40 bg-black px-6 py-5 md:h-[4.5rem] md:py-0">
        <div className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center gap-x-6 gap-y-2 text-center sm:flex-row">
          <p className="font-spectral text-lg italic text-silk/80">
            Geeta also choreographs weddings, sangeet, events, schools and colleges.
          </p>
          <Link
            href="/choreography"
            className="shrink-0 font-semibold text-gold underline decoration-gold/50 underline-offset-4 hover:text-gold-soft"
          >
            See choreography
          </Link>
        </div>
      </div>

      <footer className="bg-black pb-16 text-silk/80 lg:pb-0 lg:px-52">
        <PolicyLinks />
      </footer>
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
