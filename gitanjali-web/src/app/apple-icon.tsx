import { ImageResponse } from "next/og";
import { googleFont } from "@/lib/seo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Gold "G" on temple maroon, as in the home page emblem. */
export default async function Icon() {
  const rozha = await googleFont("Rozha One", "G");
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#3a0710", color: "#d4a24c", fontFamily: "Rozha", fontSize: 129, lineHeight: 1, paddingTop: 18 }}>
        G
      </div>
    ),
    { ...size, fonts: rozha ? [{ name: "Rozha", data: rozha, weight: 400 }] : [] },
  );
}
