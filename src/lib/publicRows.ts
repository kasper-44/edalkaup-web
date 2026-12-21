import { comparePriceReducedFirst } from '@/lib/priceReduction'
import { withVatFlag } from '@/lib/priceVat'
import { withPublicYoutube } from '@/lib/youtube'
import { stripAdminOnlyFields } from '@/lib/adminOnlyFields'
import { reviewedImages } from '@/lib/photoPrivacy'
import { vehicleTitle, withoutEmbeddedVin } from '@/lib/listingSeo'
import { listingCopy } from '@/lib/listingCopy'

export function publicImages(row: { images?: unknown; images_original?: unknown }): string[] {
  const images = Array.isArray(row.images) && row.images.length ? row.images : row.images_original
  const urls = Array.isArray(images) ? images.filter((image): image is string => typeof image === 'string' && /^https?:\/\//.test(image)) : []
  return reviewedImages(urls)
}

// The detail page passes this row to a client component. Remove even fields
// which are never rendered as text, before caching or serialising the row.
function publicRow(row: any) {
  const copy = stripAdminOnlyFields(row)
  copy.images = publicImages(row)
  if (typeof row.title === 'string' && row.title.trim()) copy.title = vehicleTitle(row)
  if (typeof row.description_is === 'string') {
    const description = listingCopy(row.description_is)
    copy.description_is = description?.split('\n').map(line => withoutEmbeddedVin(line, row.vin)).join('\n') ?? ''
  }
  for (const field of [
    'vin', 'vehicleIdentificationNumber', 'images_original', 'imagesOriginal',
    'source_site', 'sourceSite', 'price_original', 'priceOriginal', 'price_currency', 'priceCurrency',
  ]) delete copy[field]
  return withPublicYoutube(withVatFlag(copy))
}

export function preparePublicRows(data: any[]): any[] {
  return data
    .map(publicRow)
    .filter((row: any) => row.images.length > 0)
    .sort(comparePriceReducedFirst)
}
