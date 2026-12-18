import Image from "next/image";
import { academy } from "@/content/site";

export function AcademyLogo() {
  return (
    <Image
      src="/gitanjali-logo.png"
      alt={academy.name}
      width={2000}
      height={620}
      className="h-auto w-32 sm:w-40"
    />
  );
}
