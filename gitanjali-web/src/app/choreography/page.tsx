import type { Metadata } from "next";
import { WhatsAppWidget } from "@/components/shared/whatsapp-widget";
import Image from "next/image";
import Link from "next/link";
import { PolicyLinks } from "@/components/shared/policy-links";
import { AcademyLogo } from "@/components/shared/academy-logo";
import { ChoreographyForm } from "@/components/shared/choreography-form";
import { WhatsAppIcon } from "@/components/shared/ui";
import { choreography, whatsappLink } from "@/content/site";
import { getSiteData, type SiteData } from "@/lib/site-data";
import { JsonLd, businessJsonLd, faqJsonLd, siteUrl, shareMeta } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Wedding, sangeet, event, school and college choreography",
  description:
    "Dance choreography by Geeta in Chennai: sangeet and wedding dances, family and corporate events, school annual days and college fests. Rehearsals at your home or venue, or on video call.",
  alternates: { canonical: "/choreography" },
  ...shareMeta("/choreography", "Wedding, sangeet and event choreography by Geeta | Gitanjali Dance Academy", "Sangeet and wedding dances, school annual days and college fests. Rehearsals at your venue in Chennai or on video call."),
};

/** The order a booking actually runs in, so the numbers carry meaning. */
const steps = [
  { title: "Tell Geeta the occasion", detail: "The date, how many people are dancing, and any songs you already love." },
  { title: "Get a plan and a price", detail: "Song cuts, who dances where, how many rehearsals, and one fixed price." },
  { title: "Rehearse", detail: "At your home, school or venue in Chennai, or on video call for family in other cities." },
  { title: "Final run-through", detail: "A full dress rehearsal before the day, with entries, exits and spacing set." },
];

const faqs = [
  {
    q: "How early should we book?",
    a: "For a wedding sangeet, four to six weeks ahead gives everyone time to learn without rushing. Schools and colleges usually need three to four weeks.",
  },
  {
    q: "Most of our family lives outside Chennai. Can they still learn?",
    a: "Yes. Geeta teaches them on video call, then everyone rehearses together in Chennai before the day.",
  },
];

export default async function ChoreographyPage() {
  const d = await getSiteData();
  return (
    <div data-theme="classical">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Dance choreography for weddings, events, schools and colleges",
          serviceType: "Dance choreography",
          url: `${siteUrl}/choreography`,
          areaServed: { "@type": "City", name: d.academy.city },
          provider: businessJsonLd(d),
        }}
      />
      <JsonLd data={faqJsonLd({ ...d, faqs: faqs.map((f) => ({ ...f, style: "both" as const })) }, "classical")} />
      <Header />
      <main>
        <Hero d={d} />
        <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <h2 className="max-w-[22ch] font-rozha text-4xl leading-tight text-maroon md:text-5xl">
            One choreographer for every kind of stage
          </h2>
          <div className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-2">
            {choreography.map((c) => (
              <article key={c.id} id={c.id} className="scroll-mt-24">
                <Image
                  src={`/choreography/${c.id}.webp`}
                  alt=""
                  width={1280}
                  height={720}
                  sizes="(min-width: 1280px) 588px, (min-width: 768px) calc(50vw - 52px), calc(100vw - 48px)"
                  className="mb-6 h-auto w-full border-b-2 border-gold"
                />
                <h3 className="font-rozha text-3xl text-maroon">{c.title}</h3>
                <p className="mt-3 max-w-[50ch] text-lg leading-relaxed">{c.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-maroon-deep text-silk">
          <div className="temple-band temple-band--down" aria-hidden="true" />
          <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
            <h2 className="font-rozha text-4xl text-gold md:text-5xl">How a booking works</h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="relative md:pt-10">
                  <span aria-hidden="true" className="absolute left-0 right-0 top-[1.35rem] hidden h-px bg-gold/40 md:block" />
                  <span className="relative flex size-11 items-center justify-center rounded-full border border-gold bg-maroon-deep font-rozha text-xl text-gold md:absolute md:top-0">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-rozha text-2xl text-gold-soft">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-silk/75">{s.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="plan" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
          <div className="grid gap-12 md:grid-cols-[1fr_1.25fr] md:items-start">
            <div>
              <h2 className="font-rozha text-4xl leading-tight text-maroon md:text-5xl">Ask for a plan and a price</h2>
              <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">
                Every performance is different, so there is no fixed rate card. Send the details and Geeta will reply within
                one working day.
              </p>
              <a
                href={whatsappLink("Hi Geeta, I'd like to ask about choreography for an event.", d.academy.whatsappNumber)}
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-maroon underline decoration-gold underline-offset-4"
              >
                <WhatsAppIcon /> Or message on WhatsApp
              </a>
              <dl className="mt-12 space-y-6">
                {faqs.map((f) => (
                  <div key={f.q}>
                    <dt className="font-rozha text-xl text-maroon">{f.q}</dt>
                    <dd className="mt-1 max-w-[50ch] leading-relaxed text-ink/80">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ChoreographyForm types={choreography} whatsappNumber={d.academy.whatsappNumber} />
          </div>
        </section>
      </main>
      <WhatsAppWidget number={d.academy.whatsappNumber} />
      <Footer d={d} />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-maroon-deep text-silk">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
        <Link href="/">
          <AcademyLogo />
        </Link>
        <nav aria-label="Site" className="hidden items-center gap-7 md:flex">
          <Link href="/classical" className="text-silk/85 hover:text-gold">
            Classical classes
          </Link>
          <Link href="/freestyle" className="text-silk/85 hover:text-gold">
            Freestyle classes
          </Link>
        </nav>
        <a href="#plan" className="bg-gold px-5 py-2.5 font-semibold text-maroon-deep hover:bg-gold-soft">
          Get a price
        </a>
      </div>
    </header>
  );
}

function Hero({ d }: { d: SiteData }) {
  return (
    <section className="relative overflow-hidden bg-maroon text-silk">
      <div className="kolam-dots absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-20">
        <div>
          <p className="text-lg italic text-gold-soft">Choreography by Geeta, {d.academy.city}</p>
          <h1 className="mt-4 font-rozha text-[clamp(2.75rem,6.2vw,5.25rem)] leading-[1.02] text-gold">
            Choreography for your group, set to your songs.
          </h1>
          <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-silk/90">
            Weddings, family and corporate events, school annual days and college fests. Geeta plans the routine, teaches it
            to people who say they cannot dance, and rehearses until it holds together on the day.
          </p>
          <a
            href="#plan"
            className="mt-9 inline-block bg-gold px-7 py-4 text-lg font-semibold text-maroon-deep transition-colors hover:bg-gold-soft"
          >
            Ask for a plan and price
          </a>
        </div>
        <div className="mx-auto w-full max-w-md p-3">
          <Image
            preload
            src="/choreography/ensemble.webp"
            alt="Three dancers performing a synchronized routine under golden stage lights"
            width={960}
            height={1280}
            sizes="(min-width: 1024px) 424px, (min-width: 768px) 42vw, (min-width: 496px) 424px, calc(100vw - 72px)"
            className="arch arch-frame h-auto w-full"
          />
        </div>
      </div>
      <div className="temple-band" aria-hidden="true" />
    </section>
  );
}

function Footer({ d }: { d: SiteData }) {
  return (
    <footer className="bg-ink text-sm text-silk/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <p>© {d.academy.name}</p>
        <p className="flex gap-5">
          <Link href="/classical" className="hover:text-gold">
            Classical classes
          </Link>
          <Link href="/freestyle" className="hover:text-gold">
            Freestyle classes
          </Link>
          <a href={d.academy.instagram} target="_blank" rel="noopener" className="hover:text-gold">
            Instagram
          </a>
        </p>
      </div>
      <PolicyLinks />
    </footer>
  );
}
