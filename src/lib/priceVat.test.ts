import assert from 'node:assert/strict'
import { vatIncludedPriceSubtitle, withVatFlag, type VatPriceFields } from './priceVat'

assert.equal(vatIncludedPriceSubtitle({}), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Jeppi' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: null }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll' }), null)
assert.equal(vatIncludedPriceSubtitle({ bodyType: 'Van' }), null)

assert.equal(vatIncludedPriceSubtitle({ price_includes_vat: true }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: true }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', priceIncludesVat: true }), 'm/VSK')

assert.equal(vatIncludedPriceSubtitle({ price_includes_vat: false }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: false }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', vatIncluded: false }), '+ VSK')

const GRENADIER_ID = '0678ccc0-da40-4524-9835-d6998911dd16'
const grenadier: VatPriceFields = withVatFlag({ id: GRENADIER_ID, body_type: 'Jeppi' })
assert.equal(grenadier.price_includes_vat, undefined)
assert.equal(vatIncludedPriceSubtitle(grenadier), null)

const grenadierExplicit: VatPriceFields = withVatFlag({
  id: GRENADIER_ID,
  body_type: 'Jeppi',
  price_includes_vat: true,
})
assert.equal(grenadierExplicit.price_includes_vat, true)
assert.equal(vatIncludedPriceSubtitle(grenadierExplicit), 'm/VSK')

const ordinaryVan: VatPriceFields = withVatFlag({ id: 'not-a-plus-vat-id', body_type: 'Sendibíll' })
assert.equal(ordinaryVan.price_includes_vat, undefined)
assert.equal(vatIncludedPriceSubtitle(ordinaryVan), null)

const PLUS_VAT: ReadonlyArray<readonly [string, string]> = [
  ['c1cebbb5-0a1a-496a-9ef7-19953444e84e', 'Sendibíll'],
  ['4cfd459b-9ead-434f-bf03-8b76396e39d9', 'Sendibíll'],
  ['a5e9830e-0b6c-4776-a56a-727964c807f8', 'Sendibíll'],
  ['f3f4c0da-fec8-4d8b-9749-8eca50ffd153', 'Sendibíll'],
]

for (const [id, body] of PLUS_VAT) {
  const detail = withVatFlag({ id, body_type: body, price_isk: 4_690_000 } as VatPriceFields & { id: string; price_isk: number })
  assert.equal(detail.price_includes_vat, false)
  assert.equal(vatIncludedPriceSubtitle(detail), '+ VSK')

  const card = withVatFlag({ id, bodyType: body, priceIncludesVat: null })
  assert.equal(vatIncludedPriceSubtitle(card), '+ VSK')

  const storedTrue = withVatFlag({ id, body_type: body, price_includes_vat: true })
  assert.equal(storedTrue.price_includes_vat, true)
  assert.equal(vatIncludedPriceSubtitle(storedTrue), 'm/VSK')
}

const NO_DEFAULT_LABEL: ReadonlyArray<readonly [string, string]> = [
  ['bdcdc40a-423f-40c3-848a-ce7e7ac5468a', 'SUV'],
  ['bb6f7c44-2505-4149-acda-d9812988a623', 'SUV'],
  ['d297d652-2063-48fc-8932-e98fde4f2c17', 'Pick-up'],
  ['6edf6691-4d60-4dd9-884f-2e6c1c0859b8', 'SUV'],
]

for (const [id, body] of NO_DEFAULT_LABEL) {
  const detail = withVatFlag({ id, body_type: body, price_isk: 8_990_000 } as VatPriceFields & { id: string; price_isk: number })
  assert.equal(detail.price_includes_vat, undefined)
  assert.equal(vatIncludedPriceSubtitle(detail), null)
  assert.equal(
    vatIncludedPriceSubtitle(withVatFlag({ id, bodyType: body, priceIncludesVat: null })),
    null,
  )
}

console.log('priceVat tests passed')
