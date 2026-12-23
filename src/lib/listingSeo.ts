import { listingCopy } from '@/lib/listingCopy'
import { illustration } from '@/lib/illustration'
import { vatIncludedPriceSubtitle, withVatFlag, type VatPriceFields } from '@/lib/priceVat'
import { isInTransit } from '@/lib/transit'
import { displayExteriorColour } from '@/lib/exteriorColour'
import { formatIskNumber, formatPrice } from '@/lib/formatIsk'
import {
  DEALER_COUNTRY,
  DEALER_GEO,
  DEALER_LEGAL_NAME,
  DEALER_LOCALITY,
  DEALER_LOGO_PATH,
  DEALER_NAME,
  DEALER_PHONE_DISPLAY,
  DEALER_PHONE_SCHEMA,
  DEALER_POSTAL_CODE,
  DEALER_SAME_AS,
  DEALER_STREET,
  SITE_ORIGIN,
} from '@/lib/site'

const NORTH_AMERICA = new Set([
  'us',
  'usa',
  'united states',
  'united states of america',
  'bandaríkin',
  'bandarikin',
  'ca',
  'can',
  'canada',
  'kanada',
])

/** Icelandic colour words that have no accented letter (so "Svartur" still lowercases). */
const PLAIN_COLOUR_WORDS = new Set([
  'svartur',
  'hvítur',
  'hvitur',
  'grár',
  'grar',
  'rauður',
  'raudur',
  'blár',
  'blar',
  'grænn',
  'graenn',
  'brúnn',
  'brunn',
  'gulur',
  'silfur',
  'gylltur',
  'beige',
  'appelsínugulur',
])

export type ListingCar = VatPriceFields & {
  year: number
  make: string
  model: string
  trim?: string | null
  /** Stored display name. Shown as-is; a leading year is kept and not repeated. */
  title?: string | null
  vin?: string | null
  mileage_km?: number | null
  exterior_colour?: string | null
  colour?: string | null
  location_country?: string | null
  price_isk?: number | null
  fuel_type?: string | null
  transmission?: string | null
  engine?: string | null
  doors?: number | null
  /** Transport status is separate from whether a preorder can be placed. */
  in_transit?: boolean | null
  images?: string[] | null
  description_is?: string | null
}

function collapseSpace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/** Schema fields are omitted when the row has no real value. */
export function presentText(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = collapseSpace(value)
  if (!text || text === 'Ótilgreint' || text === 'Ótilgreind' || text === 'Ótilgreindur') return null
  return text
}

function presentCount(value: unknown): number | null {
  if (value == null || value === '') return null
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(n) || n <= 0) return null
  return n
}

/**
 * Some stored titles append the VIN in brackets. Public copy must not show it.
 * The title field itself is left unchanged in the database.
 */
export function withoutEmbeddedVin(title: string, vin?: string | null): string {
  let out = title
  const token = typeof vin === 'string' ? vin.trim() : ''
  if (token.length >= 8) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    out = out.replace(new RegExp(`\\s*\\[\\s*${escaped}\\s*\\]\\s*`, 'gi'), ' ')
    out = out.replace(new RegExp(escaped, 'gi'), ' ')
  }
  out = out.replace(/\s*\[[A-HJ-NPR-Z0-9]{17}\]\s*/gi, ' ')
  return collapseSpace(out)
}

/**
 * Visible listing name. Prefers the stored `title` exactly, including a
 * leading model year when that title already starts with one. Does not
 * prepend `year` (so a title that already begins with YYYY is not doubled).
 * Falls back to make, model, and trim when title is empty.
 */
export function vehicleTitle(
  car: Pick<ListingCar, 'make' | 'model' | 'trim'> & { title?: string | null; vin?: string | null },
): string {
  const stored = typeof car.title === 'string' ? collapseSpace(car.title) : ''
  if (stored) {
    const cleaned = withoutEmbeddedVin(stored, car.vin)
    if (cleaned) return cleaned
  }
  return collapseSpace(`${car.make} ${car.model} ${car.trim || ''}`)
}

export function mileageKm(value: unknown): number | null {
  if (value == null || value === '') return null
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 0) return null
  return n
}

/** Public copy already calls 0 / missing mileage "nýr" in the meta description. */
export function isListedAsNew(mileage: unknown): boolean {
  const km = mileageKm(mileage)
  return km === 0
}

export function mileagePhrase(mileage: unknown): string {
  const km = mileageKm(mileage)
  if (km == null) return 'akstur ótilgreindur'
  if (km === 0) return '0 km'
  return `${formatIskNumber(km)} km`
}

/**
 * North-American origin claim only when the row's location says US or CA.
 * `IS`, blank, UK, and EU values do not get the claim.
 */
export function isNorthAmericanOrigin(locationCountry: unknown): boolean {
  if (typeof locationCountry !== 'string') return false
  const key = locationCountry.trim().toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ')
  return NORTH_AMERICA.has(key)
}

function isIcelandicColourPhrase(value: string): boolean {
  if (!/^[A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]+(?:[ -][A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]+)*$/.test(value)) {
    return false
  }
  if (/[ÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð]/.test(value)) return true
  return value.split(/[\s-]+/).every((word) => PLAIN_COLOUR_WORDS.has(word.toLocaleLowerCase('is')))
}

/**
 * Colour we can actually name. Drops "Ótilgreint" and the English half of
 * bilingual values such as "Dökkgrár / charcoal metallic".
 */
export function knownExteriorColour(car: Pick<ListingCar, 'exterior_colour' | 'colour'>): string | null {
  let raw = displayExteriorColour(car).trim()
  if (!raw || raw === 'Ótilgreint') return null
  if (raw.includes('/')) {
    const left = raw.split('/')[0]?.trim()
    if (left) raw = left
  }
  return raw
}

/** Mid-sentence Icelandic colour ("Hvítur" to "hvítur"). Paint names stay as stored. */
export function listingColourPhrase(car: Pick<ListingCar, 'exterior_colour' | 'colour'>): string | null {
  const raw = knownExteriorColour(car)
  if (!raw) return null
  return isIcelandicColourPhrase(raw) ? raw.toLocaleLowerCase('is') : raw
}

/**
 * Unique document title. Colour and kilometres separate otherwise identical
 * model lines; the country phrase targets model + place queries in Iceland.
 * Uniqueness wins over the ~60 character guideline.
 */
function listingTitleWithYear(car: ListingCar): string {
  const title = vehicleTitle(car)
  const year = Number.isInteger(car.year) && car.year >= 1886 && car.year <= 2100 ? String(car.year) : ''
  return year && !title.split(/\D+/).includes(year) ? `${title} ${year}` : title
}

export function listingDocumentTitle(car: ListingCar): string {
  const parts = [listingTitleWithYear(car), listingColourPhrase(car), mileagePhrase(car.mileage_km)].filter(Boolean)
  if (illustration(car.images?.[0])) return parts.join(', ') + ' | ' + DEALER_NAME
  return `${parts.join(', ')} | Til sölu á Íslandi`
}

/**
 * Mirror the public price and its exact VAT subtitle. Standalone numbers in
 * rich results and link cards can lose the "+ VSK" qualification. In that
 * case keep the qualified text and omit the machine price. Never estimate it.
 */
export function listingPreviewPrice(car: ListingCar) {
  const amount = car.price_isk
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return { text: formatPrice(null), standalone: null }
  }
  const label = vatIncludedPriceSubtitle(withVatFlag(car))
  return {
    text: [formatPrice(amount), label].filter(Boolean).join(' '),
    standalone: label === '+ VSK' ? null : amount,
  }
}

/** Location is a sourcing fact. It cannot prove that an import has arrived. */
function listingSupply(car: ListingCar): string | null {
  if (isInTransit(car)) return 'Á leiðinni til Íslands'
  const country = car.location_country?.trim().toUpperCase()
  if (country === 'IS') return 'Á Íslandi'
  if (country === 'US') return 'Í boði frá Bandaríkjunum'
  if (country === 'CA') return 'Í boði frá Kanada'
  return isNorthAmericanOrigin(country) ? 'Í boði frá Norður-Ameríku' : null
}

export function listingSocialPreview(car: ListingCar) {
  const facts = [
    listingPreviewPrice(car).text, mileagePhrase(car.mileage_km),
    listingColourPhrase(car), listingSupply(car),
  ].filter(Boolean)
  return {
    title: listingTitleWithYear(car),
    description: [...facts, DEALER_NAME, DEALER_PHONE_DISPLAY].join(' · '),
  }
}

export function listingMetaDescription(car: ListingCar): string {
  const detail = [
    listingPreviewPrice(car).text, mileagePhrase(car.mileage_km), listingColourPhrase(car),
  ].filter(Boolean).join(' · ')
  const supply = listingSupply(car)
  return `${listingTitleWithYear(car)} til sölu hjá Eðalkaup — ${detail}. ${supply ? supply + '. ' : ''}Hringdu í ${DEALER_PHONE_DISPLAY}.`
}

export function listingCanonical(slug: string): string {
  return `${SITE_ORIGIN}/bilar/${slug}`
}

export function listingSeller() {
  const logo = `${SITE_ORIGIN}${DEALER_LOGO_PATH}`
  return {
    '@type': 'AutoDealer' as const,
    name: DEALER_NAME,
    legalName: DEALER_LEGAL_NAME,
    telephone: DEALER_PHONE_SCHEMA,
    url: SITE_ORIGIN,
    image: logo,
    logo,
    address: {
      '@type': 'PostalAddress' as const,
      streetAddress: DEALER_STREET,
      addressLocality: DEALER_LOCALITY,
      postalCode: DEALER_POSTAL_CODE,
      addressCountry: DEALER_COUNTRY,
    },
    geo: {
      '@type': 'GeoCoordinates' as const,
      latitude: DEALER_GEO.latitude,
      longitude: DEALER_GEO.longitude,
    },
    openingHours: 'Mo-Fr 09:00-17:00',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification' as const,
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '17:00',
    },
    areaServed: 'Iceland',
  }
}

export function siteDealerJsonLd() {
  return {
    '@context': 'https://schema.org',
    ...listingSeller(),
    sameAs: [...DEALER_SAME_AS],
  }
}

const USED_CONDITION = 'https://schema.org/UsedCondition'
const NEW_CONDITION = 'https://schema.org/NewCondition'

/**
 * The Cadillac Vistiq listing says "óskráður nýr bíll, ekinn 25 km".
 * Mileage alone would mark that car used, and the car record has no
 * Icelandic-registration field, so this UUID is the only override.
 * TODO: move this to a car-record field once registration is stored on the row.
 */
const NEW_CONDITION_CAR_IDS = new Set(['d4697aa7-e980-483f-962d-690ffc0d1f2c'])

/** UsedCondition when mileage_km > 0. Omitted when mileage is null or 0, except the override set. */
export function vehicleItemCondition(car: Pick<ListingCar, 'id' | 'mileage_km'>): string | undefined {
  const id = typeof car.id === 'string' ? car.id.trim().toLowerCase() : ''
  if (NEW_CONDITION_CAR_IDS.has(id)) return NEW_CONDITION
  const km = mileageKm(car.mileage_km)
  if (km != null && km > 0) return USED_CONDITION
  return undefined
}

export function carJsonLd(car: ListingCar, slug: string) {
  const url = listingCanonical(slug)
  const { standalone: price } = listingPreviewPrice(car)
  const colour = knownExteriorColour(car)
  const km = mileageKm(car.mileage_km)
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': price === null ? 'Car' : ['Product', 'Car'],
    '@id': `${url}#vehicle`,
    sku: presentText(car.id) || slug,
    name: vehicleTitle(car),
    url,
    brand: { '@type': 'Brand', name: car.make },
    model: car.model,
    vehicleModelDate: car.year,
  }
  const configuration = presentText(car.trim)
  if (configuration) jsonLd.vehicleConfiguration = configuration

  const condition = vehicleItemCondition(car)
  if (condition) jsonLd.itemCondition = condition
  if (colour) jsonLd.color = colour
  // VIN stays off the visible spec list. Emit it in structured data only when the row has one.
  if (km != null && km > 0) {
    jsonLd.mileageFromOdometer = { '@type': 'QuantitativeValue', value: km, unitCode: 'KMT' }
  }
  const description = listingCopy(car.description_is)
  if (description) jsonLd.description = withoutEmbeddedVin(description, car.vin).slice(0, 1000)
  const fuel = presentText(car.fuel_type)
  const engine = presentText(car.engine)
  const body = presentText(car.body_type)
  const transmission = presentText(car.transmission)
  const doors = presentCount(car.doors)
  if (fuel) jsonLd.fuelType = fuel
  if (body) jsonLd.bodyType = body
  if (transmission) jsonLd.vehicleTransmission = transmission
  if (doors != null) jsonLd.numberOfDoors = doors
  if (engine || fuel) {
    const vehicleEngine: Record<string, unknown> = { '@type': 'EngineSpecification' }
    if (engine) vehicleEngine.name = engine
    if (fuel) vehicleEngine.fuelType = fuel
    jsonLd.vehicleEngine = vehicleEngine
  }
  if (car.images && car.images.length > 0) jsonLd.image = car.images

  if (price !== null) {
    jsonLd.offers = {
      '@type': 'Offer',
      url,
      price,
      priceCurrency: 'ISK',
      seller: listingSeller(),
    }
  }

  return jsonLd
}

export function breadcrumbJsonLd(car: ListingCar, slug: string) {
  const url = listingCanonical(slug)
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Forsíða', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Bílar til sölu', item: `${SITE_ORIGIN}/bilar` },
      { '@type': 'ListItem', position: 3, name: vehicleTitle(car), item: url },
    ],
  }
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
