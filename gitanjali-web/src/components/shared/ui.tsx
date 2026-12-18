import Image from "next/image";
import { whatsappLink, type Faq, type Style } from "@/content/site";
import type { GalleryItem } from "@/lib/site-data";
import { mediaUrl } from "@/lib/api";
import { EnquiryButton } from "./enquiry";

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.7 17.9L0 24l6.3-1.6A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.5-8.4z" />
    </svg>
  );
}

const waMessage: Record<Style, string> = {
  classical: "Hi, I'd like to know about Bharatanatyam / Kathak classes at Gitanjali.",
  freestyle: "Hi, I'd like to know about freestyle classes at Gitanjali.",
};

export function waHref(style: Style, number?: string) {
  return whatsappLink(waMessage[style], number);
}

/** Bottom action bar on phones. Desktop uses the header and in-page buttons instead. */
export function StickyCta({ style, whatsapp }: { style: Style; whatsapp: string }) {
  const classical = style === "classical";
  return (
    <div
      data-sticky-cta
      className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_auto] gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden ${
        classical ? "border-t border-gold/40 bg-maroon-deep/95" : "border-t border-magenta/40 bg-void/95"
      } backdrop-blur`}
    >
      <EnquiryButton
        style={style}
        className={`py-3 text-base font-semibold ${classical ? "bg-gold text-maroon-deep" : "bg-magenta text-void"}`}
      >
        Book free trial
      </EnquiryButton>
      <a
        href={waHref(style, whatsapp)}
        target="_blank"
        rel="noopener"
        className={`flex items-center gap-2 px-4 font-semibold ${classical ? "border border-gold/60 text-gold-soft" : "border border-cyan/60 text-cyan"}`}
      >
        <WhatsAppIcon />
        <span className="sr-only sm:not-sr-only">WhatsApp</span>
      </a>
    </div>
  );
}

const programPhotos = new Set(["bharatanatyam", "kathak", "hiphop", "contemporary", "bollywood", "zumba"]);

export function PhotoSlot({
  style,
  src,
  alt,
  programId,
  teacher = false,
  className = "",
  imageClassName = "object-center",
  priority,
}: {
  style: Style;
  src?: string;
  alt: string;
  programId?: string;
  teacher?: boolean;
  className?: string;
  /** Which part of the photo stays in view when it is cropped, e.g. "object-top". */
  imageClassName?: string;
  priority?: boolean;
}) {
  const accessory = style === "classical" ? "bells" : "sneakers";
  const program = programId && programPhotos.has(programId) ? `${programId}-illustration` : undefined;
  const fallback = teacher ? accessory : program ?? style;
  const photo = src || `/dance/${fallback}.webp`;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={photo}
        alt={!src && (teacher || (programId && !program)) ? "" : alt}
        fill
        preload={priority}
        // Next's optimizer refuses to fetch from a local API in development.
        unoptimized={/^https?:\/\/(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(photo)}
        sizes={teacher && style === "classical" ? "144px" : "(min-width: 768px) 50vw, 100vw"}
        className={`object-cover ${imageClassName}`}
      />
    </div>
  );
}

export function FaqList({ style, faqs }: { style: Style; faqs: Faq[] }) {
  const classical = style === "classical";
  const items = faqs.filter((f) => f.style === style || f.style === "both");
  const questions = items.map((f) => (
    <details key={f.q} className={`group ${classical ? "" : "bg-concrete"}`}>
      <summary
        className={`flex items-center justify-between gap-6 py-5 text-lg ${
          classical ? "font-medium" : "px-5 font-semibold"
        }`}
      >
        {f.q}
        <span
          aria-hidden="true"
          className={`shrink-0 text-2xl transition-transform group-open:rotate-45 ${classical ? "text-maroon" : "text-magenta"}`}
        >
          +
        </span>
      </summary>
      <p className={`max-w-[65ch] pb-5 leading-relaxed ${classical ? "text-ink/80" : "px-5 text-chalk/75"}`}>{f.a}</p>
    </details>
  ));
  const middle = Math.ceil(questions.length / 2);
  return (
    <div className={`grid items-start md:grid-cols-2 ${classical ? "gap-x-14" : "gap-x-6 gap-y-2"}`}>
      <div className={classical ? "divide-y divide-ink/15 border-y border-ink/15" : "space-y-2"}>
        {questions.slice(0, middle)}
      </div>
      {middle < questions.length && (
        <div className={classical ? "divide-y divide-ink/15 border-b border-ink/15 md:border-t" : "space-y-2"}>
          {questions.slice(middle)}
        </div>
      )}
    </div>
  );
}

/** Admin-controlled offer strip at the top of a landing page. */
export function OfferBanner({ style, text }: { style: Style; text: string }) {
  const classical = style === "classical";
  return (
    <p
      className={`px-6 py-2.5 text-center text-sm font-semibold ${
        classical ? "bg-gold text-maroon-deep" : "bg-cyan text-void"
      }`}
    >
      {text}
    </p>
  );
}

export function Gallery({ style, items }: { style: Style; items: GalleryItem[] }) {
  const list = items.filter((g) => g.style === style || g.style === "both");
  if (!list.length) return null;
  const classical = style === "classical";
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
      <h2
        className={
          classical ? "font-rozha text-4xl text-maroon md:text-5xl" : "font-shoulders text-5xl font-black uppercase md:text-7xl"
        }
      >
        {classical ? "From our stage" : "Gallery"}
      </h2>
      <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {list.map((g, i) => (
          <li key={g.image + i} className={i % 5 === 0 ? "col-span-2 row-span-2" : ""}>
            <figure className="h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl(g.image)}
                alt={g.caption ?? ""}
                loading="lazy"
                className={`aspect-square h-full w-full object-cover ${classical ? "" : "border-2 border-chalk/20"}`}
              />
              {g.caption && (
                <figcaption className={`mt-2 text-sm ${classical ? "italic text-ink/70" : "text-chalk/70"}`}>{g.caption}</figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
