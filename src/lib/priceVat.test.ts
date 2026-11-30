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

const LIVE_VOLVOS: Array<VatPriceFields & { id: string; slug: string; model: string; price_isk: number }> = [
  {
    id: '6edf6691-4d60-4dd9-884f-2e6c1c0859b8',
    slug: 'volvo-xc60-t8-inscription-6edf66',
    make: 'Volvo',
    model: 'XC60',
    body_type: 'SUV',
    price_isk: 4790000,
  },
  {
    id: '43e03876-51f3-4ae7-8e59-b0cef11bca9a',
    slug: 'volvo-xc60-t8-black-edition-plus-awd-43e038',
    make: 'Volvo',
    model: 'XC60',
    body_type: 'SUV',
    price_isk: 11480000,
  },
  {
    id: '29697a67-a730-4120-8e1b-449541243557',
    slug: 'volvo-xc60-t8-ultra-ultimate-dark-plus-29697a',
    make: 'Volvo',
    model: 'XC60',
    body_type: 'SUV',
    price_isk: 10890000,
  },
  {
    id: 'bdcdc40a-423f-40c3-848a-ce7e7ac5468a',
    slug: 'volvo-xc90-inscription-b5-bdcdc4',
    make: 'Volvo',
    model: 'XC90',
    body_type: 'SUV',
    price_isk: 8990000,
  },
  {
    id: '1281d3c0-2386-45f6-868c-46080d9ac8bc',
    slug: 'volvo-ex90-facelift-ultra-performance-syningarbill-forest-green-1281d3',
    make: 'Volvo',
    model: 'EX90',
    body_type: 'SUV',
    price_isk: 16990000,
  },
]

for (const volvo of LIVE_VOLVOS) {
  const price = volvo.price_isk
  assert.equal(volvo.make, 'Volvo')
  assert.equal(vatIncludedPriceSubtitle(volvo), null)
  assert.equal(volvo.price_isk, price)
  assert.equal(volvo.price_includes_vat, undefined)
  const detail = withVatFlag(volvo)
  assert.equal(detail.price_isk, price)
  assert.equal(detail.price_includes_vat, false)
  assert.equal(vatIncludedPriceSubtitle(detail), null)
}

const futureVolvo: VatPriceFields & { id: string; slug: string; model: string; price_isk: number } = {
  id: '11111111-2222-4333-8444-555555555555',
  slug: 'volvo-xc40-111111',
  make: '  VOLVO ',
  model: 'XC40',
  body_type: 'SUV',
  price_isk: 5500000,
}
const futureDetail = withVatFlag(futureVolvo)
assert.equal(futureDetail.price_includes_vat, undefined)
assert.equal(futureDetail.price_isk, 5500000)
assert.equal(vatIncludedPriceSubtitle(futureDetail), null)
assert.equal(vatIncludedPriceSubtitle({ ...futureVolvo, price_includes_vat: true }), 'm/VSK')
assert.equal(futureVolvo.price_includes_vat, undefined)
assert.equal(vatIncludedPriceSubtitle({ make: 'Volvo Cars', body_type: 'SUV' }), 'm/VSK')

const kiaInput: VatPriceFields & { id: string; slug: string; model: string; price_isk: number } = {
  id: 'ffdac3fc-0103-47b5-a4b8-7adcd1aaaa55',
  slug: 'kia-ev5-gt-line-awd-long-range-panorama-ffdac3',
  make: 'Kia',
  model: 'EV5',
  body_type: 'SUV',
  price_isk: 8290000,
}
const kia = withVatFlag(kiaInput)
assert.equal(kia.price_includes_vat, undefined)
assert.equal(kia.price_isk, 8290000)
assert.equal(vatIncludedPriceSubtitle(kia), 'm/VSK')

const maxusInput: VatPriceFields & { id: string; slug: string; model: string; price_isk: number } = {
  id: 'c1cebbb5-0a1a-496a-9ef7-19953444e84e',
  slug: 'maxus-deliver-9-l2h2-c1cebb',
  make: 'Maxus',
  model: 'Deliver 9',
  body_type: 'Sendibíll',
  price_isk: 4690000,
}
const maxus = withVatFlag(maxusInput)
assert.equal(maxus.price_includes_vat, undefined)
assert.equal(maxus.price_isk, 4690000)
assert.equal(vatIncludedPriceSubtitle(maxus), '+ VSK')

console.log('priceVat tests passed')
