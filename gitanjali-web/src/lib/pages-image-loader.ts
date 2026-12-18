/**
 * Image loader for the GitHub Pages preview (PAGES_PREVIEW=1). Pages has no image optimizer, so files are
 * served as they are, and the site lives under /<repo>, which Next does not add to plain image paths.
 */
export default function pagesImageLoader({ src }: { src: string; width: number; quality?: number }) {
  return src.startsWith("/") ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}` : src;
}
