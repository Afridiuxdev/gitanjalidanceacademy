import type { Metadata } from "next";
import Link from "next/link";
import { GeetaProfile } from "@/components/shared/geeta-profile";
import { classicalPath, fees, rupees } from "@/content/site";
import { EnquiryButton } from "@/components/shared/enquiry";
import { FaqList, Gallery, OfferBanner, PhotoSlot, StickyCta, WhatsAppIcon, waHref } from "@/components/shared/ui";
import { getSiteData, nameOf, type SiteData } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Bharatanatyam and Kathak classes",
  description:
    "Guru-led Bharatanatyam and Kathak classes for children from age 5 and adults. Exam preparation and arangetram training. Book a free trial class.",
  alternates: { canonical: "/classical" },
  openGraph: { url: "/classical", title: "Bharatanatyam and Kathak classes | Gitanjali Dance Academy" },
};

const nav = [
  ["#classes", "Classes"],
  ["#batches", "Batches"],
  ["#gurus", "Gurus"],
  ["#fees", "Fees"],
  ["#faq", "FAQ"],
] as const;

const progs = (d: SiteData) => d.programs.filter((p) => p.style === "classical");

export default async function ClassicalPage() {
  const d = await getSiteData();
  return (
    <div data-theme="classical" className="pb-20 md:pb-0">
      <JsonLd data={businessJsonLd(d, "classical")} />
      <JsonLd data={faqJsonLd(d, "classical")} />
      {d.offer.active && <OfferBanner style="classical" text={d.offer.text} />}
      <Header />
      <main>
        <Hero d={d} />
        <Programs d={d} />
        <Path />
        <Batches d={d} />
        <GeetaProfile style="classical" />
        <Gurus d={d} />
        <Voices d={d} />
        <Fees d={d} />
        <Gallery style="classical" items={d.gallery} />
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-6 py-20 md:py-28">
          <h2 className="font-rozha text-4xl text-maroon md:text-5xl">Questions parents ask</h2>
          <div className="mt-10">
            <FaqList style="classical" faqs={d.faqs} />
          </div>
        </section>
        <Closing d={d} />
      </main>
      <Footer d={d} />
      <StickyCta style="classical" whatsapp={d.academy.whatsappNumber} />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-maroon-deep text-silk">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-rozha text-2xl text-gold">Gitanjali</span>
          <span className="hidden text-sm italic text-gold-soft sm:inline">Dance Academy</span>
        </Link>
        <nav aria-label="Classical" className="hidden items-center gap-7 lg:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="text-silk/85 hover:text-gold">
              {label}
            </a>
          ))}
          <Link href="/freestyle" className="text-silk/85 hover:text-gold">
            Freestyle
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <EnquiryButton
            style="classical"
            className="hidden bg-gold px-5 py-2.5 font-semibold text-maroon-deep hover:bg-gold-soft md:block"
          >
            Book free trial
          </EnquiryButton>
          <details className="relative lg:hidden">
            <summary className="px-2 py-2 text-gold" aria-label="Menu">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h18" />
              </svg>
            </summary>
            <nav
              aria-label="Classical mobile"
              className="absolute right-0 mt-3 flex w-56 flex-col border border-gold/40 bg-maroon-deep py-2 shadow-xl"
            >
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="px-5 py-3 text-lg hover:bg-maroon">
                  {label}
                </a>
              ))}
              <Link href="/freestyle" className="px-5 py-3 text-lg hover:bg-maroon">
                Freestyle classes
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
    <section className="relative overflow-hidden bg-maroon text-silk">
      <div className="kolam-dots absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-28 md:pt-20">
        <div>
          <p className="text-lg italic text-gold-soft">Bharatanatyam and Kathak</p>
          <h1 className="mt-4 font-rozha text-[clamp(2.75rem,6.2vw,5.25rem)] leading-[1.02] text-gold">
            Learn classical dance the way it has always been taught.
          </h1>
          <p className="mt-6 max-w-[46ch] text-xl leading-relaxed text-silk/90">
            Small batches, one guru, and a clear path from your first steps to the arangetram stage. For children from
            age 5 and adults of any age.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <EnquiryButton
              style="classical"
              className="bg-gold px-7 py-4 text-lg font-semibold text-maroon-deep transition-colors hover:bg-gold-soft"
            >
              Book a free trial class
            </EnquiryButton>
            <EnquiryButton
              style="classical"
              intent="admission"
              className="border border-gold/70 px-7 py-4 text-lg font-semibold text-gold-soft transition-colors hover:bg-gold/10"
            >
              Enrol now
            </EnquiryButton>
          </div>
          <a
            href={waHref("classical", d.academy.whatsappNumber)}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-flex items-center gap-2 text-silk/80 underline decoration-gold/50 underline-offset-4 hover:text-gold"
          >
            <WhatsAppIcon /> Or ask us anything on WhatsApp
          </a>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-gold/30 pt-6">
            {d.stats.classical.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-rozha text-4xl text-gold">{s.value}</dd>
                <dd className="mt-1 text-sm leading-snug text-silk/75">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mx-auto w-full max-w-md p-3">
          <PhotoSlot
            style="classical"
            priority
            src={mediaUrl(d.heroImages.classical)}
            alt="A student in aramandi, mid-performance"
            className="arch arch-frame aspect-[3/4] w-full"
          />
        </div>
      </div>
      <div className="temple-band" aria-hidden="true" />
    </section>
  );
}

function Programs({ d }: { d: SiteData }) {
  return (
    <section id="classes" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
      <h2 className="max-w-[20ch] font-rozha text-4xl leading-tight text-maroon md:text-5xl">
        Two classical forms. One discipline.
      </h2>
      <div className="mt-14 grid gap-16 md:grid-cols-2 md:gap-12 lg:gap-20">
        {progs(d).map((p) => (
          <article key={p.id} className="grid grid-cols-[110px_1fr] gap-6 sm:grid-cols-[150px_1fr]">
            <PhotoSlot
              style="classical"
              src={mediaUrl(p.imageUrl)}
              alt={`${p.name} class in progress`}
              programId={p.id}
              className="arch aspect-[3/4] w-full"
            />
            <div>
              <h3 className="font-rozha text-3xl text-maroon">{p.name}</h3>
              <p className="mt-1 italic text-ink/70">{p.ages}</p>
              <p className="mt-4 leading-relaxed">{p.summary}</p>
              <ul className="mt-5 space-y-1.5">
                {p.levels.map((l) => (
                  <li key={l} className="flex items-center gap-3">
                    <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
                    {l}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-ink/80">From {rupees(p.monthlyFee)} a month</p>
              <EnquiryButton
                style="classical"
                programId={p.id}
                className="mt-5 border-b-2 border-maroon pb-0.5 font-semibold text-maroon hover:border-gold"
              >
                Book a {p.name} trial
              </EnquiryButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Path() {
  return (
    <section className="bg-maroon-deep text-silk">
      <div className="temple-band temple-band--down" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <h2 className="font-rozha text-4xl text-gold md:text-5xl">Your path at Gitanjali</h2>
        <p className="mt-4 max-w-[55ch] text-lg text-silk/80">
          Every student follows the same graded syllabus, so you always know what comes next and how far you have come.
        </p>
        <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          {classicalPath.map((step, i) => (
            <li key={step.title} className="relative md:pt-10">
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 top-[1.35rem] hidden h-px bg-gold/40 md:block"
              />
              <span className="relative flex size-11 items-center justify-center rounded-full border border-gold bg-maroon-deep font-rozha text-xl text-gold md:absolute md:top-0">
                {i + 1}
              </span>
              <h3 className="mt-4 font-rozha text-2xl text-gold-soft">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-silk/75">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Batches({ d }: { d: SiteData }) {
  const rows = d.batches.filter((b) => progs(d).some((p) => p.id === b.programId));
  return (
    <section id="batches" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-rozha text-4xl text-maroon md:text-5xl">Batch timings</h2>
        <p className="italic text-ink/70">Batches are kept to 12 students.</p>
      </div>

      <table className="mt-10 hidden w-full border-collapse text-left md:table">
        <thead>
          <tr className="border-b-2 border-maroon text-sm text-ink/70">
            <th className="py-3 font-medium">Class</th>
            <th className="py-3 font-medium">Days</th>
            <th className="py-3 font-medium">Time</th>
            <th className="py-3 font-medium">For</th>
            <th className="py-3 font-medium">Availability</th>
            <th className="py-3">
              <span className="sr-only">Book</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.programId + b.days + b.time} className="border-b border-ink/15 text-lg">
              <td className="py-4 font-rozha text-maroon">{nameOf(d, b.programId)}</td>
              <td className="py-4">{b.days}</td>
              <td className="py-4">{b.time}</td>
              <td className="py-4">{b.group}</td>
              <td className={`py-4 ${b.seatsLeft <= 3 ? "font-semibold text-temple" : "text-ink/70"}`}>
                {b.seatsLeft} {b.seatsLeft === 1 ? "seat" : "seats"} left
              </td>
              <td className="py-4 text-right">
                <EnquiryButton
                  style="classical"
                  programId={b.programId}
                  className="bg-maroon px-4 py-2 text-base font-semibold text-silk hover:bg-maroon-deep"
                >
                  Try this batch
                </EnquiryButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="mt-8 space-y-3 md:hidden">
        {rows.map((b) => (
          <li key={b.programId + b.days + b.time} className="border-l-4 border-gold bg-white/60 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-rozha text-xl text-maroon">{nameOf(d, b.programId)}</span>
              <span className={`text-sm ${b.seatsLeft <= 3 ? "font-semibold text-temple" : "text-ink/70"}`}>
                {b.seatsLeft} left
              </span>
            </div>
            <p className="mt-1">
              {b.days}, {b.time}
            </p>
            <p className="text-ink/70">{b.group}</p>
            <EnquiryButton style="classical" programId={b.programId} className="mt-3 font-semibold text-maroon underline underline-offset-4">
              Try this batch
            </EnquiryButton>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Gurus({ d }: { d: SiteData }) {
  const list = d.teachers.filter((t) => t.style === "classical");
  return (
    <section id="gurus" className="scroll-mt-24 border-t border-ink/10 bg-white/50">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <h2 className="font-rozha text-4xl text-maroon md:text-5xl">Learn from your gurus</h2>
        <div className="mt-12 grid gap-12 md:grid-cols-2">
          {list.map((t) => (
            <article key={t.name} className="flex gap-6">
              <PhotoSlot style="classical" src={mediaUrl(t.photo)} alt={`Portrait of ${t.name}`} teacher className="arch aspect-[3/4] w-28 shrink-0 sm:w-36" />
              <div>
                <h3 className="font-rozha text-2xl text-maroon">{t.name}</h3>
                <p className="italic text-ink/70">{t.role}</p>
                <p className="mt-3 max-w-[48ch] leading-relaxed">{t.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Voices({ d }: { d: SiteData }) {
  const list = d.testimonials.filter((t) => t.style === "classical");
  return (
    <section className="bg-maroon text-silk">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 py-20 md:grid-cols-2 md:py-24">
        {list.map((t) => (
          <figure key={t.quote}>
            <span aria-hidden="true" className="font-rozha text-7xl leading-none text-gold">
              “
            </span>
            <blockquote className="-mt-4 text-2xl italic leading-relaxed">{t.quote}</blockquote>
            <figcaption className="mt-5 text-gold-soft">
              {t.name}, <span className="text-silk/70">{t.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Fees({ d }: { d: SiteData }) {
  return (
    <section id="fees" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-start">
        <div>
          <h2 className="font-rozha text-4xl text-maroon md:text-5xl">Fees</h2>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">{fees.trialNote}</p>
          <p className="mt-3 max-w-[42ch] text-ink/75">
            Pay monthly by UPI, card or netbanking. Sibling discounts are available, just ask.
          </p>
        </div>
        <div className="border-2 border-gold bg-white/70 p-6 sm:p-8">
          <dl className="divide-y divide-ink/15">
            {progs(d).map((p) => (
              <div key={p.id} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="font-rozha text-2xl text-maroon">{p.name}</dt>
                <dd className="text-lg">
                  {rupees(p.monthlyFee)} <span className="text-ink/60">a month</span>
                </dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-lg">Admission, one time</dt>
              <dd className="text-lg">{rupees(d.academy.admissionFee)}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <EnquiryButton
              style="classical"
              intent="admission"
              className="flex-1 bg-maroon px-6 py-3.5 text-lg font-semibold text-silk hover:bg-maroon-deep"
            >
              Enrol now
            </EnquiryButton>
            <EnquiryButton
              style="classical"
              className="flex-1 border-2 border-maroon px-6 py-3.5 text-lg font-semibold text-maroon hover:bg-maroon/5"
            >
              Try a free class first
            </EnquiryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function Closing({ d }: { d: SiteData }) {
  return (
    <section className="bg-maroon-deep text-silk">
      <div className="temple-band temple-band--down" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-[1.3fr_1fr] md:py-24">
        <div>
          <h2 className="font-rozha text-4xl leading-tight text-gold md:text-6xl">Come for one class. Watch, try, decide.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <EnquiryButton
              style="classical"
              className="bg-gold px-7 py-4 text-lg font-semibold text-maroon-deep hover:bg-gold-soft"
            >
              Book a free trial class
            </EnquiryButton>
            <a
              href={waHref("classical", d.academy.whatsappNumber)}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 border border-gold/70 px-6 py-4 text-lg font-semibold text-gold-soft hover:bg-gold/10"
            >
              <WhatsAppIcon /> WhatsApp us
            </a>
          </div>
        </div>
        <address className="space-y-4 not-italic text-lg text-silk/85">
          <p>{d.academy.address}</p>
          <p>{d.academy.hours}</p>
          <p>
            <a href={d.academy.phoneHref} className="hover:text-gold">
              {d.academy.phoneDisplay}
            </a>
          </p>
          <p>
            <a href={d.academy.mapUrl} target="_blank" rel="noopener" className="text-gold underline underline-offset-4">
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
    <footer className="bg-ink text-sm text-silk/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <p>
          © {d.academy.name}
        </p>
        <p className="flex gap-5">
          <Link href="/freestyle" className="hover:text-gold">
            Freestyle classes
          </Link>
          <a href={d.academy.instagram} target="_blank" rel="noopener" className="hover:text-gold">
            Instagram
          </a>
          <a href={d.academy.youtube} target="_blank" rel="noopener" className="hover:text-gold">
            YouTube
          </a>
        </p>
      </div>
    </footer>
  );
}
