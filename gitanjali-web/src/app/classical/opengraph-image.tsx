import { ImageResponse } from "next/og";
import { googleFont, shareSize } from "@/lib/seo";

export const alt = "Bharatanatyam and Kathak classes at Gitanjali Dance Academy";
export const size = shareSize;
export const contentType = "image/png";

export default async function Image() {
  const title = "Bharatanatyam and Kathak";
  const line = "Guru-led classes for children and adults. Your first class is free.";
  const [rozha, spectral] = await Promise.all([
    googleFont("Rozha One", `${title}Gitanjali Dance Academy`),
    googleFont("Spectral", line, 500),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#3a0710", padding: 28 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", border: "3px solid #d4a24c", padding: "56px 64px", background: "#5c0f1b" }}>
          <div style={{ fontFamily: "Rozha", fontSize: 38, color: "#e9c98a" }}>Gitanjali Dance Academy</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Rozha", fontSize: 104, color: "#d4a24c", lineHeight: 1.02 }}>{title}</div>
            <div style={{ fontFamily: "Spectral", fontSize: 32, color: "#f8eadf", marginTop: 24 }}>{line}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(rozha ? [{ name: "Rozha", data: rozha, weight: 400 as const }] : []),
        ...(spectral ? [{ name: "Spectral", data: spectral, weight: 500 as const }] : []),
      ],
    },
  );
}
