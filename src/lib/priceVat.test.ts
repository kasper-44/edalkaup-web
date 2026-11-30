import assert from 'node:assert/strict'
import { vatIncludedPriceSubtitle, withVatFlag, type VatPriceFields } from './priceVat'

const GRENADIER_ID = '0678ccc0-da40-4524-9835-d6998911dd16'

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'sendibíll' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ bodyType: 'Van' }), '+ VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'commercial van' }), '+ VSK')

assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Jeppi' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Pick-up' }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: null }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({}), 'm/VSK')

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: false }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', price_includes_vat: false }), null)
assert.equal(vatIncludedPriceSubtitle({ body_type: 'Jeppi', vatIncluded: false }), null)

assert.equal(vatIncludedPriceSubtitle({ body_type: 'Sendibíll', price_includes_vat: true }), 'm/VSK')
assert.equal(vatIncludedPriceSubtitle({ body_type: 'SUV', priceIncludesVat: true }), 'm/VSK')

const grenadier: VatPriceFields = withVatFlag({ id: GRENADIER_ID, body_type: 'Jeppi' })
assert.equal(grenadier.price_includes_vat, false)
assert.equal(vatIncludedPriceSubtitle(grenadier), null)

const grenadierExplicit: VatPriceFields = withVatFlag({
  id: GRENADIER_ID,
  body_type: 'Jeppi',
  price_includes_vat: true,
})
assert.equal(grenadierExplicit.price_includes_vat, true)
assert.equal(vatIncludedPriceSubtitle(grenadierExplicit), 'm/VSK')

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
  const detail = withVatFlag({ id, body_type: body, price_isk: 16590000 })
  assert.equal(detail.price_includes_vat, undefined)
  assert.equal(detail.price_isk, 16590000)
  assert.equal(vatIncludedPriceSubtitle(detail), subtitle)
  assert.equal(
    vatIncludedPriceSubtitle(withVatFlag({ id, bodyType: body, priceIncludesVat: null })),
    subtitle,
  )
}

const DUSTER_ID = '3740743b-86e6-4efe-8da1-14ea7049189e'
const DUSTER_SLUG = 'dacia-duster-expression-hybrid-awd-374074'
const DUSTER_PRICE = 6690000

const dusterRow: VatPriceFields & { price_isk: number } = {
  id: DUSTER_ID,
  body_type: 'SUV',
  price_isk: DUSTER_PRICE,
}
const dusterDetail = withVatFlag(dusterRow)
assert.equal(dusterDetail.price_includes_vat, undefined)
assert.equal(dusterDetail.price_isk, DUSTER_PRICE)
assert.equal(dusterRow.price_isk, DUSTER_PRICE)
assert.equal(vatIncludedPriceSubtitle(dusterDetail), null)

const dusterCardInput = {
  id: DUSTER_ID,
  slug: DUSTER_SLUG,
  bodyType: 'SUV',
  priceIncludesVat: null as boolean | null,
  price: DUSTER_PRICE,
}
const dusterCard = withVatFlag(dusterCardInput)
assert.equal(dusterCard.priceIncludesVat, null)
assert.equal(dusterCard.price, DUSTER_PRICE)
assert.equal(dusterCardInput.price, DUSTER_PRICE)
assert.equal(vatIncludedPriceSubtitle(dusterCard), null)

const dusterShortId = {
  id: '374074',
  slug: DUSTER_SLUG,
  body_type: 'SUV',
  price_isk: DUSTER_PRICE,
}
assert.equal(vatIncludedPriceSubtitle(dusterShortId), null)
assert.equal(dusterShortId.price_isk, DUSTER_PRICE)

const dusterExplicit = {
  id: DUSTER_ID,
  slug: DUSTER_SLUG,
  body_type: 'SUV',
  price_includes_vat: true as const,
  price_isk: DUSTER_PRICE,
}
assert.equal(vatIncludedPriceSubtitle(dusterExplicit), null)
assert.equal(dusterExplicit.price_includes_vat, true)
assert.equal(dusterExplicit.price_isk, DUSTER_PRICE)
assert.equal(withVatFlag(dusterExplicit).price_includes_vat, true)

const normalSuvInput: VatPriceFields & { price_isk: number } = {
  id: '43e038aa-1111-4222-8333-444455556666',
  slug: 'volvo-xc60-t8-black-edition-plus-awd-43e038',
  body_type: 'SUV',
  price_isk: 11480000,
}
const normalSuv = withVatFlag(normalSuvInput)
assert.equal(normalSuv.price_includes_vat, undefined)
assert.equal(normalSuv.price_isk, 11480000)
assert.equal(vatIncludedPriceSubtitle(normalSuv), 'm/VSK')
assert.equal(
  vatIncludedPriceSubtitle(
    withVatFlag({
      id: '43e038aa-1111-4222-8333-444455556666',
      slug: 'volvo-xc60-t8-black-edition-plus-awd-43e038',
      bodyType: 'SUV',
      priceIncludesVat: null,
    }),
  ),
  'm/VSK',
)

assert.equal(
  vatIncludedPriceSubtitle({
    id: '3740753b-86e6-4efe-8da1-14ea7049189e',
    slug: 'other-suv-374075',
    body_type: 'SUV',
  }),
  'm/VSK',
)

const VOLVO_IDS_FROM_MAIN: ReadonlyArray<readonly [string, number]> = [
  ['6edf6691-4d60-4dd9-884f-2e6c1c0859b8', 4790000],
  ['43e03876-51f3-4ae7-8e59-b0cef11bca9a', 11480000],
  ['29697a67-a730-4120-8e1b-449541243557', 10890000],
  ['1281d3c0-2386-45f6-868c-46080d9ac8bc', 16990000],
  ['6a381e69-fe7c-4d1c-82c5-d567691f9ac1', 1],
  ['f6cdfa88-ccdd-4e80-a536-b5e5eba96dd2', 1],
  ['38b2d292-c6b6-4c20-b0a4-a9db1ee75cb5', 1],
  ['37995920-95f9-4c92-9eb8-526474adf8e5', 1],
  ['3fe233e6-b914-4cdf-868f-2acfa87884c4', 1],
  ['5c85cadc-73a8-4c6f-a03e-558854cab75c', 1],
  ['5c6dbaee-f9d6-4c48-b9e9-7542c4bd9f70', 1],
  ['621a10e0-603f-4087-beef-0d33f7739582', 1],
  ['3b182899-468a-44b0-aabf-ed993b63301f', 1],
]

for (const [id, price] of VOLVO_IDS_FROM_MAIN) {
  const row = { id, body_type: 'SUV', price_isk: price }
  const detail = withVatFlag(row)
  assert.equal(detail.price_isk, price)
  assert.equal(row.price_isk, price)
  assert.equal(vatIncludedPriceSubtitle(detail), null)
}

const kiaInput: VatPriceFields & { price_isk: number } = {
  id: 'ffdac3fc-0103-47b5-a4b8-7adcd1aaaa55',
  body_type: 'SUV',
  price_isk: 8290000,
}
const kia = withVatFlag(kiaInput)
assert.equal(kia.price_includes_vat, undefined)
assert.equal(kia.price_isk, 8290000)
assert.equal(vatIncludedPriceSubtitle(kia), 'm/VSK')

const maxusInput: VatPriceFields & { price_isk: number } = {
  id: 'c1cebbb5-0a1a-496a-9ef7-19953444e84e',
  body_type: 'Sendibíll',
  price_isk: 4690000,
}
const maxus = withVatFlag(maxusInput)
assert.equal(maxus.price_includes_vat, undefined)
assert.equal(maxus.price_isk, 4690000)
assert.equal(vatIncludedPriceSubtitle(maxus), '+ VSK')

console.log('priceVat tests passed')
