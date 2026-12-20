import assert from 'node:assert/strict'
import {
  carJsonLd, listingMetaDescription, listingPreviewPrice, listingSocialPreview,
  type ListingCar,
} from '@/lib/listingSeo'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'

const sierra: ListingCar = {
  make: 'GMC', model: 'Sierra 2500HD', trim: 'Denali', year: 2024,
  body_type: 'Pallbíll', price_isk: 12490000, vat_label: '+ VSK',
  mileage_km: 75000, exterior_colour: 'Dökkrauður',
}
const slug = 'gmc-sierra-2500hd-denali-1debae'
assert.deepEqual(listingSocialPreview(sierra), {
  title: 'GMC Sierra 2500HD Denali 2024',
  description: '12.490.000 kr. + VSK · 75.000 km · dökkrauður · Eðalkaup · 699 2011',
})
assert.ok(listingMetaDescription(sierra).includes('12.490.000 kr. + VSK'))
assert.equal(listingPreviewPrice(sierra).standalone, null)
assert.equal(carJsonLd(sierra, slug)['@type'], 'Car')
assert.equal('offers' in carJsonLd(sierra, slug), false)

// Same explicit overrides, fallbacks and legacy no-label exception as the page.
for (const body_type of ['Pallbíll', 'Sendibíll', 'Jeppi']) {
  for (const vat_label of ['+ VSK', 'm/VSK', 'none', null]) {
    for (const price_includes_vat of [true, false, null]) {
      const car = { ...sierra, body_type, vat_label, price_includes_vat }
      const label = vatIncludedPriceSubtitle(withVatFlag(car))
      const actual = listingPreviewPrice(car)
      assert.equal(actual.text, label ? '12.490.000 kr. ' + label : '12.490.000 kr.')
      assert.equal(actual.standalone, label === '+ VSK' ? null : 12490000)
      for (const text of [listingMetaDescription(car), listingSocialPreview(car).description]) {
        assert.ok(text.includes(actual.text))
        assert.equal(text.includes('VSK'), label !== null)
      }
      const graph = carJsonLd(car, slug)
      assert.equal('offers' in graph, label !== '+ VSK')
      if (actual.standalone !== null) {
        const offer = graph.offers as { price: number; priceCurrency: string }
        assert.equal(offer.price, actual.standalone)
        assert.equal(offer.priceCurrency, 'ISK')
        assert.equal('availability' in offer, false)
      }
    }
  }
}
const hidden = { ...sierra, id: 'f3f4c0da-fec8-4d8b-9749-8eca50ffd153', body_type: 'Sendibíll', vat_label: null }
assert.equal(listingPreviewPrice(hidden).text, '12.490.000 kr.')
assert.equal(listingPreviewPrice({ ...hidden, vat_label: '+ VSK' }).text, '12.490.000 kr. + VSK')
for (const price_isk of [0, null, undefined, -1, Infinity, NaN]) {
  const car = { ...sierra, price_isk }
  assert.deepEqual(listingPreviewPrice(car), { text: 'Verð við fyrirspurn', standalone: null })
  assert.equal('offers' in carJsonLd(car, slug), false)
  assert.ok(!listingMetaDescription(car).includes('VSK'))
}

const inbound = { ...sierra, in_transit: true, location_country: 'US' }
assert.ok(listingSocialPreview(inbound).description.includes('Á leiðinni til Íslands'))
assert.ok(!listingMetaDescription(inbound).includes('frá Bandaríkjunum'))
const titled = { ...sierra, title: '2024 GMC Sierra 2500HD Denali [1ABCDEFG123456789]' }
assert.equal(listingSocialPreview(titled).title, '2024 GMC Sierra 2500HD Denali')
assert.ok(!listingMetaDescription(titled).includes('1ABCDEFG123456789'))
assert.ok(listingMetaDescription({ ...sierra, mileage_km: -1 }).includes('akstur ótilgreindur'))
console.log('listing preview tests passed')
