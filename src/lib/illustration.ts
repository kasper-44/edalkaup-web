import sources from './illustrations.json'
import { SITE_ORIGIN } from './site'

function localPath(src: string) {
  return src.startsWith(SITE_ORIGIN + '/') ? src.slice(SITE_ORIGIN.length) : src
}

// The admin stores absolute image URLs. Only documented samples get credits,
// and only our own publication paths can be resolved as local images.
export function illustration(src?: string | null) {
  if (typeof src !== 'string' || !src) return null
  const path = localPath(src)
  if (!Object.hasOwn(sources, path)) return null
  return { path, ...sources[path as keyof typeof sources] }
}

export function listingImage(src: string) {
  const path = localPath(src)
  if (/^\/images\/bilar\/myndir\/[0-9a-f]{20}\.(jpg|webp|png)$/.test(path)) return path
  return illustration(src)?.path ?? src
}

// The cover can be reordered. Each group has one credited social preview.
export function illustrationPreview(src?: string | null) {
  const sample = illustration(src)
  if (!sample) return null
  const cover = Object.values(sources).find(photo => photo.group === sample.group) ?? sample
  return { url: SITE_ORIGIN + '/images/bilar/' + sample.group + '-myndasafn.jpg', width: 1200, height: 630,
    alt: 'Sýnismynd · ' + cover.title }
}
