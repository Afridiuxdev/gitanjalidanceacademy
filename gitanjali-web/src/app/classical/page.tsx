import type { Metadata } from "next";
import { WhatsAppWidget } from "@/components/shared/whatsapp-widget";
import Link from "next/link";
import { PolicyLinks } from "@/components/shared/policy-links";
import { Testimonials } from "@/components/shared/testimonials";
import { AcademyLogo } from "@/components/shared/academy-logo";
import { StyleSwitch } from "@/components/shared/style-switch";
import { GeetaProfile } from "@/components/shared/geeta-profile";
import { ClassModes } from "@/components/shared/class-modes";
import { classicalPath, rupees, serviceArea } from "@/content/site";
import { EnquiryButton } from "@/components/shared/enquiry";
import { FaqList, Gallery, OfferBanner, PhotoSlot, StickyCta, WhatsAppIcon, waHref } from "@/components/shared/ui";
import { getSiteData, type SiteData } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { JsonLd, businessJsonLd, faqJsonLd, shareMeta } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Bharatanatyam and Kathak classes",
  description:
    "Bharatanatyam and Kathak with Geeta: home classes for children across Chennai, and live video-call classes for every age. Exam and arangetram preparation. Book a free trial class.",
  alternates: { canonical: "/classical" },
  ...shareMeta("/classical", "Bharatanatyam and Kathak classes with Geeta | Gitanjali Dance Academy", "Home classes for kids in Chennai and live online classes for all ages, from the first adavu to arangetram. First class free."),
};

const nav = [
  ["#classes", "Classes"],
  ["#how", "Home or online"],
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
        <ClassModes d={d} style="classical" />
        <Path />
        <GeetaProfile style="classical" />
        <Testimonials style="classical" reviews={d.testimonials} />
        <Fees d={d} />
        <Gallery style="classical" items={d.gallery} />
        <section id="faq" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
          <h2 className="font-rozha text-4xl text-maroon md:text-5xl">Questions parents ask</h2>
          <div className="mt-10">
            <FaqList style="classical" faqs={d.faqs} />
          </div>
        </section>
        <Closing d={d} />
      </main>
      <Footer d={d} />
      <StickyCta style="classical" whatsapp={d.academy.whatsappNumber} />
      <WhatsAppWidget number={d.academy.whatsappNumber} desktopOnly />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-maroon-deep text-silk">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link href="/" className="shrink-0">
          <AcademyLogo />
        </Link>
        <nav aria-label="Classical" className="hidden items-center gap-7 lg:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="text-silk/85 hover:text-gold">
              {label}
            </a>
          ))}
          <Link href="/choreography" className="text-silk/85 hover:text-gold">
            Choreography
          </Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <StyleSwitch current="classical" />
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
              <Link href="/choreography" className="px-5 py-3 text-lg hover:bg-maroon">
                Wedding and event choreography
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
            One teacher, Geeta, and a clear path from your first steps to the arangetram stage. She comes to your home to
            teach children in {d.academy.city}, and teaches every age live on video call.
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
            src={mediaUrl(d.heroImages.classical) ?? "/dance/geeta-classical.webp"}
            alt={d.heroImages.classical ? "Classical dance performance" : "AI portrait of Geeta in a red and gold Bharatanatyam costume"}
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
      <h2 className="text-center font-rozha text-4xl leading-tight text-maroon md:text-5xl">
        Choose your classical dance class
      </h2>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {progs(d).map((p) => (
          <article key={p.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gold/60 bg-[#fffbf6] shadow-sm">
            <PhotoSlot
              style="classical"
              src={mediaUrl(p.imageUrl)}
              alt={`${p.name} dancer`}
              programId={p.id}
              className="aspect-video w-full border-b-2 border-gold"
            />
            <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <h3 className="font-rozha text-3xl text-maroon lg:text-4xl">{p.name}</h3>
                <span className="rounded-full bg-silk px-3 py-1 text-sm font-semibold text-maroon">{p.ages}</span>
              </div>
              <p className="mt-4 flex-1 leading-relaxed text-ink/85 lg:text-lg">{p.summary}</p>
              <ul aria-label="Class levels" className="my-6 grid gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {p.levels.map((l) => (
                  <li key={l} className="flex items-center gap-3 font-medium">
                    <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-gold" />
                    {l}
                  </li>
                ))}
              </ul>
              <dl className="flex divide-x divide-gold/50 border-t border-gold/50 pt-5">
                <div className="flex-1">
                  <dt className="text-sm text-ink/75">Live online</dt>
                  <dd><strong className="text-xl text-maroon">{rupees(p.monthlyFee)}</strong> / month</dd>
                </div>
                {p.homeFee != null && (
                  <div className="flex-1 pl-4 sm:pl-6">
                    <dt className="text-sm text-ink/75">At home</dt>
                    <dd><strong className="text-xl text-maroon">{rupees(p.homeFee)}</strong> / month</dd>
                  </div>
                )}
              </dl>
              <EnquiryButton
                style="classical"
                programId={p.id}
                className="mt-5 rounded-lg bg-maroon px-3 py-3.5 text-lg font-semibold text-silk transition-colors hover:bg-maroon-deep"
              >
                Book a free {p.name} trial <span aria-hidden="true">&rarr;</span>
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
        <h2 className="font-rozha text-4xl text-gold md:text-5xl">Your path at GDA</h2>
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

function Fees({ d }: { d: SiteData }) {
  const programs = progs(d);
  const plans = (["online", "home"] as const).map((mode) => {
    const rates = programs.flatMap((program) => {
      const fee = mode === "home" ? program.homeFee : program.monthlyFee;
      return fee == null ? [] : [{ ...program, fee }];
    });
    return { mode, rates };
  }).filter(({ rates }) => rates.length);

  if (!plans.length) return null;

  return (
    <section id="fees" aria-labelledby="fees-heading" className="scroll-mt-24 px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-maroon">Class fees</p>
          <h2 id="fees-heading" className="mt-3 font-rozha text-4xl text-maroon md:text-6xl">Your first class is free</h2>
          <p className="mt-3 text-lg text-ink/80">
            Pay only if you join. The one-time admission fee is {rupees(d.academy.admissionFee)}.
          </p>
        </div>
        <div className={plans.length === 1 ? "mx-auto mt-10 max-w-lg" : "mt-10 grid gap-6 md:grid-cols-2"}>
          {plans.map(({ mode, rates }) => {
            const home = mode === "home";
            const sameFee = rates.every((rate) => rate.fee === rates[0].fee);
            const programId = rates.length === 1 ? rates[0].id : undefined;
            return (
              <article key={mode} className="flex flex-col rounded-2xl border border-gold/60 bg-[#fffbf6] p-6 shadow-sm sm:p-8">
                <div className="flex items-start justify-between gap-3 border-b border-gold/40 pb-5">
                  <div>
                    <h3 className="font-rozha text-3xl text-maroon">{home ? "At home" : "Live online"}</h3>
                    <p className="mt-1 text-ink/75">{home ? `For children ${serviceArea(d.academy)}` : "For all ages, anywhere"}</p>
                  </div>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" strokeLinejoin="round" className="size-12 shrink-0 rounded-full bg-silk p-3 text-maroon">
                    {home ? <path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9" /> : (
                      <>
                        <rect x="2" y="6" width="14" height="12" rx="2" />
                        <path d="m16 10 6-3v10l-6-3" />
                      </>
                    )}
                  </svg>
                </div>
                <div className="flex-1 space-y-3 py-6">
                  {(sameFee ? rates.slice(0, 1) : rates).map((rate) => (
                    <div key={rate.id}>
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <strong className="text-4xl font-semibold tracking-tight text-maroon">{rupees(rate.fee)}</strong>
                        <span className="text-ink/70">per month</span>
                      </p>
                      <p className="mt-1 text-lg">{sameFee ? rates.map((p) => p.name).join(" or ") : rate.name}</p>
                    </div>
                  ))}
                  <p className="text-ink/75">{home ? "Geeta visits your home at a fixed time each week." : "Join Geeta live on Google Meet or WhatsApp video."}</p>
                </div>
                <EnquiryButton style="classical" mode={mode} programId={programId}
                  className="rounded-lg bg-maroon px-4 py-3.5 text-lg font-semibold text-silk transition-colors hover:bg-maroon-deep">
                  {home ? "Book a free home trial" : "Book a free online trial"} <span aria-hidden="true">&rarr;</span>
                </EnquiryButton>
                <EnquiryButton style="classical" mode={mode} programId={programId} intent="admission"
                  className="mt-2 self-center px-4 py-2 font-semibold text-maroon underline decoration-gold underline-offset-4 hover:decoration-maroon">
                  Enrol now
                </EnquiryButton>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-center text-ink/75">
          Sibling discounts are available on request. Pay monthly by UPI, card or netbanking.
        </p>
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
          <h2 className="font-rozha text-4xl leading-tight text-gold md:text-6xl">Take one class with Geeta. Then decide.</h2>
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
          <p>Home classes for children {serviceArea(d.academy)}</p>
          <p>Video-call classes anywhere</p>
          <p>{d.academy.hours}</p>
          <p>
            <a href={d.academy.phoneHref} className="hover:text-gold">
              {d.academy.phoneDisplay}
            </a>
          </p>
          <p>
            <Link href="/choreography" className="text-gold underline underline-offset-4">
              Choreography for weddings and events
            </Link>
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
          <Link href="/choreography" className="hover:text-gold">
            Choreography
          </Link>
          <a href={d.academy.instagram} target="_blank" rel="noopener" className="hover:text-gold">
            Instagram
          </a>
          <a href={d.academy.youtube} target="_blank" rel="noopener" className="hover:text-gold">
            YouTube
          </a>
        </p>
      </div>
      <PolicyLinks />
    </footer>
  );
}
