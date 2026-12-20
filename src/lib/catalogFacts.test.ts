import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import CarCard from '@/components/CarCard'
import ComparisonDialog from '@/components/ComparisonDialog'
import type { Car } from '@/data/cars'
import { adaptCar } from './adaptPublicCar'
import { catalogCard } from './catalogCard'
import { cardFact, readCatalogFacts } from './catalogFacts'

for (const value of [undefined, null, false, true, '598', '450 km', 0, -1, NaN, Infinity, {}]) {
  assert.deepEqual(readCatalogFacts({ range_km: value, battery_kwh: value, towing_kg: value }), {})
}

const base = {
  id: 'abcdef01-0000-4000-8000-000000000000', make: 'Example', model: 'Test', year: 2025,
  title: 'Example Test [ABCDEFG1234567890]', vin: 'ABCDEFG1234567890',
  description_is: 'Synthetic description. 900 km, 120 kWh', unexpected: 'Synthetic field',
  extra_url: 'https://example.invalid/hidden', price_isk: 4500000, mileage_km: 19000,
  fuel_type: 'Rafmagn', seats: 5, drivetrain: 'AWD', images: ['/demo.jpg', '/other.jpg'],
}

const source = adaptCar({ ...base, range_km: 598, battery_kwh: 92.5, towing_kg: 2500 })
const listing = catalogCard(source)
const other = catalogCard(adaptCar({ ...base, id: '12345678', towing_kg: 3000 }))
const missing = catalogCard(adaptCar({ ...base, id: '12345679' }))
const card = (car: Car, compact?: boolean | 'mobile') => renderToStaticMarkup(createElement(CarCard, { car, compact }))
const compare = (cars: Car[]) => renderToStaticMarkup(createElement(ComparisonDialog, { cars, includeVat: false, onClose() {} }))

assert.equal(cardFact(listing), 'Uppgefin drægni 598 km')
assert.equal(cardFact({ batteryKwh: 92.5 }), 'Rafhlaða 92,5 kWh')
assert.equal(cardFact(other), 'Dráttargeta 3.000 kg')
assert.equal(cardFact(missing), null)
assert.equal('rangeKm' in missing, false)
assert.equal('batteryKwh' in missing, false)
assert.equal('towingKg' in missing, false)
assert.deepEqual(listing.images, ['/demo.jpg'])
assert.equal(listing.description, '')
assert.equal('vin' in listing, false)

const compact = card(listing, 'mobile')
const related = card(source)
const table = compare([listing, other, missing])
for (const html of [compact, related]) {
  assert.match(html, /Uppgefin drægni 598 km/)
  assert.doesNotMatch(html, /Dráttargeta|Rafhlaða/)
}
assert.match(card(other, true), /Dráttargeta 3\.000 kg/)
assert.doesNotMatch(card(missing), /Uppgefin drægni|Rafhlaða|Dráttargeta/)
assert.match(table, /Uppgefin drægni.*598 km.*—.*Rafhlaða.*92,5 kWh.*Dráttargeta.*2\.500 kg.*3\.000 kg/)
assert.doesNotMatch(compare([other, missing]), /Uppgefin drægni|Rafhlaða/)
for (const output of [JSON.stringify(listing), compact, related, table]) {
  assert.doesNotMatch(output, /ABCDEFG1234567890|Synthetic|example\.invalid|unexpected|extra_url|900 km|120 kWh|WLTP|EPA/)
}
