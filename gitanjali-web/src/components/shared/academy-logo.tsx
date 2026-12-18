import Image from "next/image";
import { academy } from "@/content/site";

export function AcademyLogo({ freestyle = false }: { freestyle?: boolean }) {
  if (freestyle) {
    return (
      <span
        role="img"
        aria-label={academy.name}
        className="block aspect-[100/31] w-28 sm:w-40"
        style={{
          mask: `url(${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/gitanjali-logo.png) center / contain no-repeat`,
          // Split the colours in the gaps between the emblem, name and subtitle.
          background: "linear-gradient(to right, var(--color-magenta) 30%, transparent 30%), linear-gradient(var(--color-chalk) 69%, var(--color-cyan) 69%)",
        }}
      />
    );
  }

  return (
    <Image
      src="/gitanjali-logo.png"
      alt={academy.name}
      width={2000}
      height={620}
      className="h-auto w-28 sm:w-40"
    />
  );
}
