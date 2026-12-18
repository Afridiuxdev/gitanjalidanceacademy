import Image from "next/image";
import type { Style } from "@/content/site";

export function GeetaProfile({ style }: { style: Style }) {
  const classical = style === "classical";
  return (
    <section id="geeta" aria-labelledby="geeta-title" className="scroll-mt-24">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-6 py-16 text-center sm:flex-row sm:gap-14 sm:text-left">
        <Image
          src="/dance/geeta.png"
          alt="Geeta smiling and looking up"
          width={1080}
          height={1080}
          sizes="(min-width: 768px) 320px, 240px"
          className={`size-60 shrink-0 md:size-80 ${classical ? "arch arch-frame" : "-rotate-2 border-4 border-magenta"}`}
        />
        <div>
          <h2
            id="geeta-title"
            className={classical
              ? "font-rozha text-5xl text-maroon md:text-6xl"
              : "font-shoulders text-6xl font-black uppercase md:text-7xl"}
          >
            Meet Geeta
          </h2>
          <p className="mt-4 max-w-[42ch] text-xl leading-relaxed">
            A talented dancer with an independent spirit, Geeta moved from Thrissur,
            Kerala, to Chennai to pursue her dream of a life in dance. There, she
            earned both a BA and an MA in Bharatanatyam from the University of Madras.
          </p>
          <a
            href="https://www.instagram.com/gitanjaliofficial_/"
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-5 inline-block break-all font-semibold underline underline-offset-4 ${classical ? "text-maroon" : "text-cyan"}`}
          >
            @gitanjaliofficial_ on Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
