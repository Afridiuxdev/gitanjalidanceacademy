import { ImageResponse } from "next/og";
import { googleFont, shareSize } from "@/lib/seo";

export const alt = "Gitanjali Dance Academy: classical and freestyle dance classes";
export const size = shareSize;
export const contentType = "image/png";

/** Home: the same split as the page, temple maroon on the left, black with neon on the right. */
export default async function Image() {
  const left = "Bharatanatyam and Kathak";
  const right = "Hip-hop, contemporary, Bollywood";
  const [rozha, shoulders, spectral, archivo] = await Promise.all([
    googleFont("Rozha One", "ClassicalGitanjali Dance Academy"),
    googleFont("Big Shoulders", "FREESTYLE", 900),
    googleFont("Spectral", left, 500),
    googleFont("Archivo", right, 500),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: "50%", padding: 64, background: "#5c0f1b", borderTop: "14px solid #d4a24c" }}>
          <div style={{ fontFamily: "Rozha", fontSize: 108, color: "#d4a24c", lineHeight: 1 }}>Classical</div>
          <div style={{ fontFamily: "Spectral", fontSize: 32, color: "#f8eadf", marginTop: 16 }}>{left}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: "50%", padding: 64, background: "#000", borderTop: "14px solid #ff2bd6" }}>
          <div style={{ fontFamily: "Shoulders", fontSize: 128, fontWeight: 900, color: "#2ef2ff", lineHeight: 0.9 }}>FREESTYLE</div>
          <div style={{ fontFamily: "Archivo", fontSize: 28, color: "#f4f4f0", marginTop: 16 }}>{right}</div>
        </div>
        <div style={{ position: "absolute", top: 56, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", padding: "14px 34px", background: "#3a0710", border: "3px solid #d4a24c", borderRadius: 999, fontFamily: "Rozha", fontSize: 40, color: "#e9c98a" }}>
            Gitanjali Dance Academy
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(rozha ? [{ name: "Rozha", data: rozha, weight: 400 as const }] : []),
        ...(shoulders ? [{ name: "Shoulders", data: shoulders, weight: 900 as const }] : []),
        ...(spectral ? [{ name: "Spectral", data: spectral, weight: 500 as const }] : []),
        ...(archivo ? [{ name: "Archivo", data: archivo, weight: 500 as const }] : []),
      ],
    },
  );
}
