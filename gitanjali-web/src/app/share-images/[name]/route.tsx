import { homeShareImage, pageShareImage } from "@/lib/share-image";

/**
 * Share image designs, rendered in development only. `node scripts/og-render.mjs` saves them as
 * opengraph-image.jpg next to each page: small JPEGs that WhatsApp and GitHub Pages handle well.
 */
const designs: Record<string, () => Promise<Response>> = {
  home: homeShareImage,
  classical: () =>
    pageShareImage({
      look: "classical",
      photo: "classical.jpg",
      eyebrow: "Bharatanatyam and Kathak",
      title: "Classical dance with Geeta",
      line: "From the first adavu to the arangetram stage.",
    }),
  freestyle: () =>
    pageShareImage({
      look: "freestyle",
      photo: "freestyle.jpg",
      eyebrow: "Hip-hop, contemporary, Bollywood, Zumba",
      title: "Freestyle dance",
      line: "Beginners welcome. Kids learn at home, everyone else live on video call.",
    }),
  choreography: () =>
    pageShareImage({
      look: "classical",
      photo: "choreography.jpg",
      eyebrow: "Weddings, sangeet, schools, colleges",
      title: "Choreography for your big day",
      line: "Song cuts, formations and rehearsals, ready for the stage.",
      chips: ["Rehearsals at your venue in Chennai", "Video call for family elsewhere"],
    }),
};

export async function GET(_req: Request, { params }: RouteContext<"/share-images/[name]">) {
  const design = designs[(await params).name];
  if (process.env.NODE_ENV === "production" || !design) return new Response("Not found", { status: 404 });
  return design();
}
