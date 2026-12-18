import { ImageResponse } from "next/og";
import { googleFont, shareSize } from "@/lib/seo";

export const alt = "Hip-hop, contemporary, Bollywood and Zumba classes at Gitanjali Dance Academy";
export const size = shareSize;
export const contentType = "image/png";

export default async function Image() {
  const lines = ["HIP-HOP", "CONTEMPORARY", "BOLLYWOOD"];
  const line = "Beginners welcome. Your first class is free.";
  const [shoulders, archivo] = await Promise.all([
    googleFont("Big Shoulders", `${lines.join("")}GITANJALI FREESTYLE`, 900),
    googleFont("Archivo", line, 500),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#000", padding: "52px 64px", borderLeft: "18px solid #ff2bd6" }}>
        <div style={{ fontFamily: "Shoulders", fontWeight: 900, fontSize: 40, color: "#2ef2ff", letterSpacing: 2 }}>GITANJALI FREESTYLE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {lines.map((l, i) => (
            <div key={l} style={{ fontFamily: "Shoulders", fontWeight: 900, fontSize: 132, lineHeight: 0.9, color: i === 1 ? "#ff2bd6" : "#f4f4f0" }}>
              {l}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: "Archivo", fontSize: 34, color: "#f4f4f0" }}>{line}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(shoulders ? [{ name: "Shoulders", data: shoulders, weight: 900 as const }] : []),
        ...(archivo ? [{ name: "Archivo", data: archivo, weight: 500 as const }] : []),
      ],
    },
  );
}
