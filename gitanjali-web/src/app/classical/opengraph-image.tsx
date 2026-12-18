import { pageShareImage } from "@/lib/share-image";
import { shareSize } from "@/lib/seo";

export const alt = "Geeta in a Bharatanatyam pose. Bharatanatyam and Kathak classes at Gitanjali Dance Academy, Chennai and online.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return pageShareImage({
    look: "classical",
    photo: "classical.jpg",
    eyebrow: "Bharatanatyam and Kathak",
    title: "Classical dance with Geeta",
    line: "From the first adavu to the arangetram stage.",
  });
}
