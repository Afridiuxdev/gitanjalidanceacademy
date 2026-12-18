import type { Metadata } from "next";
import Link from "next/link";
import { GeetaProfile } from "@/components/shared/geeta-profile";
import { fees, rupees, type Batch } from "@/content/site";
import { EnquiryButton } from "@/components/shared/enquiry";
import { FaqList, Gallery, OfferBanner, PhotoSlot, StickyCta, WhatsAppIcon, waHref } from "@/components/shared/ui";
import { forStyle, getSiteData, nameOf, type SiteData } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Hip-hop, contemporary, Bollywood and Zumba classes",
  description:
    "Freestyle dance classes for kids, teens and adults: hip-hop, contemporary, Bollywood and Zumba. Beginners welcome. Book a free trial class.",
  alternates: { canonical: "/freestyle" },
  openGraph: { url: "/freestyle", title: "Hip-hop, contemporary, Bollywood and Zumba classes | Gitanjali Dance Academy" },
};

const nav = [
  ["#styles", "Styles"],
  ["#schedule", "Schedule"],
  ["#crew", "Crew"],
  ["#prices", "Prices"],
  ["#faq", "FAQ"],
] as const;

const progs = (d: SiteData) => d.programs.filter((p) => p.style === "freestyle");
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** "Mon, Wed" → [Mon, Wed]; "Mon to Fri" → [Mon … Fri] */
function expandDays(days: string): string[] {
  const range = days.match(/^(\w{3}) to (\w{3})$/);
  if (range) {
    const a = week.indexOf(range[1] as (typeof week)[number]);
    const b = week.indexOf(range[2] as (typeof week)[number]);
    return week.slice(a, b + 1);
  }
  return days.split(",").map((d) => d.trim());
}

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
        <Schedule d={d} />
        <GeetaProfile style="freestyle" />
        <Crew d={d} />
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
        <Link href="/" className="font-shoulders text-2xl font-black uppercase tracking-tight">
          Gitanjali<span className="text-magenta">/freestyle</span>
        </Link>
        <nav aria-label="Freestyle" className="hidden items-center gap-7 font-semibold lg:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="text-chalk/80 hover:text-cyan">
              {label}
            </a>
          ))}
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
            Dance classes for kids, teens and adults. Total beginners welcome, and your first class is free.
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
              Join the crew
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
            alt="Crew performing a hip-hop routine"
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
  const run = [...words, "Battles", "Showcases", ...words, "Battles", "Showcases"];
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
        Not sure which one? Book a trial and we will put you in the right batch.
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
                  {rupees(p.monthlyFee)} <span className="text-chalk/60">/ month</span>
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

function ClassChip({ b, d }: { b: Batch; d: SiteData }) {
  const i = progs(d).findIndex((p) => p.id === b.programId);
  return (
    <EnquiryButton
      style="freestyle"
      programId={b.programId}
      className={`block w-full border-l-4 bg-concrete p-3 text-left transition-colors hover:bg-chalk hover:text-void ${accent[i % 2]}`}
    >
      <span className="block text-sm font-semibold text-current opacity-70">{b.time}</span>
      <span className="block font-shoulders text-xl font-black uppercase">{nameOf(d, b.programId).split(" ")[0]}</span>
      <span className="block text-sm opacity-80">{b.group}</span>
    </EnquiryButton>
  );
}

function Schedule({ d }: { d: SiteData }) {
  const rows = d.batches.filter((b) => progs(d).some((p) => p.id === b.programId));
  const byDay = week.map((d) => ({ day: d, list: rows.filter((b) => expandDays(b.days).includes(d)) }));
  return (
    <section id="schedule" className="scroll-mt-20 border-y border-chalk/10 bg-[#0a0a0a]">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">The week</h2>
          <p className="text-chalk/70">Tap any class to book a free trial in it.</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-7 lg:gap-3">
          {byDay.map(({ day, list }) => (
            <div key={day} className={list.length ? "" : "hidden lg:block"}>
              <h3 className="border-b-2 border-chalk pb-2 font-shoulders text-2xl font-black uppercase">{day}</h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {list.map((b) => (
                  <ClassChip key={b.programId + b.time} b={b} d={d} />
                ))}
                {!list.length && <p className="text-sm text-chalk/40">Rest day</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Crew({ d }: { d: SiteData }) {
  const list = d.teachers.filter((t) => t.style === "freestyle");
  return (
    <section id="crew" className="mx-auto grid max-w-7xl scroll-mt-20 gap-16 px-6 py-20 md:py-28 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">Your coaches</h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          {list.map((t, i) => (
            <article key={t.name}>
              <PhotoSlot
                style="freestyle"
                src={mediaUrl(t.photo)}
                alt={`Portrait of ${t.name}`}
                teacher
                className={`aspect-square w-full border-4 ${i % 2 ? "rotate-1 border-cyan" : "-rotate-1 border-magenta"}`}
              />
              <h3 className="mt-5 font-shoulders text-3xl font-black uppercase">{t.name}</h3>
              <p className="font-semibold text-cyan">{t.role}</p>
              <p className="mt-2 leading-relaxed text-chalk/75">{t.bio}</p>
            </article>
          ))}
        </div>
      </div>
      <div>
        <h2 className="font-shoulders text-5xl font-black uppercase md:text-7xl">On stage</h2>
        <ul className="mt-10 divide-y divide-chalk/15 border-y border-chalk/15">
          {forStyle(d.events, "freestyle").map((e) => (
            <li key={e.name} className="py-6">
              <p className="text-sm font-semibold text-magenta">{e.when}</p>
              <h3 className="mt-1 font-shoulders text-3xl font-black uppercase">{e.name}</h3>
              <p className="mt-1 text-chalk/75">{e.detail}</p>
            </li>
          ))}
        </ul>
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
          <p className="mt-3 max-w-[40ch] text-chalk/65">Pay monthly by UPI, card or netbanking. Want two styles? Ask about combo pricing.</p>
        </div>
        <div>
          <dl className="border-t-2 border-chalk">
            {progs(d).map((p) => (
              <div key={p.id} className="flex items-baseline justify-between gap-4 border-b border-chalk/15 py-4">
                <dt className="font-shoulders text-3xl font-black uppercase">{p.name}</dt>
                <dd className="shrink-0 text-lg">
                  {rupees(p.monthlyFee)} <span className="text-chalk/60">/ month</span>
                </dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-b border-chalk/15 py-4">
              <dt className="text-lg">Admission, one time</dt>
              <dd className="text-lg">{rupees(d.academy.admissionFee)}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <EnquiryButton
              style="freestyle"
              intent="admission"
              className="flex-1 bg-magenta px-6 py-4 text-lg font-bold uppercase text-void hover:bg-cyan"
            >
              Join the crew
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
          <p>{d.academy.address}</p>
          <p>{d.academy.hours}</p>
          <p>
            <a href={d.academy.phoneHref} className="underline-offset-4 hover:underline">
              {d.academy.phoneDisplay}
            </a>
          </p>
          <p>
            <a href={d.academy.mapUrl} target="_blank" rel="noopener" className="underline underline-offset-4">
              Get directions
            </a>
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
