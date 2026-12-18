import { pageShareImage } from "@/lib/share-image";
import { shareSize } from "@/lib/seo";

export const alt = "Dancers mid-move. Hip-hop, contemporary, Bollywood and Zumba classes at Gitanjali Dance Academy, Chennai and online.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return pageShareImage({
    look: "freestyle",
    photo: "freestyle.jpg",
    eyebrow: "Hip-hop, contemporary, Bollywood, Zumba",
    title: "Freestyle dance",
    line: "Beginners welcome. Kids learn at home, everyone else live on video call.",
  });
}
