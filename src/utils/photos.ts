/** Small square version of a profile photo, made by scripts/make-thumbs.mjs. */
export function thumb(image?: string): string | undefined {
  return image?.replace(/^\/images\/people\/(.+)\.\w+$/, '/images/people/thumbs/$1.webp');
}
