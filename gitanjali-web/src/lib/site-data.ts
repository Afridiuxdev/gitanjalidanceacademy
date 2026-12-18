import { cacheLife } from "next/cache";
import * as fallback from "@/content/site";
import type { Batch, Faq, Program, Style, Testimonial } from "@/content/site";

export type TeacherItem = { name: string; role: string; bio: string; photo?: string; style: Style };
export type EventItem = { name: string; when: string; detail: string; style: Style | "both" };
export type GalleryItem = { image: string; caption?: string; style: Style | "both" };
export type Stat = { value: string; label: string };

export type SiteData = {
  academy: typeof fallback.academy & { admissionFee: number };
  programs: Program[];
  batches: Batch[];
  teachers: TeacherItem[];
  testimonials: Testimonial[];
  faqs: Faq[];
  events: EventItem[];
  gallery: GalleryItem[];
  stats: { classical: Stat[]; freestyle: Stat[] };
  offer: { active: boolean; text: string };
  heroImages: { classical?: string; freestyle?: string };
  /** Razorpay keys are set on the API, so "Enrol now" can take the fee online. */
  paymentsEnabled: boolean;
};

const staticData: SiteData = {
  academy: { ...fallback.academy, admissionFee: fallback.fees.admission },
  programs: fallback.programs,
  batches: fallback.batches,
  teachers: fallback.teachers,
  testimonials: fallback.testimonials,
  faqs: fallback.faqs,
  events: fallback.freestyleEvents.map((e) => ({ ...e, style: "freestyle" as const })),
  gallery: [],
  stats: fallback.stats,
  offer: { active: false, text: "" },
  heroImages: {},
  paymentsEnabled: false,
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type ApiItem = { id: number; style: Style | "both"; data: any };

function fromApi(j: any): SiteData {
  const s = j.settings ?? {};
  const c: Record<string, ApiItem[]> = j.content ?? {};
  const str = (v: unknown, d: string) => (typeof v === "string" && v.trim() ? v : d);
  const phoneDisplay = str(s.phoneDisplay, fallback.academy.phoneDisplay);
  const only = (st: Style | "both"): Style => (st === "both" ? "classical" : st);
  return {
    academy: {
      ...fallback.academy,
      phoneDisplay,
      phoneHref: `tel:+${phoneDisplay.replace(/\D/g, "")}`,
      whatsappNumber: str(s.whatsappNumber, fallback.academy.whatsappNumber),
      email: str(s.email, fallback.academy.email),
      address: str(s.address, fallback.academy.address),
      mapUrl: str(s.mapUrl, fallback.academy.mapUrl),
      hours: str(s.hours, fallback.academy.hours),
      instagram: str(s.instagram, fallback.academy.instagram),
      youtube: str(s.youtube, fallback.academy.youtube),
      admissionFee: typeof s.admissionFee === "number" ? s.admissionFee : fallback.fees.admission,
    },
    programs: (j.programs ?? []).map((p: any) => ({ ...p, levels: p.levels ?? [] })),
    batches: j.batches ?? [],
    teachers: (c.teacher ?? []).map((i) => ({ ...i.data, style: only(i.style) })),
    testimonials: (c.testimonial ?? []).map((i) => ({ ...i.data, style: only(i.style) })),
    faqs: (c.faq ?? []).map((i) => ({ ...i.data, style: i.style })),
    events: (c.event ?? []).map((i) => ({ ...i.data, style: i.style })),
    gallery: (c.gallery ?? []).map((i) => ({ ...i.data, style: i.style })),
    stats: {
      classical: Array.isArray(s.classicalStats) ? s.classicalStats : fallback.stats.classical,
      freestyle: Array.isArray(s.freestyleStats) ? s.freestyleStats : fallback.stats.freestyle,
    },
    offer: { active: Boolean(s.offerActive) && Boolean(s.offerText), text: str(s.offerText, "") },
    heroImages: { classical: s.classicalHeroImage || undefined, freestyle: s.freestyleHeroImage || undefined },
    paymentsEnabled: Boolean(j.payments?.enabled),
  };
}

/**
 * Website content from the admin CMS (via the API), cached for about a minute.
 * If the API is not configured or not reachable, the built-in placeholder content is used,
 * so the public site never breaks because the API is down.
 */
export async function getSiteData(): Promise<SiteData> {
  "use cache";
  cacheLife("minutes");
  const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!base) return staticData;
  try {
    const res = await fetch(`${base}/api/public/site`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return fromApi(await res.json());
  } catch (e) {
    console.warn("[site-data] Using built-in content:", (e as Error).message);
    return staticData;
  }
}

export function nameOf(d: SiteData, programId: string) {
  return d.programs.find((p) => p.id === programId)?.name ?? programId;
}

export function forStyle<T extends { style: Style | "both" }>(items: T[], style: Style) {
  return items.filter((i) => i.style === style || i.style === "both");
}
