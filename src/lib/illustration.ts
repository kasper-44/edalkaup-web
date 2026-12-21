import sources from './illustrations.json'
import { SITE_ORIGIN } from './site'

// The admin stores absolute image URLs. Use a local Next image only for the
// actual files in our photo credits, never for a matching name on another host.
export function illustration(src?: string | null) {
  if (typeof src !== 'string' || !src) return null
  const path = src.startsWith(SITE_ORIGIN + '/') ? src.slice(SITE_ORIGIN.length) : src
  if (!Object.hasOwn(sources, path)) return null
  return { path, ...sources[path as keyof typeof sources] }
}

export function listingImage(src: string) {
  return illustration(src)?.path ?? src
}

// A gallery can be reordered in /stjorn. All angles of a model share a
// labelled, credited preview, even when a different sample is first.
export function illustrationPreview(src?: string | null) {
  const sample = illustration(src)
  if (!sample) return null
  const cover = sample.path.replace(/-(innretting|aftan|framljos)\.jpg$/, '.jpg')
  return { url: SITE_ORIGIN + cover.replace(/\.jpg$/, '-deila.jpg'), width: 1200, height: 630,
    alt: 'Sýnismynd · ' + illustration(cover)!.title }
}
