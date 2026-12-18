import { ImageResponse } from "next/og";
import { googleFont, shareSize } from "@/lib/seo";
import { facts, ogAsset } from "@/lib/share-image";

export const alt = "Gitanjali Dance Academy: Geeta in a Bharatanatyam pose beside freestyle dancers. Classical and freestyle dance classes in Chennai and online.";
export const size = shareSize;
export const contentType = "image/png";

/** Home: the same split as the page, Geeta in classical on the left, the freestyle crew on the right. */
export default async function Image() {
  const left = "Bharatanatyam and Kathak";
  const right = "Hip-hop, Bollywood, Zumba";
  const [classicalPhoto, freestylePhoto, logo, rozha, shoulders, spectral, archivo] = await Promise.all([
    ogAsset("home-classical.jpg"),
    ogAsset("home-freestyle.jpg"),
    ogAsset("logo.png"),
    googleFont("Rozha One", "Classical"),
    googleFont("Big Shoulders", "FREESTYLE", 900),
    googleFont("Spectral", left, 500),
    googleFont("Archivo", right + facts.join(""), 600),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#000" }}>
        <div style={{ display: "flex", flex: 1, position: "relative" }}>
          {/* Classical half */}
          <div style={{ display: "flex", width: 600, height: 560, position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={classicalPhoto} width={600} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", top: 0, left: 0, width: 600, height: 560, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(58,7,16,0.1) 0%, rgba(58,7,16,0.3) 40%, rgba(58,7,16,0.85) 65%, rgba(58,7,16,0.98) 100%)" }} />
            <div style={{ position: "absolute", left: 48, bottom: 36, display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Spectral", fontSize: 28, color: "#f8eadf" }}>{left}</div>
              <div style={{ fontFamily: "Rozha", fontSize: 104, color: "#d4a24c", lineHeight: 1 }}>Classical</div>
            </div>
          </div>
          {/* Freestyle half */}
          <div style={{ display: "flex", width: 600, height: 560, position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={freestylePhoto} width={600} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", top: 0, left: 0, width: 600, height: 560, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 35%, rgba(0,0,0,0.85) 62%, rgba(0,0,0,0.98) 100%)" }} />
            <div style={{ position: "absolute", left: 48, bottom: 36, display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Archivo", fontSize: 26, fontWeight: 600, color: "#2ef2ff" }}>{right}</div>
              <div style={{ fontFamily: "Shoulders", fontSize: 120, fontWeight: 900, color: "#f4f4f0", lineHeight: 0.9 }}>FREESTYLE</div>
            </div>
          </div>
          {/* Seam and logo */}
          <div style={{ position: "absolute", left: 597, top: 0, width: 6, height: 560, display: "flex", background: "#d4a24c" }} />
          <div style={{ position: "absolute", top: 30, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", padding: "14px 30px", background: "rgba(0,0,0,0.82)", border: "2px solid #d4a24c", borderRadius: 18 }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={logo} width={252} height={78} />
            </div>
          </div>
        </div>
        {/* Facts strip */}
        <div style={{ display: "flex", height: 70, alignItems: "center", justifyContent: "center", gap: 28, background: "#ff2bd6", borderTop: "4px solid #d4a24c" }}>
          {facts.map((f, i) => (
            <div key={f} style={{ display: "flex", alignItems: "center", gap: 28 }}>
              {i > 0 && <div style={{ display: "flex", width: 10, height: 10, background: "#000", transform: "rotate(45deg)" }} />}
              <div style={{ fontFamily: "Archivo", fontSize: 26, fontWeight: 600, color: "#000" }}>{f}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(rozha ? [{ name: "Rozha", data: rozha, weight: 400 as const }] : []),
        ...(shoulders ? [{ name: "Shoulders", data: shoulders, weight: 900 as const }] : []),
        ...(spectral ? [{ name: "Spectral", data: spectral, weight: 500 as const }] : []),
        ...(archivo ? [{ name: "Archivo", data: archivo, weight: 600 as const }] : []),
      ],
    },
  );
}
