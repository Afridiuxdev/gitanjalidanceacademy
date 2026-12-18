import type { Metadata } from "next";
import { WhatsAppWidget } from "@/components/shared/whatsapp-widget";
import Image from "next/image";
import Link from "next/link";
import { PolicyLinks } from "@/components/shared/policy-links";
import { Testimonials } from "@/components/shared/testimonials";
import { AcademyLogo } from "@/components/shared/academy-logo";
import { StyleSwitch } from "@/components/shared/style-switch";
import { GeetaProfile } from "@/components/shared/geeta-profile";
import { ClassModes } from "@/components/shared/class-modes";
import { choreography, rupees, serviceArea } from "@/content/site";
import { EnquiryButton } from "@/components/shared/enquiry";
import { FaqList, Gallery, OfferBanner, PhotoSlot, StickyCta, WhatsAppIcon, waHref } from "@/components/shared/ui";
import { forStyle, getSiteData, type SiteData } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { JsonLd, businessJsonLd, faqJsonLd, shareMeta } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Hip-hop, contemporary, Bollywood and Zumba classes",
  description:
    "Hip-hop, contemporary, Bollywood and Zumba with Geeta: home classes for kids across Chennai, live video-call classes for teens and adults. Beginners welcome. Book a free trial class.",
  alternates: { canonical: "/freestyle" },
  ...shareMeta("/freestyle", "Hip-hop, Bollywood, contemporary and Zumba classes | Gitanjali Dance Academy", "Beginners welcome. Kids learn at home in Chennai, teens and adults live on video call. First class free."),
};

const nav = [
  ["#styles", "Styles"],
  ["#how", "Home or online"],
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
        <Testimonials style="freestyle" reviews={d.testimonials} />
        <Prices d={d} />
        <Gallery style="freestyle" items={d.gallery} />
        <section id="faq" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 md:py-28">
          <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">Before you come</h2>
          <div className="mt-10">
            <FaqList style="freestyle" faqs={d.faqs} />
          </div>
        </section>
        <Closing d={d} />
      </main>
      <Footer d={d} />
      <StickyCta style="freestyle" whatsapp={d.academy.whatsappNumber} />
      <WhatsAppWidget number={d.academy.whatsappNumber} desktopOnly />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-chalk/10 bg-void/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link href="/" className="shrink-0">
          <AcademyLogo freestyle />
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
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <StyleSwitch current="freestyle" />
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
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function Hero({ d }: { d: SiteData }) {
  const upload = mediaUrl(d.heroImages.freestyle);
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-x-8 gap-y-4 px-6 pt-6 md:gap-y-6 md:pt-16 pb-14 md:grid-cols-2 md:py-16">
      <div className="md:self-end">
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-cyan sm:text-sm">
          <span aria-hidden="true" className="h-0.5 w-8 bg-cyan" />
          {d.academy.city} &amp; online
        </p>
        <h1 className="mt-5 font-shoulders text-[clamp(3.5rem,17vw,8rem)] leading-[0.88] font-black uppercase tracking-tight md:text-[clamp(4rem,10.5vw,8.5rem)]">
          Freestyle
          <span className="block text-magenta">Dance</span>
        </h1>
      </div>
      <PhotoSlot
        style="freestyle"
        priority
        src={upload ?? "/dance/freestyle-hero.webp"}
        alt={upload ? "Freestyle dance" : "A street dancer in a magenta jacket leaping against cyan brush strokes"}
        className={`mx-auto w-full md:col-start-2 md:row-span-2 md:row-start-1 md:max-w-none ${upload ? "aspect-[4/5] max-w-72" : "aspect-square max-w-[min(56vw,28svh)] sm:max-w-sm"}`}
      />
      <div className="md:self-start">
        <p className="max-w-[44ch] leading-relaxed sm:text-lg text-chalk/85">
          Try hip-hop, contemporary, Bollywood or Zumba with Geeta. Kids can learn at home in {d.academy.city}.
          All ages can join live online.
        </p>
        <p className="mt-3 font-semibold">New to dance? Your first class is free.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <EnquiryButton style="freestyle"
            className="bg-magenta px-4 py-3.5 text-sm font-bold uppercase text-void transition-colors hover:bg-cyan lg:px-6 lg:text-base">
            Book free trial <span aria-hidden="true">&rarr;</span>
          </EnquiryButton>
          <EnquiryButton style="freestyle" intent="admission"
            className="border-2 border-chalk px-4 py-3 text-sm font-bold uppercase transition-colors hover:border-cyan hover:text-cyan lg:px-6 lg:text-base">
            Enrol now
          </EnquiryButton>
        </div>
        <a href={waHref("freestyle", d.academy.whatsappNumber)} target="_blank" rel="noopener"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-chalk/75 hover:text-cyan">
          <WhatsAppIcon /> Questions? Message Geeta on WhatsApp
        </a>
      </div>
      {d.stats.freestyle.length > 0 && (
        <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-chalk/20 pt-6 md:col-span-2">
          {d.stats.freestyle.map((s) => (
            <div key={s.label} className="flex flex-col gap-1 md:flex-row md:items-center md:justify-center md:gap-4">
              <dt className="text-xs font-semibold text-chalk/75 sm:text-sm">{s.label}</dt>
              <dd className="order-first font-shoulders text-3xl font-black uppercase text-cyan sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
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
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {progs(d).map((p, i) => (
          <article key={p.id} className={`flex min-w-0 flex-col border-t-4 bg-concrete ${accent[i % 2]}`}>
            <PhotoSlot style="freestyle" src={mediaUrl(p.imageUrl)} alt={`${p.name} class`} programId={p.id} className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col p-5 lg:px-4 xl:px-5">
              <h3 className="font-shoulders text-3xl leading-tight font-black uppercase lg:text-2xl xl:text-3xl">{p.name}</h3>
              <span className="mt-1 text-sm text-chalk/70">{p.ages}</span>
              <p className="mt-3 leading-relaxed text-chalk/85">{p.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {p.levels.map((l) => (
                  <li key={l} className="border border-chalk/30 px-2 py-1 text-xs font-semibold">
                    {l}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-4 pt-6">
                <dl aria-label="Monthly fees" className="space-y-2 border-t border-chalk/15 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-2 text-sm text-chalk/85">
                      <svg aria-hidden="true" className="size-5 text-magenta" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                        <rect x="2" y="6" width="14" height="12" rx="2" />
                        <path d="m16 10 6-3v10l-6-3" />
                      </svg>
                      {p.homeFee == null ? "Online only" : "Online"}
                    </dt>
                    <dd className="font-semibold tabular-nums">{rupees(p.monthlyFee)}</dd>
                  </div>
                  {p.homeFee != null && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-2 text-sm text-chalk/85">
                        <svg aria-hidden="true" className="size-5 text-cyan" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9" />
                        </svg>
                        At home
                      </dt>
                      <dd className="font-semibold tabular-nums">{rupees(p.homeFee)}</dd>
                    </div>
                  )}
                </dl>
                <EnquiryButton
                  style="freestyle"
                  programId={p.id}
                  className="w-full bg-chalk px-2 py-3 text-sm font-bold uppercase text-void hover:bg-cyan"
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
    <section id="choreography" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="font-shoulders text-5xl font-black uppercase leading-none md:text-7xl">
            Event <span className="text-cyan">choreography</span>
          </h2>
          <p className="mt-4 max-w-[60ch] text-lg text-chalk/80">
            Pick your songs. Geeta creates a routine for your group and teaches it in person or on a live video call.
          </p>
        </div>
        <Link
          href="/choreography#plan"
          className="bg-cyan px-6 py-3.5 font-bold uppercase text-void hover:bg-magenta"
        >
          Plan your event
        </Link>
      </div>
      <div>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {choreography.map((c, i) => (
            <li key={c.id}>
              <Link href={`/choreography#${c.id}`}
                className={`group flex h-full flex-col border-t-4 bg-concrete hover:bg-smoke ${accent[i % 2]}`}>
                <Image src={`/choreography/freestyle-${c.id}.webp`} alt="" width={880} height={495}
                  sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 46vw" className="h-auto w-full" />
                <h3 className="flex flex-1 items-center justify-between gap-1 p-3 font-shoulders text-xl leading-tight font-black uppercase sm:p-4 sm:text-2xl">
                  {c.title}
                  <span aria-hidden="true" className={i % 2 ? "text-cyan" : "text-magenta"}>&#8599;</span>
                </h3>
              </Link>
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

function Prices({ d }: { d: SiteData }) {
  const programs = progs(d);
  if (!programs.length) return null;
  const hasHome = programs.some((p) => p.homeFee != null);
  const modes = hasHome ? (["online", "home"] as const) : (["online"] as const);

  return (
    <section id="prices" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan">Monthly prices</p>
        <h2 className="mt-3 font-shoulders text-5xl font-black uppercase md:text-7xl">
          Your first class is <span className="text-magenta">free</span>
        </h2>
        <p className="mt-4 text-chalk/80 md:text-lg">
          Pay only if you join. The one-time admission fee is {rupees(d.academy.admissionFee)}.
        </p>
      </div>
      <div className={hasHome ? "mt-10 grid gap-6 md:grid-cols-2" : "mx-auto mt-10 max-w-lg"}>
        {modes.map((mode) => {
          const home = mode === "home";
          return (
            <article key={mode} className={`flex flex-col border-t-4 bg-concrete p-5 sm:p-8 ${home ? "border-cyan" : "border-magenta"}`}>
              <h3 className="font-shoulders text-4xl font-black uppercase sm:text-5xl">
                {home ? "At home" : "Live online"}
              </h3>
              <p className="mt-2 flex-1 text-chalk/75">
                {home ? `For children ${serviceArea(d.academy)}` : "For all ages, anywhere"}
              </p>
              <dl className="my-6 divide-y divide-chalk/15 border-y border-chalk/15">
                {programs.map((p) => {
                  const fee = home ? p.homeFee : p.monthlyFee;
                  return (
                    <div key={p.id} className="flex items-center justify-between gap-3 py-4">
                      <dt className="font-semibold">{p.name}</dt>
                      <dd className="shrink-0 tabular-nums">
                        {fee == null ? (
                          <span className="text-sm text-chalk/70">Online only</span>
                        ) : (
                          <strong className="text-lg">{rupees(fee)}</strong>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <EnquiryButton
                style="freestyle"
                mode={mode}
                className={`px-3 py-4 font-bold uppercase text-void transition-colors hover:bg-chalk ${home ? "bg-cyan" : "bg-magenta"}`}
              >
                {home ? "Book a free home trial" : "Book a free online trial"} <span aria-hidden="true">&rarr;</span>
              </EnquiryButton>
              <EnquiryButton
                style="freestyle"
                mode={mode}
                intent="admission"
                className="mt-2 self-center px-4 py-3 font-bold uppercase underline underline-offset-4 hover:text-cyan"
              >
                Enrol now
              </EnquiryButton>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-center text-chalk/75">
        Pay monthly by UPI, card or netbanking. Taking two styles? Ask Geeta about combo pricing.
      </p>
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
      <PolicyLinks />
    </footer>
  );
}
