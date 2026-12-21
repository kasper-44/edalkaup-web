import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomeSearch from '@/components/HomeSearch'
import { unpackSearchRow } from '@/components/HomeSearchForm'
import { adaptCar } from './adaptPublicCar'
import { catalogCard } from './catalogCard'
import { homeSearchRow } from './homeInventory'
import { filterCars, parseInventoryFilters, estimatedVatTotal } from './inventory'

const car = adaptCar({
  id: 'abcdef01-0000-4000-8000-000000000000', make: 'Example', model: 'Test',
  year: 2024, price_isk: 2_000_000, vat_label: '+ VSK', status: 'live',
  images: ['/test-images/car.jpg'],
})
const html = renderToStaticMarkup(createElement(HomeSearch, { cars: [car], makes: [car.make] }))
const search = html.slice(html.indexOf('<form'), html.indexOf('</form>'))

// A native GET works before hydration. Including an estimate is never a default.
assert.match(search, /action="\/bilar" method="get"/)
assert.match(search, /name="make"/)
assert.match(search, /name="maxPrice"/)
assert.match(search, /name="q"/)
assert.match(search, /<button type="submit"[^>]*>Leita/)
assert.match(search, /role="status"/)
assert.doesNotMatch(search, /Breyta síum|0 bílar/)
assert.doesNotMatch(search, /name="includeVat"/)
assert.match(html, /href="\/bilar">Sjá alla bíla \(1\)/)
assert.match(html, /VSK bætist við/)
assert.doesNotMatch(html, /href="\/bilar\/example-test-|2\.000\.000 kr\./)

// The optional estimate uses the same exact limit and explicit tax label as the catalog.
const submitted = { make: car.make, maxPrice: '2.000.000 kr.', q: 'Test' }
const matches = (values: Record<string, string>) => filterCars([car], parseInventoryFilters(values))
assert.deepEqual(matches(submitted), [car])
assert.deepEqual(matches({ ...submitted, includeVat: '1' }), [])
assert.deepEqual(matches({ ...submitted, includeVat: '1', maxPrice: String(estimatedVatTotal(car)) }), [car])

// Build the homepage data from a strict allow-list, with the public display title.
const pickup = {
  ...car, make: 'Ford', model: 'F-150', trim: 'Platinum', title: 'Ford F-150 Lightning [1FTFW1ET5EFA00000]',
  vin: '1FTFW1ET5EFA00000', mileage: 12345, bodyType: 'Pickup', drivetrain: 'AWD', fuelType: 'Electric',
  seats: 5, exteriorColor: 'Grár', transmission: 'Sjálfskipting', description: 'Long copy', slug: 'private-slug',
  privateMarker: 'private note', images: ['https://example.com/photo'],
}
const row = homeSearchRow(pickup)
assert.equal(unpackSearchRow(row).title, catalogCard(pickup).title)
assert.deepEqual(row, ['Ford', 'F-150', 'Platinum', 'Ford F-150 Lightning', 2024, 'Grár',
  'Pickup', 'Electric', 'Sjálfskipting', 'AWD', 5, 2_000_000, '+ VSK'])
for (const omitted of [pickup.vin, pickup.id, pickup.slug, pickup.mileage, pickup.description,
  pickup.privateMarker, pickup.images[0]]) {
  assert.equal(JSON.stringify(row).includes(String(omitted)), false)
}
const originals = [car, pickup, { ...pickup, make: 'Chevrolet', model: 'Silverado', title: 'Silverado', fuelType: 'Diesel', price: 0 }]
const cards = originals.map(item => catalogCard(item))
const preview = originals.map(homeSearchRow).map(unpackSearchRow)
for (const choices of [
  {}, { make: 'Ford' }, { q: '2024' }, { q: 'ev' }, { q: 'awd' }, { q: '5 sæta' }, { q: 'f150 platinum' },
  { q: 'grar pickup sjalfskipting' }, { q: '1FTFW1ET5EFA00000' }, { q: 'not-in-stock' },
  { make: 'Chevrolet', maxPrice: '2.000.000' }, { q: 'ev', maxPrice: '2.479.999', includeVat: '1' },
  { q: 'ev', maxPrice: '2.480.000 kr.', includeVat: '1' }, { q: 'ev', maxPrice: '2.000.000' },
]) {
  const filters = parseInventoryFilters(choices)
  assert.deepEqual(filterCars(preview, filters).map(item => item.make), filterCars(cards, filters).map(item => item.make))
}
