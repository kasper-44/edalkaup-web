/**
 * Listed price has no VSK line until a stored flag says otherwise.
 * `true` shows «m/VSK». `false` shows «+ VSK» (listed price is without VAT).
 * `null` / unset shows no subtitle — VAT is not assumed.
 *
 * Until `price_includes_vat` is stored on a row, these live listings already
 * use «+ VSK» (or were asked to keep that label) and would otherwise go
 * blank. A stored boolean always wins.
 */
const PRICE_PLUS_VAT_IDS = new Set([
  'c1cebbb5-0a1a-496a-9ef7-19953444e84e', // Maxus Deliver 9 L2H2
  '4cfd459b-9ead-434f-bf03-8b76396e39d9', // Maxus eDeliver 9 L2H2 72 kWh
  'a5e9830e-0b6c-4776-a56a-727964c807f8', // Maxus eDeliver 9 L3H2 72 kWh
  'f3f4c0da-fec8-4d8b-9749-8eca50ffd153', // Ford Transit Custom L1H1
])

export type VatPriceFields = {
  body_type?: string | null
  bodyType?: string | null
  price_includes_vat?: boolean | null
  priceIncludesVat?: boolean | null
  vat_included?: boolean | null
  vatIncluded?: boolean | null
}

function vatIncludedFlag(car: VatPriceFields): boolean | null {
  for (const value of [car.price_includes_vat, car.priceIncludesVat, car.vat_included, car.vatIncluded]) {
    if (typeof value === 'boolean') return value
  }
  return null
}

/** Apply a plus-VAT fallback when the row has no stored VAT flag. */
export function withVatFlag<T extends VatPriceFields & { id?: string | null }>(car: T): T {
  if (!car?.id || !PRICE_PLUS_VAT_IDS.has(car.id)) return car
  if (vatIncludedFlag(car) !== null) return car
  return { ...car, price_includes_vat: false }
}

/**
 * No default VAT line. An explicit true flag shows «m/VSK».
 * An explicit false flag (price does not include VAT) shows «+ VSK».
 */
export function vatIncludedPriceSubtitle(car: VatPriceFields): string | null {
  const flag = vatIncludedFlag(car)
  if (flag === true) return 'm/VSK'
  if (flag === false) return '+ VSK'
  return null
}
