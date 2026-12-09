import { comparePriceReducedFirst } from '@/lib/priceReduction'
import { withVatFlag } from '@/lib/priceVat'
import { withPublicYoutube } from '@/lib/youtube'
import { stripAdminOnlyFields } from '@/lib/adminOnlyFields'

export function publicImages(row: { images?: unknown; images_original?: unknown }): string[] {
  const images = Array.isArray(row.images) && row.images.length ? row.images : row.images_original
  return Array.isArray(images) ? images.filter((image): image is string => typeof image === 'string' && /^https?:\/\//.test(image)) : []
}

/**
 * Raw `cars` rows (select('*') as the anon client) to the rows every public page,
 * client component, JSON-LD builder and the sitemap receive.
 *
 * The admin-only fields (see adminOnlyFields.ts) come back from select('*') as soon
 * as their columns exist, so they are stripped here, before the rows are cached.
 * youtube_url is added by scripts/schema_update_8.sql. select('*') omits a
 * column that is not there yet; withPublicYoutube leaves that row unchanged.
 */
export function preparePublicRows(data: any[]): any[] {
  return data
    .map((row: any) => withPublicYoutube({ ...withVatFlag(stripAdminOnlyFields(row)), images: publicImages(row) }))
    .filter((row: any) => row.images.length > 0)
    .sort(comparePriceReducedFirst)
}
