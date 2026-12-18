import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { googleFont, shareSize } from "@/lib/seo";

/** A photo from public/og as a data URL (made by scripts/og-assets.mjs). */
export async function ogAsset(name: string) {
  "use cache";
  cacheLife("max");
  const data = await readFile(join(process.cwd(), "public/og", name));
  return `data:image/${name.endsWith(".png") ? "png" : "jpeg"};base64,${data.toString("base64")}`;
}

export const facts = ["Home classes for kids in Chennai", "Online for all ages", "First class free"];

type Look = "classical" | "freestyle";

const looks = {
  classical: {
    bg: "#4a0b16",
    accent: "#d4a24c",
    title: "#e9c98a",
    text: "#f8eadf",
    fade: "rgba(74,11,22,1)",
    fadeClear: "rgba(74,11,22,0)",
  },
  freestyle: {
    bg: "#000000",
    accent: "#ff2bd6",
    title: "#2ef2ff",
    text: "#f4f4f0",
    fade: "rgba(0,0,0,1)",
    fadeClear: "rgba(0,0,0,0)",
  },
} as const;

/** Page share image: copy on the left, a photo on the right, three facts along the bottom. */
export async function pageShareImage(opts: { look: Look; photo: string; eyebrow: string; title: string; line: string; chips?: string[] }) {
  const { look, eyebrow, title, line } = opts;
  const chips = opts.chips ?? facts;
  const c = looks[look];
  const classical = look === "classical";
  const allText = eyebrow + title + line + chips.join("");
  const [photo, logo, display, body] = await Promise.all([
    ogAsset(opts.photo),
    ogAsset("logo.png"),
    classical ? googleFont("Rozha One", title) : googleFont("Big Shoulders", title.toUpperCase(), 900),
    classical ? googleFont("Spectral", allText, 500) : googleFont("Archivo", allText, 500),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: c.bg, position: "relative", borderTop: `10px solid ${c.accent}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={photo} width={560} height={620} style={{ position: "absolute", right: 0, top: 0 }} />
        <div style={{ position: "absolute", right: 300, top: 0, width: 260, height: 620, display: "flex", backgroundImage: `linear-gradient(90deg, ${c.fade} 0%, ${c.fadeClear} 100%)` }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, height: "100%", padding: "44px 0 44px 60px", position: "relative" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={logo} width={216} height={67} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Body", fontSize: 28, color: c.accent }}>{eyebrow}</div>
            <div
              style={{
                fontFamily: "Display",
                fontSize: classical ? 72 : 104,
                fontWeight: classical ? 400 : 900,
                color: c.title,
                lineHeight: classical ? 1.05 : 0.88,
                marginTop: 10,
                textTransform: classical ? "none" : "uppercase",
              }}
            >
              {title}
            </div>
            <div style={{ fontFamily: "Body", fontSize: 28, color: c.text, marginTop: 18, lineHeight: 1.35, maxWidth: 600 }}>{line}</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, maxWidth: 660 }}>
            {chips.map((chip) => (
              <div key={chip} style={{ display: "flex", fontFamily: "Body", fontSize: 18, color: c.text, border: `2px solid ${c.accent}`, borderRadius: 999, padding: "7px 16px", background: classical ? "rgba(74,11,22,0.85)" : "rgba(0,0,0,0.85)" }}>
                {chip}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        ...(display ? [{ name: "Display", data: display, weight: (classical ? 400 : 900) as 400 | 900 }] : []),
        ...(body ? [{ name: "Body", data: body, weight: 500 as const }] : []),
      ],
    },
  );
}
