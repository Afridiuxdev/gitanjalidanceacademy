import { pageShareImage } from "@/lib/share-image";
import { shareSize } from "@/lib/seo";

export const alt = "A group dance on stage. Wedding, sangeet, event, school and college choreography by Geeta in Chennai.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return pageShareImage({
    look: "classical",
    photo: "choreography.jpg",
    eyebrow: "Weddings, sangeet, schools, colleges",
    title: "Choreography for your big day",
    line: "Song cuts, formations and rehearsals, ready for the stage.",
    chips: ["Rehearsals at your venue in Chennai", "Video call for family elsewhere"],
  });
}
