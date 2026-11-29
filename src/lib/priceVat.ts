/** Commercial vans list the price without VAT, so the subtitle is «+ VSK». */
const COMMERCIAL_VAN_BODY_TYPES = new Set(['sendibill', 'van', 'commercial van'])

/**
 * Listed price has no VSK line. Until `price_includes_vat` exists on the row,
 * these listings still omit the subtitle. A stored boolean wins.
 *
 * Includes the Grenadier, five live listings, and the Hilux draft. The Hilux
 * is a pickup, which would otherwise keep «m/VSK». Other pickups stay on the
 * body-type default.
 */
const PRICE_EXCLUDES_VAT_IDS = new Set([
  '0678ccc0-da40-4524-9835-d6998911dd16',
  '1b9200de-ce7e-4e23-9ac8-e3ae1c1312b5',
  'f3f4c0da-fec8-4d8b-9749-8eca50ffd153',
  'bdcdc40a-423f-40c3-848a-ce7e7ac5468a',
  'bb6f7c44-2505-4149-acda-d9812988a623',
  '4811327a-7a7b-4f98-82c3-538a319c14f1',
  'ad089135-52d8-4af6-8f8a-1d9de8e96242',
])

function foldIcelandic(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export type VatPriceFields = {
  id?: string | null
  slug?: string | null
  make?: string | null
  body_type?: string | null
  bodyType?: string | null
  price_includes_vat?: boolean | null
  priceIncludesVat?: boolean | null
  vat_included?: boolean | null
  vatIncluded?: boolean | null
}

/**
 * Do not print a VSK subtitle under the price.
 *
 * Keyed by the listing's stable public id: the first 6 hex characters of the
 * car UUID, which is also the suffix of `/bilar/<slug>`. The only entry is
 * the Dacia Duster Expression Hybrid AWD (`374074`,
 * `/bilar/dacia-duster-expression-hybrid-awd-374074`). VSK does not apply to
 * that car. The full slug is accepted as well so a card that only has the
 * path still matches.
 *
 * This does not read, write, or reinterpret `price_includes_vat`. That flag
 * keeps its current values and meaning for every car, including this one.
 *
 * TODO: move this onto the car record (for example `hide_vat_label`) when a
 * column can be added without a schema migration. The live `cars` table has
 * no such column, and storing it would also need an admin API change.
 */
const HIDE_VAT_LABEL_SHORT_IDS = new Set(['374074'])
const HIDE_VAT_LABEL_SLUGS = new Set(['dacia-duster-expression-hybrid-awd-374074'])

function hidesVatLabel(car: VatPriceFields): boolean {
  const id = (car.id || '').trim().toLowerCase()
  const slug = (car.slug || '').trim().toLowerCase()
  const shortIdMatch = id.length >= 6 && HIDE_VAT_LABEL_SHORT_IDS.has(id.slice(0, 6))
  const slugMatch = slug.length > 0 && (HIDE_VAT_LABEL_SLUGS.has(slug) || /(?:^|-)374074$/.test(slug))
  // When both identifiers are present they must agree, so another car is unchanged.
  if (id && slug) return shortIdMatch && slugMatch
  return shortIdMatch || slugMatch
}

/**
 * Every Volvo listing omits the VAT subtitle. The match is the make only,
 * case-insensitive and trimmed, so current and future Volvos are covered.
 * This does not read or write `price_includes_vat`.
 */
function hideVatLabelForMake(car: VatPriceFields): boolean {
  return (car.make || '').trim().toLowerCase() === 'volvo'
}

function vatIncludedFlag(car: VatPriceFields): boolean | null {
  for (const value of [car.price_includes_vat, car.priceIncludesVat, car.vat_included, car.vatIncluded]) {
    if (typeof value === 'boolean') return value
  }
  return null
}

/** Apply a listing exclusion when the row has no stored VAT flag. */
export function withVatFlag<T extends VatPriceFields & { id?: string | null }>(car: T): T {
  if (!car?.id || !PRICE_EXCLUDES_VAT_IDS.has(car.id)) return car
  if (vatIncludedFlag(car) !== null) return car
  return { ...car, price_includes_vat: false }
}

/**
 * Passenger cars keep «m/VSK». Sendibíll / vans show «+ VSK» (VAT on top of
 * the listed price). An explicit false flag hides the line for every body type.
 * An explicit true flag forces «m/VSK», including on a van.
 * `hidesVatLabel` (the Duster) and `hideVatLabelForMake` (every Volvo) are
 * template overrides. They do not change those flag rules or the stored flag.
 */
export function vatIncludedPriceSubtitle(car: VatPriceFields): string | null {
  if (hidesVatLabel(car) || hideVatLabelForMake(car)) return null
  const flag = vatIncludedFlag(car)
  if (flag === true) return 'm/VSK'
  if (flag === false) return null

  const body = foldIcelandic(car.body_type || car.bodyType || '')
  if (COMMERCIAL_VAN_BODY_TYPES.has(body)) return '+ VSK'
  return 'm/VSK'
}
