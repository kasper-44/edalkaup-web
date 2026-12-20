import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import CarCard from '@/components/CarCard'
import ComparisonDialog from '@/components/ComparisonDialog'
import { VatPriceBasis } from '@/components/FilterSidebar'
import { EMPTY_FILTERS } from './inventory'
import type { Car } from '@/data/cars'
import { adaptCar } from './adaptPublicCar'
import { catalogCard } from './catalogCard'
import { cardFact, readCatalogFacts } from './catalogFacts'

for (const value of [undefined, null, false, true, '598', '450 km', 0, -1, NaN, Infinity, {}]) {
  assert.deepEqual(readCatalogFacts({ range_km: value, battery_kwh: value, towing_kg: value, horsepower_hp: value }), {})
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
const compare = (cars: Car[], includeVat = false) => renderToStaticMarkup(createElement(ComparisonDialog, { cars, includeVat, onClose() {} }))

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

// Power comes only from the ad's structured horsepower field. Keep it out
// of the cards, including when it is the only recorded measurement.
const lowPower = catalogCard(adaptCar({ ...base, horsepower_hp: 517 }))
const highPower = catalogCard(adaptCar({ ...base, id: '12345670', horsepower_hp: 680 }))
const noPower = catalogCard(adaptCar({ ...base, id: '12345671', engine: '500 kW / 680 hö' }))
assert.equal('powerHp' in noPower, false)
assert.equal(cardFact(lowPower), null)
assert.equal(card(lowPower, 'mobile'), card(catalogCard(adaptCar(base)), 'mobile'))
assert.doesNotMatch(compare([missing, noPower]), /Uppgefið afl|680 hö/)
assert.match(compare([lowPower, highPower]), /Uppgefið afl.*517 hö.*680 hö/)
assert.match(compare([highPower, noPower, lowPower]), /Uppgefið afl.*680 hö.*—.*517 hö/)
assert.match(compare([{ ...listing, powerHp: 517 }, highPower]), /Uppgefin drægni.*Rafhlaða.*Uppgefið afl.*Fjöldi sæta.*Dráttargeta/)
for (const selection of [[listing, other], [other, missing, listing]]) {
  const html = compare(selection)
  const contacts = Array.from(html.matchAll(/href="([^"]+#fyrirspurn)"/g), match => match[1])
  assert.deepEqual(contacts, selection.map(car => '/bilar/' + car.slug + '#fyrirspurn'))
  assert.equal(html.match(/aria-label="Fyrirspurn /g)?.length, selection.length)
  assert.doesNotMatch(html, /Ástand og afhending|data-question|\?message=|\?spurning=/)
}

// Same model and even the same year can refer to distinct listings. Keep the
// pinned order, accessible column headers and individual actions in sync.
const twin = catalogCard(adaptCar({ ...base, id: 'f010ab36-0000-4000-8000-000000000000', year: 2026 }))
for (const selection of [[listing, twin], [twin, listing], [twin, other, listing]]) {
  const html = compare(selection)
  const expected = selection.map(car => car.year + ' #' + car.id.slice(0, 6).toUpperCase())
  const pinned = html.slice(html.indexOf('sticky top-0'), html.indexOf('Aðeins mismunur'))
  const actions = html.slice(html.lastIndexOf('<tr'), html.lastIndexOf('</tr>'))
  assert.deepEqual(Array.from(actions.matchAll(/aria-label="Fyrirspurn (\d{4} #[A-F0-9]{6}) · /g), m => m[1]), expected)
  for (const area of [pinned, actions]) {
    assert.deepEqual(Array.from(area.matchAll(/>(\d{4} #[A-F0-9]{6})</g), m => m[1]), expected)
  }
  const headers = html.slice(html.indexOf('<thead'), html.indexOf('</thead>'))
  assert.deepEqual(Array.from(headers.matchAll(/árgerð (\d{4}), auglýsing ([A-F0-9]{6})/g), m => m[1] + ' #' + m[2]), expected)
  assert.doesNotMatch(html, /f010ab36-0000|ABCDEFG1234567890|name="message"/)
}

// Price differences always use the current advertised prices, never estimates or reductions.
const higher = { ...other, price: 8_500_000, previousPrice: 9_000_000, priceReduced: true }
const gap = /Munur á auglýstu verði/
assert.match(compare([listing, higher]), /Munur á auglýstu verði.*>Lægsta verð<.*>\+4\.000\.000 kr\.</)
assert.match(compare([higher, listing, { ...missing, price: 5_000_000 }]), />\+4\.000\.000 kr\.<.*>Lægsta verð<.*>\+500\.000 kr\.</)
assert.match(compare([listing, other]), /Munur á auglýstu verði.*>Sama verð<.*>Sama verð</)
for (const price of [0, -1, Infinity, NaN, 100.5]) {
  assert.doesNotMatch(compare([listing, { ...higher, price }]), gap)
}
const plus = { ...listing, vatLabel: '+ VSK' as const, seats: 0 }
const included = { ...higher, vatLabel: 'm/VSK' as const }
const legacyVan = { ...other, bodyType: 'Sendibíll', vatLabel: null }
for (const optIn of [false, true]) {
  for (const group of [[plus, included], [plus, higher], [listing, included], [listing, higher, plus]]) {
    assert.doesNotMatch(compare(group, optIn), gap)
  }
  assert.match(compare([plus, { ...higher, vatLabel: '+ VSK' }], optIn), /\+4\.000\.000 kr\..*Áætlað með 24% VSK.*5\.580\.000 kr\..*10\.540\.000 kr\./)
}
assert.match(compare([plus, { ...other, seats: 0 }]), /Fjöldi sæta.*Óskráður.*Óskráður/)
const accessibleCard = card(plus, 'mobile')
assert.doesNotMatch(accessibleCard, /aria-label="Skoða bíl/)
assert.match(accessibleCard, /Sæti óskráð.*4\.500\.000 kr\..*\+ VSK.*Skoða bíl.*Áætlað með 24% VSK 5\.580\.000 kr\./)
assert.match(card(higher, true), /Fyrra verð .*9\.000\.000 kr\./)
assert.doesNotMatch(card(legacyVan, true), /Áætlað með/)
const basis = (cars: Car[], includeVat = '') => renderToStaticMarkup(createElement(VatPriceBasis, {
  cars, filters: { ...EMPTY_FILTERS, includeVat }, onChange() {},
}))
assert.match(basis([plus]), /Verðmörk og röðun miðast við auglýst verð.*checkbox.*24% VSK/)
assert.doesNotMatch(basis([legacyVan, included]), /checkbox/)
assert.match(basis([], '1'), /áætlað verð þar sem það er sýnt, annars auglýst verð.*checkbox.*checked/)
