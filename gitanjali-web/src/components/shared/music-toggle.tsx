"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { AmbientMusic, Mood } from "@/lib/ambient-music";

const KEY = "gda-music";

/** The theme under the mouse, or in the middle of the screen on touch. */
function moodAt(point: { x: number; y: number } | null): Mood {
  const x = point?.x ?? innerWidth / 2;
  const y = point?.y ?? innerHeight / 2;
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-theme]");
  return el?.dataset.theme === "freestyle" ? "freestyle" : "classical";
}

/**
 * Background music with a mute button, under the WhatsApp button. Not on the home page.
 * Browsers only allow sound after a tap or key press, so it starts on the visitor's first one,
 * unless they muted it before. Tanpura on classical, a lo-fi groove on freestyle.
 */
export function MusicToggle() {
  const pathname = usePathname();
  // No music on the home page or in admin.
  const hidden = pathname === "/" || pathname.startsWith("/admin");
  const [on, setOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [mood, setMood] = useState<Mood>("classical");
  const [lifted, setLifted] = useState(false);
  const engine = useRef<AmbientMusic | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const wanted = useRef(true);

  async function start() {
    if (!engine.current) {
      const { AmbientMusic } = await import("@/lib/ambient-music");
      engine.current = new AmbientMusic(moodAt(pointer.current));
    }
    await engine.current.play();
    setPlaying(true);
  }

  function stop() {
    engine.current?.pause();
    setPlaying(false);
  }

  // Remembered choice.
  useEffect(() => {
    const off = localStorage.getItem(KEY) === "off";
    wanted.current = !off;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a browser-only value after hydration
    setOn(!off);
  }, []);

  // First tap or key press anywhere starts the music, unless it was muted.
  useEffect(() => {
    if (hidden) return;
    const first = (e: Event) => {
      if (button.current?.contains(e.target as Node)) return;
      remove();
      if (wanted.current && !engine.current?.playing) void start();
    };
    const remove = () => {
      document.removeEventListener("pointerdown", first, true);
      document.removeEventListener("keydown", first, true);
    };
    document.addEventListener("pointerdown", first, true);
    document.addEventListener("keydown", first, true);
    return remove;
  }, [hidden]);

  // Follow the theme on screen.
  useEffect(() => {
    if (hidden) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const m = moodAt(pointer.current);
        setMood(m);
        setLifted(Boolean(document.querySelector("[data-sticky-cta]")));
        engine.current?.setMood(m);
      });
    };
    const move = (e: PointerEvent) => {
      pointer.current = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null;
      update();
    };
    update();
    const late = setTimeout(update, 400); // after the new page has painted
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(late);
      removeEventListener("pointermove", move);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [hidden, pathname]);

  // Quiet while the tab is in the background or on admin pages.
  useEffect(() => {
    if (hidden) {
      engine.current?.pause();
      return;
    }
    const vis = () => {
      if (document.hidden) engine.current?.pause();
      else if (wanted.current && engine.current) void engine.current.play();
    };
    if (wanted.current && engine.current && !engine.current.playing) void engine.current.play();
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [hidden]);

  useEffect(() => () => engine.current?.close(), []);

  if (hidden) return null;

  const toggle = () => {
    const next = !(on && playing);
    wanted.current = next;
    setOn(next);
    localStorage.setItem(KEY, next ? "on" : "off");
    if (next) void start();
    else stop();
  };

  const classical = mood === "classical";
  const sounding = on && playing;
  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      aria-pressed={sounding}
      aria-label={sounding ? "Mute background music" : "Play background music"}
      title={sounding ? "Mute music" : "Play music"}
      className={`music-toggle fixed right-[1.625rem] ${lifted ? "bottom-[5.5rem] md:bottom-5" : "bottom-5"} z-40 grid size-11 place-items-center rounded-full border shadow-lg backdrop-blur transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 ${
        classical
          ? "border-gold/60 bg-maroon-deep/90 text-gold focus-visible:outline-gold"
          : "border-magenta/60 bg-void/90 text-cyan focus-visible:outline-cyan"
      }`}
    >
      {sounding ? (
        <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="music-bar w-[3px] rounded-full bg-current" style={{ animationDelay: `${i * -0.27}s` }} />
          ))}
        </span>
      ) : (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" />
          {on ? <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10" /> : <path d="m16 9 5 6m0-6-5 6" />}
        </svg>
      )}
    </button>
  );
}
