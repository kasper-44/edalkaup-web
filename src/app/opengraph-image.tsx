import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { showroomPreview } from '@/lib/pageSeo'

export const alt = showroomPreview.alt
export const size = { width: 1200, height: 630 }
export const contentType = 'image/jpeg'

// Keep previously shared /opengraph-image links working. The page metadata
// points straight at the JPEG. Individual car pages use the ad's own photo.
export default async function Image() {
  const bytes = await readFile(join(process.cwd(), 'public', 'images', 'edalkaup.jpg'))
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': contentType } })
}
