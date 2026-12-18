// Saves the share images as JPEGs next to each page. Needs `next dev` running.
// Run: node scripts/og-render.mjs [http://localhost:3000]
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3000";
const pages = {
  home: ["src/app", "Gitanjali Dance Academy: Geeta in a Bharatanatyam pose beside an illustrated freestyle dancer. Classical and freestyle dance classes in Chennai and online."],
  classical: ["src/app/classical", "Geeta in a Bharatanatyam pose. Bharatanatyam and Kathak classes at Gitanjali Dance Academy, Chennai and online."],
  freestyle: ["src/app/freestyle", "An illustrated hip-hop dancer mid-jump. Hip-hop, contemporary, Bollywood and Zumba classes at Gitanjali Dance Academy, Chennai and online."],
  choreography: ["src/app/choreography", "An illustrated group dance on stage. Wedding, sangeet, event, school and college choreography by Geeta in Chennai."],
};
for (const [name, [dir, alt]] of Object.entries(pages)) {
  const res = await fetch(`${base}/share-images/${name}`);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  const jpg = await sharp(Buffer.from(await res.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  await writeFile(`${dir}/opengraph-image.jpg`, jpg);
  await writeFile(`${dir}/opengraph-image.alt.txt`, alt);
  console.log(`${dir}/opengraph-image.jpg ${Math.round(jpg.length / 1024)} KB`);
}
