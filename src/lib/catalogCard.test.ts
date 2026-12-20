import assert from 'node:assert/strict'
import { adaptCar } from '@/lib/adaptPublicCar'
import { catalogCard } from '@/lib/catalogCard'
import { vehicleTitle } from '@/lib/listingSeo'
import { vatIncludedPriceSubtitle } from '@/lib/priceVat'

const source = adaptCar({
  id: '753dd687-e549-437d-82c2-aeec4d138f10',
  title: 'Ford F-150 1FTFW1ET5EFA00000',
  vin: '1FTFW1ET5EFA00000',
  make: 'Ford', model: 'F-150', body_type: 'Pallbíll',
  description_is: 'Full equipment list in detail only',
  images: ['https://example.com/front.jpg', 'https://example.com/rear.jpg'],
  price_isk: 1234567, vat_label: '+ VSK', seats: 5, fuel_type: 'Hybrid',
  location_country: 'US',
})
const card = catalogCard(source, 'https://example.com/cover.jpg')
assert.equal(card.title, vehicleTitle(source))
assert.deepEqual(card.images, ['https://example.com/cover.jpg'])
assert.equal(card.imageCount, 2)
assert.equal(card.description, '')
assert.equal('vin' in card, false)
assert.equal(card.availability, source.availability)
assert.equal(card.seats, 5)
assert.equal(card.price, 1234567)
assert.equal(vatIncludedPriceSubtitle(card), '+ VSK')
assert.equal(card.slug, source.slug)
assert.equal(source.images.length, 2)
assert.equal(source.description, 'Full equipment list in detail only')
assert.equal(catalogCard(card).imageCount, 2)
assert.deepEqual(catalogCard({ ...source, images: [] }).images, [])
assert.deepEqual(catalogCard(source).images, [source.images[0]])
