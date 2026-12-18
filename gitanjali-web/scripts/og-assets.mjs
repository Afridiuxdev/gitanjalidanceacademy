// Crops site photos into JPEGs for the share images (the image renderer cannot read WebP).
// Run: node scripts/og-assets.mjs
import sharp from "sharp";
const crops = [
  ["public/dance/geeta-classical.webp", "public/og/home-classical.jpg", 600, 630],
  ["public/dance/freestyle-hero.webp", "public/og/home-freestyle.jpg", 600, 630],
  ["public/dance/geeta-classical.webp", "public/og/classical.jpg", 560, 630],
  ["public/dance/freestyle-hero.webp", "public/og/freestyle.jpg", 560, 630],
  ["public/choreography/ensemble.webp", "public/og/choreography.jpg", 560, 630],
];
for (const [src, out, width, height] of crops) {
  await sharp(src).resize(width, height, { fit: "cover", position: "top" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  console.log(out);
}
await sharp("public/gitanjali-logo.png").resize({ width: 360 }).png().toFile("public/og/logo.png");
console.log("public/og/logo.png", (await sharp("public/og/logo.png").metadata()).height);
