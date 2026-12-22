import { comparePriceReducedFirst } from '@/lib/priceReduction'
import { withVatFlag } from '@/lib/priceVat'
import { withPublicYoutube } from '@/lib/youtube'
import { reviewedImages } from '@/lib/photoPrivacy'
import { vehicleTitle, withoutEmbeddedVin } from '@/lib/listingSeo'
import { listingCopy } from '@/lib/listingCopy'

export function publicImages(row: { images?: unknown; images_original?: unknown }): string[] {
  const images = Array.isArray(row.images) && row.images.length ? row.images : row.images_original
  const urls = Array.isArray(images) ? images.filter((image): image is string => typeof image === 'string' && /^https?:\/\//.test(image)) : []
  return reviewedImages(urls)
}

// CarDetail is a client component. New database columns must stay private
// unless the website explicitly opts them in. Photos and copy need their own
// sanitisation before serialisation, even when they are not displayed.
const publicScalars = [
  'id', 'make', 'model', 'trim', 'year', 'body_type', 'colour', 'exterior_colour',
  'interior_colour', 'doors', 'seats', 'engine', 'drivetrain', 'transmission',
  'fuel_type', 'horsepower_hp', 'battery_kwh', 'range_km', 'towing_kg', 'mileage_km',
  'status', 'in_transit', 'expected_arrival', 'location_country', 'created_at',
  'price_isk', 'previous_price_isk', 'price_reduced', 'price_includes_vat',
  'vat_included', 'vat_label', 'youtube_url',
] as const

function publicRow(row: any) {
  const copy: Record<string, any> = {}
  for (const field of publicScalars) {
    const value = row[field]
    if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) copy[field] = value
  }
  copy.images = publicImages(row)
  if (typeof row.title === 'string' && row.title.trim()) copy.title = vehicleTitle(row)
  if (typeof row.description_is === 'string') {
    const description = listingCopy(row.description_is)
    copy.description_is = description?.split('\n').map(line => withoutEmbeddedVin(line, row.vin)).join('\n') ?? ''
  }
  return withPublicYoutube(withVatFlag(copy))
}

export function preparePublicRows(data: any[]): any[] {
  return data
    .map(publicRow)
    .filter((row: any) => row.images.length > 0)
    .sort(comparePriceReducedFirst)
}
