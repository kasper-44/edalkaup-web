/**
 * Listing cards draw photos with object-cover inside a 16/10 frame.
 * Supabase storage originals are often much taller or wider than that frame,
 * and next/image still has to ship the pixels CSS crops away. A cover rendition
 * from the same project (hostname already allowed in next.config.js) keeps the
 * center crop the card already shows and lets the optimizer send a smaller file.
 * Galleries stay on the original object URL because they use object-contain.
 */
const STORAGE_HOST = 'fakjyfokweehxsonfbez.supabase.co'
const OBJECT_PREFIX = '/storage/v1/object/public/'
const RENDER_PREFIX = '/storage/v1/render/image/public/'

/** Widest card slot we bother to ask for. Mobile LCP is well under this. */
const TARGET_WIDTH = 1200
const TARGET_HEIGHT = 750

export function fitCardCover(size: { width: number; height: number }): { width: number; height: number } | null {
  if (!(size.width > 0) || !(size.height > 0)) return null
  let width = Math.min(TARGET_WIDTH, Math.floor(size.width))
  let height = Math.floor((width * 10) / 16)
  if (height > size.height) {
    height = Math.min(TARGET_HEIGHT, Math.floor(size.height))
    width = Math.floor((height * 16) / 10)
  }
  if (width < 64 || height < 40) return null
  if (width > size.width || height > size.height) return null
  // The source is already inside the card frame, so a rendition would not drop pixels.
  if (width >= size.width && height >= size.height) return null
  return { width, height }
}

/** Same picture the card shows, or the original URL when a rendition is not safe. */
export function cardImageSrc(src: string, size: { width: number; height: number } | null): string {
  if (!size) return src
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return src
  }
  if (url.protocol !== 'https:' || url.hostname !== STORAGE_HOST) return src
  if (!url.pathname.startsWith(OBJECT_PREFIX)) return src
  const fit = fitCardCover(size)
  if (!fit) return src
  const rendition = new URL(src)
  rendition.pathname = RENDER_PREFIX + url.pathname.slice(OBJECT_PREFIX.length)
  rendition.search = ''
  rendition.searchParams.set('width', String(fit.width))
  rendition.searchParams.set('height', String(fit.height))
  rendition.searchParams.set('resize', 'cover')
  rendition.searchParams.set('quality', '90')
  return rendition.toString()
}
