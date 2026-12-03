import { readVatLabel } from '@/lib/vatLabel'

/** Commercial vans list the price without VAT, so the subtitle is «+ VSK». */
const COMMERCIAL_VAN_BODY_TYPES = new Set(['sendibill', 'van', 'commercial van'])

/**
 * Pickups keep a VAT line. Live `body_type` values are `Pick-up` and `Pallbíll`
 * (both fold to the keys below). Anything else is not a pickup.
 */
const PICKUP_BODY_TYPES = new Set(['pick-up', 'pickup', 'pallbill'])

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
  // Volvo: Kasper asked 2026-11-30 to hide the VSK line on every Volvo (live + drafts).
  '6edf6691-4d60-4dd9-884f-2e6c1c0859b8',
  '43e03876-51f3-4ae7-8e59-b0cef11bca9a',
  '29697a67-a730-4120-8e1b-449541243557',
  '1281d3c0-2386-45f6-868c-46080d9ac8bc',
  '6a381e69-fe7c-4d1c-82c5-d567691f9ac1',
  'f6cdfa88-ccdd-4e80-a536-b5e5eba96dd2',
  '38b2d292-c6b6-4c20-b0a4-a9db1ee75cb5',
  '37995920-95f9-4c92-9eb8-526474adf8e5',
  '3fe233e6-b914-4cdf-868f-2acfa87884c4',
  '5c85cadc-73a8-4c6f-a03e-558854cab75c',
  '5c6dbaee-f9d6-4c48-b9e9-7542c4bd9f70',
  '621a10e0-603f-4087-beef-0d33f7739582',
  '3b182899-468a-44b0-aabf-ed993b63301f',
  // Cadillac Lyriq (4 live) + new Volvo EX90 Twin Motor Performance: Kasper asked 2026-12-02 to hide the VSK line.
  '4d21f991-aab6-42f8-b004-fead38fbda8b',
  '4f99d7ed-4d27-4a91-b757-580370bfbd43',
  'eed073a0-f064-4cd9-b692-04e325edd8b3',
  '03f656a4-359b-4833-9d6d-5d5e51401c75',
  '7d75458d-9080-4f87-b845-a83d89b7e6ef',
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
  body_type?: string | null
  bodyType?: string | null
  price_includes_vat?: boolean | null
  priceIncludesVat?: boolean | null
  vat_included?: boolean | null
  vatIncluded?: boolean | null
  vat_label?: string | null
  vatLabel?: string | null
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

function foldedBody(car: VatPriceFields): string {
  return foldIcelandic(car.body_type || car.bodyType || '')
}

/** Only a pickup or a van prints a VAT line. Other body types show the price alone. */
function mentionsVat(car: VatPriceFields): boolean {
  const body = foldedBody(car)
  return PICKUP_BODY_TYPES.has(body) || COMMERCIAL_VAN_BODY_TYPES.has(body)
}

/**
 * An explicit `vat_label` always wins, including «+ VSK» on a pickup or no
 * line on a van. When the field is missing or null, keep the #73 fallback:
 * pickups and vans keep the existing subtitle. An explicit false flag hides
 * the line. An explicit true flag forces «m/VSK», including on a van. With no
 * stored flag, a van shows «+ VSK» and a pickup shows «m/VSK».
 * Every other car, including a missing body type, shows no VAT line.
 */
export function vatIncludedPriceSubtitle(car: VatPriceFields): string | null {
  const label = readVatLabel(car.vat_label ?? car.vatLabel)
  if (label === 'm/VSK') return 'm/VSK'
  if (label === '+ VSK') return '+ VSK'
  if (label === 'none') return null

  if (!mentionsVat(car)) return null

  const flag = vatIncludedFlag(car)
  if (flag === true) return 'm/VSK'
  if (flag === false) return null

  if (COMMERCIAL_VAN_BODY_TYPES.has(foldedBody(car))) return '+ VSK'
  return 'm/VSK'
}
