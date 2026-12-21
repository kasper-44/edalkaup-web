import { createHash } from 'node:crypto'
import { SITE_ORIGIN } from './site'
import reviewed from './reviewedPhotos.json'

// Server side only. Never ship the original seller URLs or file names to
// browsers. An image can be replaced, withheld, or kept as-is. Key individual
// fixes to their source, not to a position which may change in the editor.
const photos: Readonly<Record<string, string | null>> = reviewed.photos
const galleries: Readonly<Record<string, string[]>> = reviewed.galleries

function key(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

// Never serve the previous deployment's cached photo set after a new review.
export const galleryRevision = key(JSON.stringify(reviewed))

export function reviewedImages(originals: string[]) {
  // Use the curated order only while the complete source gallery still
  // matches. Never undo an editor's additions, removals or reordering.
  const gallery = galleries[key(JSON.stringify(originals))]
  if (gallery) return gallery.map(path => SITE_ORIGIN + path)
  const result = new Set<string>()
  for (const url of originals) {
    const path = photos[key(url.split(/[?#]/, 1)[0])]
    if (path === null) continue
    result.add(path ? SITE_ORIGIN + path : url)
  }
  return Array.from(result)
}
