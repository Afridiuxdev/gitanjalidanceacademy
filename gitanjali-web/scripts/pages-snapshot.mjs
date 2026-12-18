// Saves the public pages of a running preview build (PAGES_PREVIEW=1) as a static site for GitHub Pages.
//   node scripts/pages-snapshot.mjs <server-url-with-base-path> <out-dir>
// e.g. node scripts/pages-snapshot.mjs http://localhost:3200/gitanjalidanceacademy out
// Pages become <route>/index.html; built scripts and styles (.next/static) and public/ are copied next to them.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const [server, out] = process.argv.slice(2);
if (!server || !out) throw new Error("usage: pages-snapshot.mjs <server-url-with-base-path> <out-dir>");

const pages = ["/", "/classical", "/freestyle", "/choreography", "/contact", "/privacy-policy", "/refund-policy", "/terms-and-conditions"];
const files = [
  "/manifest.webmanifest",
  "/icon.png",
  "/apple-icon.png",
  "/opengraph-image.jpg",
  "/classical/opengraph-image.jpg",
  "/freestyle/opengraph-image.jpg",
  "/choreography/opengraph-image.jpg",
];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

async function save(route, file) {
  const res = await fetch(server + route, { redirect: "follow" });
  if (!res.ok) throw new Error(`${route}: HTTP ${res.status}`);
  const target = join(out, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await res.arrayBuffer()));
  console.log(`saved ${route} -> ${file}`);
}

for (const p of pages) await save(p, p === "/" ? "index.html" : `${p.slice(1)}/index.html`);
for (const f of files) await save(f, f.slice(1));

// Pages shows 404.html for unknown paths.
const missing = await fetch(`${server}/__not-a-page__`);
writeFileSync(join(out, "404.html"), Buffer.from(await missing.arrayBuffer()));

cpSync("public", out, { recursive: true });
cpSync(".next/static", join(out, "_next", "static"), { recursive: true });
// Pages would otherwise skip folders starting with "_" (Jekyll).
writeFileSync(join(out, ".nojekyll"), "");
console.log(`static preview written to ${out}`);
