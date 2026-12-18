import type { Metadata } from "next";
import Link from "next/link";
import { AcademyLogo } from "@/components/shared/academy-logo";
import { GeetaProfile } from "@/components/shared/geeta-profile";
import { ClassModes } from "@/components/shared/class-modes";
import { choreography, fees, rupees, serviceArea } from "@/content/site";
import { EnquiryButton } from "@/components/shared/enquiry";
import { FaqList, Gallery, OfferBanner, PhotoSlot, StickyCta, WhatsAppIcon, waHref } from "@/components/shared/ui";
import { forStyle, getSiteData, type SiteData } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Hip-hop, contemporary, Bollywood and Zumba classes",
  description:
    "Hip-hop, contemporary, Bollywood and Zumba with Geeta: home classes for kids across Chennai, live video-call classes for teens and adults. Beginners welcome. Book a free trial class.",
  alternates: { canonical: "/freestyle" },
  openGraph: { url: "/freestyle", title: "Hip-hop, contemporary, Bollywood and Zumba classes | Gitanjali Dance Academy" },
};

const nav = [
  ["#styles", "Styles"],
  ["#how", "Home or online"],
  ["#geeta", "Geeta"],
  ["#prices", "Prices"],
  ["#faq", "FAQ"],
] as const;

const progs = (d: SiteData) => d.programs.filter((p) => p.style === "freestyle");
const accent = ["border-magenta", "border-cyan"] as const;

export default async function FreestylePage() {
  const d = await getSiteData();
  return (
    <div data-theme="freestyle" className="pb-20 md:pb-0">
      <JsonLd data={businessJsonLd(d, "freestyle")} />
      <JsonLd data={faqJsonLd(d, "freestyle")} />
      {d.offer.active && <OfferBanner style="freestyle" text={d.offer.text} />}
      <Header />
      <main>
        <Hero d={d} />
        <Ticker d={d} />
        <Styles d={d} />
        <ClassModes d={d} style="freestyle" />
        <GeetaProfile style="freestyle" />
        <Choreography d={d} />
        <Reviews d={d} />
        <Prices d={d} />
        <Gallery style="freestyle" items={d.gallery} />
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-20 md:py-28">
          <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">Before you come</h2>
          <div className="mt-10">
            <FaqList style="freestyle" faqs={d.faqs} />
          </div>
        </section>
        <Closing d={d} />
      </main>
      <Footer d={d} />
      <StickyCta style="freestyle" whatsapp={d.academy.whatsappNumber} />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-chalk/10 bg-void/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
        <Link href="/">
          <AcademyLogo />
        </Link>
        <nav aria-label="Freestyle" className="hidden items-center gap-7 font-semibold lg:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="text-chalk/80 hover:text-cyan">
              {label}
            </a>
          ))}
          <Link href="/choreography" className="text-chalk/80 hover:text-cyan">
            Choreography
          </Link>
          <Link href="/classical" className="text-chalk/80 hover:text-cyan">
            Classical
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <EnquiryButton
            style="freestyle"
            className="hidden bg-magenta px-5 py-2.5 font-bold uppercase text-void hover:bg-cyan md:block"
          >
            Book free trial
          </EnquiryButton>
          <details className="relative lg:hidden">
            <summary className="p-2 text-chalk" aria-label="Menu">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M3 6h18M3 12h12M3 18h18" />
              </svg>
            </summary>
            <nav
              aria-label="Freestyle mobile"
              className="absolute right-0 mt-3 flex w-56 flex-col border-2 border-magenta bg-void py-2"
            >
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="px-5 py-3 text-lg font-semibold hover:bg-concrete">
                  {label}
                </a>
              ))}
              <Link href="/choreography" className="px-5 py-3 text-lg font-semibold hover:bg-concrete">
                Choreography
              </Link>
              <Link href="/classical" className="px-5 py-3 text-lg font-semibold hover:bg-concrete">
                Classical classes
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function Hero({ d }: { d: SiteData }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="outline-type pointer-events-none absolute -left-6 top-4 select-none whitespace-nowrap font-shoulders text-[clamp(9rem,28vw,26rem)] font-black uppercase leading-[0.78] opacity-[0.12]"
      >
        Move
        <br />
        Move
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-16 pt-12 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-16">
        <div>
          <p className="font-semibold text-cyan">Hip-hop, contemporary, Bollywood, Zumba</p>
          <h1 className="mt-3 font-shoulders text-[clamp(4.5rem,13vw,10.5rem)] font-black uppercase leading-[0.82] tracking-tight">
            Move loud.
          </h1>
          <p className="mt-6 max-w-[44ch] text-xl leading-relaxed text-chalk/85">
            Geeta teaches kids at home across {d.academy.city}, and teens and adults live on video call. Total beginners
            welcome, and your first class is free.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <EnquiryButton
              style="freestyle"
              className="bg-magenta px-7 py-4 text-lg font-bold uppercase tracking-wide text-void transition-colors hover:bg-cyan"
            >
              Book free trial
            </EnquiryButton>
            <EnquiryButton
              style="freestyle"
              intent="admission"
              className="border-2 border-chalk px-7 py-4 text-lg font-bold uppercase tracking-wide transition-colors hover:border-cyan hover:text-cyan"
            >
              Enrol now
            </EnquiryButton>
          </div>
          <a
            href={waHref("freestyle", d.academy.whatsappNumber)}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-chalk/75 hover:text-cyan"
          >
            <WhatsAppIcon /> Questions? Message us on WhatsApp
          </a>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6">
            {d.stats.freestyle.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-shoulders text-4xl font-black text-magenta sm:text-5xl">{s.value}</dd>
                <dd className="text-sm font-semibold text-chalk/70">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-md rotate-2">
          <PhotoSlot
            style="freestyle"
            priority
            src={mediaUrl(d.heroImages.freestyle)}
            alt="A dancer mid-way through a hip-hop routine"
            className="scanlines aspect-[4/5] w-full border-4 border-chalk"
          />
          <span
            aria-hidden="true"
            className="absolute -top-3 left-8 h-7 w-28 -rotate-6 bg-cyan/80 mix-blend-screen"
          />
        </div>
      </div>
    </section>
  );
}

function Ticker({ d }: { d: SiteData }) {
  const words = progs(d).map((p) => p.name.replace(" & dance fitness", ""));
  const run = [...words, "Sangeet", "Annual day", ...words, "Sangeet", "Annual day"];
  return (
    <div className="-rotate-2 overflow-hidden border-y-4 border-void bg-magenta py-3 text-void" aria-hidden="true">
      <div className="ticker">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {run.map((w, i) => (
              <span key={i} className="px-6 font-shoulders text-4xl font-black uppercase md:text-5xl">
                {w} <span className="pl-6 text-void/40">/</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Styles({ d }: { d: SiteData }) {
  return (
    <section id="styles" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 md:py-28">
      <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">Pick your style</h2>
      <p className="mt-4 max-w-[50ch] text-lg text-chalk/75">
        Not sure which one? Book a trial and Geeta will help you choose.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {progs(d).map((p, i) => (
          <article key={p.id} className={`flex flex-col border-t-8 bg-concrete ${accent[i % 2]}`}>
            <PhotoSlot style="freestyle" src={mediaUrl(p.imageUrl)} alt={`${p.name} class`} programId={p.id} className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-shoulders text-4xl font-black uppercase md:text-5xl">{p.name}</h3>
                <span className="shrink-0 text-chalk/70">{p.ages}</span>
              </div>
              <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-chalk/85">{p.summary}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {p.levels.map((l) => (
                  <li key={l} className="border border-chalk/30 px-3 py-1 text-sm font-semibold">
                    {l}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-center justify-between gap-4 pt-8">
                <span className="text-lg">
                  {rupees(p.monthlyFee)} <span className="text-chalk/60">online</span>
                  {p.homeFee != null && (
                    <>
                      <br />
                      {rupees(p.homeFee)} <span className="text-chalk/60">at home</span>
                    </>
                  )}
                </span>
                <EnquiryButton
                  style="freestyle"
                  programId={p.id}
                  className="bg-chalk px-5 py-2.5 font-bold uppercase text-void hover:bg-cyan"
                >
                  Try {p.name.split(" ")[0]}
                </EnquiryButton>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Choreography({ d }: { d: SiteData }) {
  const events = forStyle(d.events, "freestyle");
  return (
    <section className="mx-auto grid max-w-7xl gap-16 px-6 py-20 md:py-28 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="font-shoulders text-5xl font-black uppercase leading-[0.9] md:text-7xl">Sangeet coming up?</h2>
        <p className="mt-5 max-w-[48ch] text-lg text-chalk/80">
          Geeta choreographs weddings, events, school annual days and college fests. She sets the routine to your song and
          teaches it at home or on video call, so family in other cities can learn it too.
        </p>
        <Link
          href="/choreography"
          className="mt-8 inline-block bg-cyan px-6 py-3.5 text-lg font-bold uppercase text-void hover:bg-magenta"
        >
          Plan a choreography
        </Link>
      </div>
      <div>
        <ul className="divide-y divide-chalk/15 border-y border-chalk/15">
          {choreography.map((c) => (
            <li key={c.id} className="py-5">
              <h3 className="font-shoulders text-3xl font-black uppercase">{c.title}</h3>
            </li>
          ))}
        </ul>
        {events.length > 0 && (
          <>
            <h3 className="mt-12 font-shoulders text-4xl font-black uppercase">On stage</h3>
            <ul className="mt-4 divide-y divide-chalk/15 border-y border-chalk/15">
              {events.map((e) => (
                <li key={e.name} className="py-5">
                  <p className="text-sm font-semibold text-magenta">{e.when}</p>
                  <p className="mt-1 font-shoulders text-2xl font-black uppercase">{e.name}</p>
                  <p className="mt-1 text-chalk/75">{e.detail}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

function Reviews({ d }: { d: SiteData }) {
  const list = d.testimonials.filter((t) => t.style === "freestyle");
  return (
    <section className="halftone">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-2 md:py-24">
        {list.map((t, i) => (
          <figure key={t.quote} className={`bg-void p-8 ${i % 2 ? "md:mt-12 md:rotate-1" : "md:-rotate-1"}`}>
            <blockquote className="font-shoulders text-3xl font-bold uppercase leading-tight md:text-4xl">{t.quote}</blockquote>
            <figcaption className="mt-5 font-semibold text-cyan">
              {t.name}, <span className="text-chalk/70">{t.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Prices({ d }: { d: SiteData }) {
  return (
    <section id="prices" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 md:py-28">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">Prices</h2>
          <p className="mt-5 max-w-[40ch] text-lg text-chalk/85">{fees.trialNote}</p>
          <p className="mt-3 max-w-[40ch] text-chalk/65">
            Home classes cost more because Geeta travels to you. Pay monthly by UPI, card or netbanking. Want two styles? Ask
            about combo pricing.
          </p>
        </div>
        <div>
          <table className="w-full border-collapse border-t-2 border-chalk text-left">
            <caption className="sr-only">Monthly fees, online and at home</caption>
            <thead>
              <tr className="border-b border-chalk/15 text-sm font-semibold text-chalk/65">
                <th scope="col" className="py-3">
                  <span className="sr-only">Style</span>
                </th>
                <th scope="col" className="py-3 text-right">Online</th>
                <th scope="col" className="py-3 pl-4 text-right">At home</th>
              </tr>
            </thead>
            <tbody>
              {progs(d).map((p) => (
                <tr key={p.id} className="border-b border-chalk/15">
                  <th scope="row" className="py-4 font-shoulders text-2xl font-black uppercase sm:text-3xl">
                    {p.name}
                  </th>
                  <td className="py-4 text-right text-lg">{rupees(p.monthlyFee)}</td>
                  <td className="py-4 pl-4 text-right text-lg">
                    {p.homeFee != null ? rupees(p.homeFee) : <span className="text-chalk/55">Online only</span>}
                  </td>
                </tr>
              ))}
              <tr className="border-b border-chalk/15">
                <th scope="row" className="py-4 text-lg font-normal">
                  Admission, one time
                </th>
                <td colSpan={2} className="py-4 text-right text-lg">
                  {rupees(d.academy.admissionFee)}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-sm text-chalk/55">Fees are per month.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <EnquiryButton
              style="freestyle"
              intent="admission"
              className="flex-1 bg-magenta px-6 py-4 text-lg font-bold uppercase text-void hover:bg-cyan"
            >
              Enrol now
            </EnquiryButton>
            <EnquiryButton
              style="freestyle"
              className="flex-1 border-2 border-chalk px-6 py-4 text-lg font-bold uppercase hover:border-cyan hover:text-cyan"
            >
              Free trial first
            </EnquiryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function Closing({ d }: { d: SiteData }) {
  return (
    <section className="bg-magenta text-void">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-[1.4fr_1fr] md:py-24">
        <div>
          <h2 className="font-shoulders text-[clamp(3.5rem,9vw,7.5rem)] font-black uppercase leading-[0.85]">
            First class is on us.
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <EnquiryButton style="freestyle" className="bg-void px-7 py-4 text-lg font-bold uppercase text-chalk hover:text-cyan">
              Book free trial
            </EnquiryButton>
            <a
              href={waHref("freestyle", d.academy.whatsappNumber)}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 border-2 border-void px-6 py-4 text-lg font-bold uppercase hover:bg-void hover:text-chalk"
            >
              <WhatsAppIcon /> WhatsApp
            </a>
          </div>
        </div>
        <address className="space-y-3 text-lg font-semibold not-italic">
          <p>Kids at home {serviceArea(d.academy)}</p>
          <p>Video call from anywhere</p>
          <p>{d.academy.hours}</p>
          <p>
            <a href={d.academy.phoneHref} className="underline-offset-4 hover:underline">
              {d.academy.phoneDisplay}
            </a>
          </p>
          <p>
            <Link href="/choreography" className="underline underline-offset-4">
              Wedding and event choreography
            </Link>
          </p>
        </address>
      </div>
    </section>
  );
}

function Footer({ d }: { d: SiteData }) {
  return (
    <footer className="text-sm text-chalk/55">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <p>
          © {d.academy.name}
        </p>
        <p className="flex gap-5">
          <Link href="/classical" className="hover:text-cyan">
            Classical classes
          </Link>
          <Link href="/choreography" className="hover:text-cyan">
            Choreography
          </Link>
          <a href={d.academy.instagram} target="_blank" rel="noopener" className="hover:text-cyan">
            Instagram
          </a>
          <a href={d.academy.youtube} target="_blank" rel="noopener" className="hover:text-cyan">
            YouTube
          </a>
        </p>
      </div>
    </footer>
  );
}
