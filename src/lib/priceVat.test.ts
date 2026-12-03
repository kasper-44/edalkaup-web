import assert from 'node:assert/strict'
import { vatIncludedPriceSubtitle, withVatFlag, type VatPriceFields } from './priceVat'

const GRENADIER_ID = '0678ccc0-da40-4524-9835-d6998911dd16'

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'sendibíll' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ bodyType: 'Van' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'commercial van' }), '+ VSK')

assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Jeppi' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pallbíll' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: null }), null)
assert.equal(vatIncludedPriceSubtitle({}), null)

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: false }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', price_includes_vat: false }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Jeppi', vatIncluded: false }), null)

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: true }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up', priceIncludesVat: true }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', priceIncludesVat: true }), null)

const grenadier: VatPriceFields = withVatFlag({ id: GRENADIER_ID, body_type: 'Jeppi' })
assert.equal(grenadier.price_includes_vat, false)
assert.equal(vatIncludedPriceSubtitle(grenadier), null)

const grenadierExplicit: VatPriceFields = withVatFlag({
  id: GRENADIER_ID,
  body_type: 'Jeppi',
  price_includes_vat: true,
})
assert.equal(grenadierExplicit.price_includes_vat, true)
assert.equal(vatIncludedPriceSubtitle(grenadierExplicit), null)

const van: VatPriceFields = withVatFlag({ id: 'not-the-grenadier', body_type: 'Sendibíll' })
assert.equal(van.price_includes_vat, undefined)
assert.equal(vatIncludedPriceSubtitle(van), '+ VSK')

const HIDDEN_VSK: ReadonlyArray<readonly [string, string, number | null]> = [
  ['1b9200de-ce7e-4e23-9ac8-e3ae1c1312b5', 'SUV', 3790000],
  ['f3f4c0da-fec8-4d8b-9749-8eca50ffd153', 'Sendibíll', 2490000],
  ['bdcdc40a-423f-40c3-848a-ce7e7ac5468a', 'SUV', 8990000],
  ['bb6f7c44-2505-4149-acda-d9812988a623', 'SUV', 8890000],
  ['4811327a-7a7b-4f98-82c3-538a319c14f1', 'SUV', 7990000],
  ['ad089135-52d8-4af6-8f8a-1d9de8e96242', 'Pick-up', null],
]

for (const [id, body, price] of HIDDEN_VSK) {
  const row = { id, body_type: body, price_isk: price }
  const detail = withVatFlag(row)
  assert.equal(detail.price_isk, price)
  assert.equal(row.price_isk, price)
  assert.equal(vatIncludedPriceSubtitle(detail), null)

  const card = withVatFlag({ id, bodyType: body, priceIncludesVat: null })
  assert.equal(vatIncludedPriceSubtitle(card), null)
}

const hiluxPallbill = withVatFlag({
  id: 'ad089135-52d8-4af6-8f8a-1d9de8e96242',
  body_type: 'Pallbíll',
})
assert.equal(vatIncludedPriceSubtitle(hiluxPallbill), null)

const hiluxExplicit: VatPriceFields = withVatFlag({
  id: 'ad089135-52d8-4af6-8f8a-1d9de8e96242',
  body_type: 'Pick-up',
  price_includes_vat: true,
})
assert.equal(hiluxExplicit.price_includes_vat, true)
assert.equal(vatIncludedPriceSubtitle(hiluxExplicit), 'm/VSK')

const KEEP_VSK: ReadonlyArray<readonly [string, string, string]> = [
  ['c4267e29-e227-4dbc-9d50-2c4485f4c4bb', 'Pallbíll', 'm/VSK'],
  ['0079429b-bf08-4216-a170-432c95ddd8d6', 'Pallbíll', 'm/VSK'],
  ['d297d652-2063-48fc-8932-e98fde4f2c17', 'Pick-up', 'm/VSK'],
  ['a5e9830e-0b6c-4776-a56a-727964c807f8', 'Sendibíll', '+ VSK'],
]

for (const [id, body, subtitle] of KEEP_VSK) {
  const detail = withVatFlag({ id, body_type: body, price_isk: 16590000 } as VatPriceFields & { id: string; price_isk: number })
  assert.equal(detail.price_includes_vat, undefined)
  assert.equal(detail.price_isk, 16590000)
  assert.equal(vatIncludedPriceSubtitle(detail), subtitle)
  assert.equal(
    vatIncludedPriceSubtitle(withVatFlag({ id, bodyType: body, priceIncludesVat: null })),
    subtitle,
  )
}

const hummer: VatPriceFields & { id: string; price_isk: number } = {
  id: 'cd9e3553-1e25-46e2-bdb6-bb3a997aa362',
  body_type: 'Pick-up',
  price_isk: 16890000,
}
const hummerDetail = withVatFlag(hummer)
assert.equal(hummerDetail.price_includes_vat, undefined)
assert.equal(hummerDetail.price_isk, 16890000)
assert.equal(vatIncludedPriceSubtitle(hummerDetail), 'm/VSK')

const maxus: VatPriceFields & { id: string; price_isk: number } = {
  id: 'c1cebbb5-0a1a-496a-9ef7-19953444e84e',
  body_type: 'Sendibíll',
  price_isk: 4690000,
}
const maxusDetail = withVatFlag(maxus)
assert.equal(maxusDetail.price_includes_vat, undefined)
assert.equal(maxusDetail.price_isk, 4690000)
assert.equal(vatIncludedPriceSubtitle(maxusDetail), '+ VSK')

const duster: VatPriceFields & { id: string; price_isk: number } = {
  id: '3740743b-86e6-4efe-8da1-14ea7049189e',
  body_type: 'SUV',
  price_isk: 6690000,
}
const dusterDetail = withVatFlag(duster)
assert.equal(dusterDetail.price_includes_vat, undefined)
assert.equal(dusterDetail.price_isk, 6690000)
assert.equal(vatIncludedPriceSubtitle(dusterDetail), null)

const kia: VatPriceFields & { id: string; price_isk: number } = {
  id: 'ffdac3fc-0103-47b5-a4b8-7adcd1aaaa55',
  body_type: 'SUV',
  price_isk: 8290000,
}
assert.equal(vatIncludedPriceSubtitle(withVatFlag(kia)), null)
assert.equal(kia.price_isk, 8290000)

const volvo: VatPriceFields & { id: string; price_isk: number } = {
  id: '43e03876-51f3-4ae7-8e59-b0cef11bca9a',
  body_type: 'SUV',
  price_isk: 11480000,
}
const volvoDetail = withVatFlag(volvo)
assert.equal(volvoDetail.price_isk, 11480000)
assert.equal(vatIncludedPriceSubtitle(volvoDetail), null)


// Per-car vat_label wins over body type and price_includes_vat.
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up', vat_label: '+ VSK' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pallbíll', vatLabel: '+ VSK' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', vat_label: 'm/VSK' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up', vat_label: 'none' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', vat_label: 'm/VSK' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', vat_label: '+ VSK' }), '+ VSK')
assert.equal(
  vatIncludedPriceSubtitle({ body_type: 'Pick-up', price_includes_vat: true, vat_label: '+ VSK' }),
  '+ VSK',
)
assert.equal(
  vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: false, vat_label: '+ VSK' }),
  '+ VSK',
)
// Invalid or empty stored values fall through to the #73 default.
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up', vat_label: 'án VSK' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', vat_label: '' }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', vat_label: null }), '+ VSK')

const f450 = withVatFlag({
  id: 'fac394f4-2235-411c-9542-6dbc07ad6f81',
  body_type: 'Pick-up',
  price_isk: 14990000,
})
assert.equal(f450.price_isk, 14990000)
assert.equal(vatIncludedPriceSubtitle(f450), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ ...f450, vat_label: '+ VSK' }), '+ VSK')
assert.equal(f450.price_isk, 14990000)

const sierra = withVatFlag({
  id: '75806238-6776-4936-ab5e-7972940f1989',
  body_type: 'Pick-up',
  price_isk: 12990000,
})
assert.equal(sierra.price_isk, 12990000)
assert.equal(vatIncludedPriceSubtitle(sierra), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ ...sierra, vat_label: '+ VSK' }), '+ VSK')

const pacifica = withVatFlag({
  id: 'ce2620ea-5fef-4ae2-a8a8-3731c74f4540',
  body_type: 'SUV',
  price_isk: 6990000,
})
assert.equal(pacifica.price_isk, 6990000)
assert.equal(vatIncludedPriceSubtitle(pacifica), null)
assert.equal(vatIncludedPriceSubtitle({ ...pacifica, vat_label: null }), null)

console.log('priceVat tests passed')
