"use client";

import { useEffect, useRef, useState } from "react";
import { reviewCards, type Style, type Testimonial } from "@/content/site";

function advance(track: HTMLDivElement, direction: number) {
  const step = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
  const end = track.scrollWidth - track.clientWidth;
  const next = (Math.round(track.scrollLeft / step) + direction) * step;
  track.scrollTo({
    left: next > end + 1 ? 0 : next < 0 ? end : next,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function Testimonials({ reviews, style }: { reviews: Testimonial[]; style: Style }) {
  const classical = style === "classical";
  const track = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const row = track.current;
    if (!row || !playing || hovered) return;
    const timer = window.setInterval(() => {
      const rect = row.getBoundingClientRect();
      if (!document.hidden && rect.top < window.innerHeight && rect.bottom > 0) advance(row, 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing, hovered]);

  function move(direction: number) {
    setPlaying(false);
    if (track.current) advance(track.current, direction);
  }

  const control = "grid size-11 cursor-pointer place-items-center rounded-full border border-current/50 hover:bg-white/10";
  return (
    <section aria-label="Testimonials" aria-roledescription="carousel"
      className={classical ? "bg-maroon text-silk" : "halftone text-chalk"}>
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className={classical ? "font-rozha text-4xl md:text-5xl" : "font-shoulders text-5xl font-black uppercase md:text-7xl"}>
            Testimonials
          </h2>
          <div className={`flex gap-2 ${classical ? "text-gold-soft" : "text-cyan"}`}>
            <button type="button" className={control} aria-label="Previous testimonial" onClick={() => move(-1)}>
              <span aria-hidden="true" className="text-2xl">←</span>
            </button>
            <button type="button" className={control} aria-label={playing ? "Pause testimonials" : "Play testimonials"}
              onClick={() => setPlaying(!playing)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <path d={playing ? "M4 2h3v14H4zM11 2h3v14h-3z" : "M4 2v14l12-7z"} />
              </svg>
            </button>
            <button type="button" className={control} aria-label="Next testimonial" onClick={() => move(1)}>
              <span aria-hidden="true" className="text-2xl">→</span>
            </button>
          </div>
        </div>
        <div ref={track} tabIndex={0} role="group" aria-label="Student and parent reviews"
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocus={() => setPlaying(false)} onPointerDown={() => setPlaying(false)}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto [scrollbar-width:none]">
          {reviewCards(reviews, style).map((card, index) => (
            <figure key={index} className={`flex min-w-0 shrink-0 basis-full snap-start flex-col border p-6 [overflow-wrap:anywhere] md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)] lg:p-8 ${
              classical ? "rounded-2xl border-gold/45 bg-maroon-deep/55" : "border-chalk/25 bg-void"
            }`}>
              <span aria-hidden="true" className={`h-11 font-rozha text-7xl leading-none ${classical ? "text-gold" : "text-magenta"}`}>“</span>
              <blockquote className={classical ? "text-xl leading-relaxed italic" : "text-lg leading-relaxed font-medium"}>
                {card.quote}
              </blockquote>
              <figcaption className="mt-auto pt-7">
                <div className={`border-t border-current/25 pt-4 font-semibold ${classical ? "text-gold-soft" : "text-cyan"}`}>{card.name}</div>
                <div className="mt-1 text-sm opacity-80">{card.detail}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
