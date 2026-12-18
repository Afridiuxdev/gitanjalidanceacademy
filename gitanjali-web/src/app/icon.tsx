import { ImageResponse } from "next/og";
import { googleFont } from "@/lib/seo";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Gold "G" on temple maroon, as in the home page emblem. */
export default async function Icon() {
  const rozha = await googleFont("Rozha One", "G");
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#3a0710", color: "#d4a24c", fontFamily: "Rozha", fontSize: 46, lineHeight: 1, paddingTop: 6 }}>
        G
      </div>
    ),
    { ...size, fonts: rozha ? [{ name: "Rozha", data: rozha, weight: 400 }] : [] },
  );
}
