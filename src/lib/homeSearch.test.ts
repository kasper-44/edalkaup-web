import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomeSearch from '@/components/HomeSearch'
import { adaptCar } from './adaptPublicCar'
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
