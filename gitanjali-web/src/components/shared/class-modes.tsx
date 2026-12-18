import { classModes, serviceArea, type ClassMode, type Style } from "@/content/site";
import type { SiteData } from "@/lib/site-data";
import { EnquiryButton } from "./enquiry";

/**
 * There is no studio. This section says where classes happen: Geeta visits homes for children,
 * and everyone else learns live on video call.
 */
export function ClassModes({ d, style }: { d: SiteData; style: Style }) {
  const area = serviceArea(d.academy);
  const modes: ClassMode[] = ["home", "online"];

  if (style === "classical") {
    return (
      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:py-28">
        <h2 className="max-w-[22ch] font-rozha text-4xl leading-tight text-maroon md:text-5xl">
          No studio to travel to. Geeta comes to you.
        </h2>
        <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-ink/80">
          Every class is taught by Geeta herself, either in your home or live on a video call. Home visits are {area}.
        </p>
        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-14">
          {modes.map((m) => {
            const c = classModes[m];
            return (
              <article key={m} className="border-t-2 border-gold pt-6">
                <h3 className="font-rozha text-3xl text-maroon">{c.title}</h3>
                <p className="mt-1 italic text-ink/70">{m === "home" ? `${c.who}, ${area}` : c.who}</p>
                <ul className="mt-5 space-y-2.5">
                  {c.points.map((p) => (
                    <li key={p} className="flex gap-3 leading-relaxed">
                      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold" />
                      {p}
                    </li>
                  ))}
                </ul>
                <EnquiryButton
                  style="classical"
                  mode={m}
                  className="mt-6 border-b-2 border-maroon pb-0.5 font-semibold text-maroon hover:border-gold"
                >
                  {m === "home" ? "Book a home trial for your child" : "Book an online trial"}
                </EnquiryButton>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section id="how" className="scroll-mt-20 border-y-2 border-chalk/10 bg-concrete">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <h2 className="max-w-[16ch] font-shoulders text-[clamp(2.75rem,7vw,5.5rem)] font-black uppercase leading-[0.9]">
          Your living room is the studio
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg text-chalk/80">
          Geeta teaches every class herself. Kids learn at home with her in the room. Everyone else dances with her live on
          video call. Home visits are {area}.
        </p>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {modes.map((m) => {
            const c = classModes[m];
            const accent = m === "home" ? "border-magenta" : "border-cyan";
            return (
              <article key={m} className={`border-2 ${accent} bg-void p-6 sm:p-8`}>
                <p className={`font-semibold ${m === "home" ? "text-magenta" : "text-cyan"}`}>{c.who}</p>
                <h3 className="mt-1 font-shoulders text-4xl font-black uppercase">{c.title}</h3>
                <ul className="mt-5 space-y-2.5 text-chalk/85">
                  {c.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span aria-hidden="true" className={`mt-2.5 h-0.5 w-3 shrink-0 ${m === "home" ? "bg-magenta" : "bg-cyan"}`} />
                      {p}
                    </li>
                  ))}
                </ul>
                <EnquiryButton
                  style="freestyle"
                  mode={m}
                  className={`mt-7 px-5 py-3 font-bold uppercase tracking-wide text-void ${m === "home" ? "bg-magenta hover:bg-cyan" : "bg-cyan hover:bg-magenta"}`}
                >
                  {m === "home" ? "Home trial for my kid" : "Online trial"}
                </EnquiryButton>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
