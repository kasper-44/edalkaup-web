import assert from 'node:assert/strict'
import { adaptCar } from './adaptPublicCar'
import { homeLinks, homeCover, lowestAdvertised } from './homeInventory'
import { filterCars, parseInventoryFilters } from './inventory'

const car = adaptCar({ id: '1debae1', make: 'Example', model: 'Test', year: 2025, price_isk: 2700000, images: ['https://example.com/public.jpg'], fuel_type: 'Electric' })
const family = { ...car, id:'other', slug:'another', drivetrain:'AWD', seats:7 }
const featured = { ...car, id:'special', slug:'featured', featured:true }
const unusable = [{ ...car, price:0 }, { ...car, images:[] }, { ...car, status:'sold' as const }]
assert.equal(homeCover([]), null)
assert.equal(homeCover(unusable), null)
assert.equal(homeCover([...unusable, family]), family)
assert.equal(homeCover([car, featured, family]), featured)
const cheaper = { ...family, price: 590000 }
const invalid = [{ ...featured, status: 'sold' as const, price: 1 }, { ...car, price: -1 }, { ...car, price: NaN }, { ...car, price: 0 }]
assert.equal(lowestAdvertised([]), null)
assert.equal(lowestAdvertised(invalid), null)
assert.equal(lowestAdvertised([featured, ...invalid, cheaper]), cheaper)
assert.equal(lowestAdvertised([cheaper, { ...featured, price: cheaper.price }]), cheaper)
assert.deepEqual(homeLinks([]), [])
const available = [family, car]
const links = homeLinks(available)
assert.equal(links.find(link => link.name === '7+ sæti')?.count, 1)
for (const link of links.filter(link => link.href.includes('?'))) {
  const params = Object.fromEntries(new URL(link.href, 'https://example.com').searchParams)
  assert.equal(filterCars(available, parseInventoryFilters(params)).length, link.count)
}
